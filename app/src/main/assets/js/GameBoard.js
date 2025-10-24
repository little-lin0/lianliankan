// 游戏板逻辑管理器
class GameBoard {
    constructor(gameState) {
        this.gameState = gameState;
    }

    // 初始化游戏板
    initializeBoard() {
        console.log('初始化游戏板 - 当前格子模式:', this.gameState.currentGridSize);

        // 处理自适应模式
        if (this.gameState.currentGridSize === 'auto') {
            this.calculateAutoGridSize();
        }

        const gridSize = GameConfig.gridSizes[this.gameState.currentGridSize];
        let rows = gridSize.rows;
        let cols = gridSize.cols;

        console.log('从配置获取格子数量:', { rows, cols, gridSize });

        // 处理自定义模式
        if (this.gameState.currentGridSize === 'custom') {
            rows = this.gameState.customRows;
            cols = this.gameState.customCols;
        }

        // 确保偶数个格子（连连看需要配对）
        const totalTiles = rows * cols;
        if (totalTiles % 2 !== 0) {
            cols++;
        }

        console.log('最终格子数量:', { rows, cols, totalTiles });

        this.gameState.rows = rows;
        this.gameState.cols = cols;
        this.gameState.board = Array(rows + 2).fill().map(() => Array(cols + 2).fill(0));

        this.generateTiles();
    }

    // 计算自适应网格大小
    calculateAutoGridSize() {
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const isMobile = Utils.isMobileDevice();

        console.log('重新计算自适应格子大小:', { screenWidth, screenHeight, isMobile });

        const headerElement = document.querySelector('.game-header');
        const actualHeaderHeight = headerElement ? headerElement.offsetHeight + 10 : 80;

        const maxWidthRatio = isMobile ? 0.98 : 0.98;
        const maxHeightRatio = isMobile ? 0.85 : 0.9;

        const maxAllowedWidth = Math.floor(screenWidth * maxWidthRatio);
        const maxAllowedHeight = Math.floor((screenHeight - actualHeaderHeight) * maxHeightRatio);

        const gap = isMobile ? 1 : 2;
        const minTileSize = isMobile ? 20 : 25;

        let bestRows = 3, bestCols = 4;
        let maxTileCount = 0;

        // 从最小组合开始测试
        for (let testCols = 4; testCols <= 10; testCols++) {
            for (let testRows = 3; testRows <= 20; testRows++) {
                // 确保总数为偶数
                if ((testRows * testCols) % 2 !== 0) continue;

                // 计算此组合需要的最小空间
                const totalGapWidth = (testCols - 1) * gap;
                const totalGapHeight = (testRows - 1) * gap;

                // 计算在限制空间内的最大格子尺寸
                const maxTileWidth = (maxAllowedWidth - totalGapWidth) / testCols;
                const maxTileHeight = (maxAllowedHeight - totalGapHeight) / testRows;
                const tileSize = Math.min(maxTileWidth, maxTileHeight);

                // 只接受尺寸合理的组合
                if (tileSize < minTileSize) continue;

                // 计算实际占用空间
                const actualWidth = testCols * tileSize + totalGapWidth;
                const actualHeight = testRows * tileSize + totalGapHeight;

                // 绝对严格的边界检查
                if (actualWidth <= maxAllowedWidth && actualHeight <= maxAllowedHeight) {
                    const tileCount = testRows * testCols;

                    // 优先选择格子数量最多的组合
                    if (tileCount > maxTileCount) {
                        bestRows = testRows;
                        bestCols = testCols;
                        maxTileCount = tileCount;
                    }
                }
            }
        }

        GameConfig.gridSizes.auto.rows = bestRows;
        GameConfig.gridSizes.auto.cols = bestCols;

        console.log(`超安全自适应布局: ${bestRows}×${bestCols}`);
    }

    // 生成瓦片
    generateTiles() {
        const maxAttempts = 100;
        let attempts = 0;
        let bestBoard = null;
        let maxSolvablePairs = 0;

        do {
            attempts++;
            this.generateSolvableBoard();

            if (this.isBoardSolvable()) {
                console.log(`成功生成可解游戏板，尝试次数: ${attempts}`);
                return;
            }

            // 记录最优板面（可连接对数最多的）
            const currentPairs = this.findAvailablePairs().length;
            if (currentPairs > maxSolvablePairs) {
                maxSolvablePairs = currentPairs;
                bestBoard = this.gameState.board.map(row => [...row]);
            }

        } while (attempts < maxAttempts);

        if (bestBoard) {
            console.warn(`使用最优游戏板，可连接对数: ${maxSolvablePairs}`);
            this.gameState.board = bestBoard;
        } else {
            console.warn('无法生成完全可解的游戏板，使用最后一次尝试');
        }
    }

    // 生成可解的游戏板
    generateSolvableBoard() {
        // 清空游戏板
        for (let row = 0; row < this.gameState.board.length; row++) {
            for (let col = 0; col < this.gameState.board[0].length; col++) {
                this.gameState.board[row][col] = 0;
            }
        }

        const totalTiles = this.gameState.rows * this.gameState.cols;
        const uniqueSymbols = Math.floor(totalTiles / 2);
        const symbols = GameConfig.iconThemes[this.gameState.currentTheme];
        const symbolsToUse = symbols.slice(0, Math.min(uniqueSymbols, symbols.length));

        // 使用独立的排列复杂度设置
        const complexityConfig = GameConfig.arrangementComplexities[this.gameState.currentArrangement];

        console.log(`使用${complexityConfig.name}进行格子排列`);

        // 使用复杂排列生成策略
        this.generateWithComplexArrangement(symbolsToUse, uniqueSymbols, complexityConfig);

        // 验证并修复空格问题
        this.validateAndFixBoard();
    }

    // 使用复杂排列生成
    generateWithComplexArrangement(symbolsToUse, uniqueSymbols, complexityConfig) {
        const tiles = [];

        // 创建瓦片对
        for (let i = 0; i < uniqueSymbols; i++) {
            const symbol = symbolsToUse[i % symbolsToUse.length];
            tiles.push(symbol, symbol);
        }

        // 获取所有有效位置
        const positions = [];
        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                positions.push([row, col]);
            }
        }

        // 根据复杂度配置应用不同的排列策略
        switch (complexityConfig.name) {
            case '简单排列':
                this.applySimpleArrangement(tiles, positions, complexityConfig);
                break;
            case '中等排列':
                this.applyModerateArrangement(tiles, positions, complexityConfig);
                break;
            case '复杂排列':
                this.applyComplexArrangement(tiles, positions, complexityConfig);
                break;
            case '噩梦排列':
                this.applyNightmareArrangement(tiles, positions, complexityConfig);
                break;
            default:
                this.applySimpleArrangement(tiles, positions, complexityConfig);
        }
    }

    // 简单排列策略
    applySimpleArrangement(tiles, positions, config) {
        Utils.shuffleArray(positions);
        let posIndex = 0;

        // 按对放置，优先相邻位置
        for (let i = 0; i < tiles.length; i += 2) {
            const symbol = tiles[i];
            const pos1 = positions[posIndex++];

            // 尝试在附近找第二个位置
            let pos2 = null;
            for (let j = posIndex; j < positions.length; j++) {
                const testPos = positions[j];
                const distance = Math.abs(testPos[0] - pos1[0]) + Math.abs(testPos[1] - pos1[1]);
                if (distance <= 3) {
                    pos2 = testPos;
                    positions.splice(j, 1);
                    break;
                }
            }

            if (!pos2 && posIndex < positions.length) {
                pos2 = positions[posIndex++];
            }

            if (pos1 && pos2) {
                this.gameState.board[pos1[0]][pos1[1]] = symbol;
                this.gameState.board[pos2[0]][pos2[1]] = symbol;
            }
        }
    }

    // 中等排列策略
    applyModerateArrangement(tiles, positions, config) {
        Utils.shuffleArray(positions);
        const pairs = [];

        // 分组为对
        for (let i = 0; i < tiles.length; i += 2) {
            pairs.push([tiles[i], tiles[i + 1]]);
        }

        Utils.shuffleArray(pairs);

        // 故意制造一些阻挡模式
        let posIndex = 0;
        for (const pair of pairs) {
            if (posIndex + 1 < positions.length) {
                const pos1 = positions[posIndex];

                // 有一定概率选择较远的位置
                let pos2;
                if (Math.random() < config.blockingProbability) {
                    // 选择较远的位置增加难度
                    const farPositions = positions.slice(posIndex + 1).filter(p => {
                        const distance = Math.abs(p[0] - pos1[0]) + Math.abs(p[1] - pos1[1]);
                        return distance > 4;
                    });
                    pos2 = farPositions.length > 0 ?
                           farPositions[Math.floor(Math.random() * farPositions.length)] :
                           positions[posIndex + 1];

                    // 从positions中移除选中的pos2
                    const pos2Index = positions.indexOf(pos2);
                    if (pos2Index > -1) positions.splice(pos2Index, 1);
                } else {
                    pos2 = positions[posIndex + 1];
                    posIndex++;
                }

                this.gameState.board[pos1[0]][pos1[1]] = pair[0];
                this.gameState.board[pos2[0]][pos2[1]] = pair[1];
                posIndex++;
            }
        }
    }

    // 复杂排列策略
    applyComplexArrangement(tiles, positions, config) {
        const pairs = [];
        for (let i = 0; i < tiles.length; i += 2) {
            pairs.push([tiles[i], tiles[i + 1]]);
        }

        Utils.shuffleArray(pairs);

        // 使用位置池管理可用位置
        const availablePositions = [...positions];
        Utils.shuffleArray(availablePositions);

        // 为每个配对找到合适的位置
        for (let pairIndex = 0; pairIndex < pairs.length && availablePositions.length >= 2; pairIndex++) {
            const symbol = pairs[pairIndex][0];
            const pos1 = availablePositions.shift();

            // 选择第二个位置 - 根据复杂度配置决定距离
            let pos2;
            if (Math.random() < config.blockingProbability && availablePositions.length > 1) {
                // 选择较远的位置增加复杂性
                const minDistance = 3;
                const farPositions = availablePositions.filter(p => {
                    const distance = Math.abs(p[0] - pos1[0]) + Math.abs(p[1] - pos1[1]);
                    return distance >= minDistance;
                });

                if (farPositions.length > 0) {
                    const randomIndex = Math.floor(Math.random() * farPositions.length);
                    pos2 = farPositions[randomIndex];
                    // 从可用位置中移除
                    const originalIndex = availablePositions.indexOf(pos2);
                    if (originalIndex > -1) {
                        availablePositions.splice(originalIndex, 1);
                    }
                } else {
                    pos2 = availablePositions.shift();
                }
            } else {
                pos2 = availablePositions.shift();
            }

            // 放置配对
            if (pos1 && pos2) {
                this.gameState.board[pos1[0]][pos1[1]] = symbol;
                this.gameState.board[pos2[0]][pos2[1]] = symbol;
            }
        }
    }

    // 噩梦排列策略
    applyNightmareArrangement(tiles, positions, config) {
        const pairs = [];
        for (let i = 0; i < tiles.length; i += 2) {
            pairs.push([tiles[i], tiles[i + 1]]);
        }

        // 先计算阻挡模式会占用多少位置
        const blockingPositions = this.calculateBlockingPositions();
        const availableForTiles = positions.length - blockingPositions.length;

        // 确保我们有足够的位置放置所有配对
        const maxPairs = Math.floor(availableForTiles / 2);
        const actualPairs = Math.min(pairs.length, maxPairs);

        console.log(`噩梦模式: 总位置${positions.length}, 阻挡位置${blockingPositions.length}, 可用位置${availableForTiles}, 配对数${actualPairs}`);

        // 只处理能够放置的配对数量
        const pairsToPlace = pairs.slice(0, actualPairs);

        // 创建适度的阻挡模式（不要太多）
        this.createModerateBlockingPattern();

        // 重新获取可用位置（排除阻挡位置）
        const availablePositions = [];
        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                if (this.gameState.board[row][col] === 0) {
                    availablePositions.push([row, col]);
                }
            }
        }

        Utils.shuffleArray(availablePositions);

        // 使用更稳定的配对策略
        for (let i = 0; i < pairsToPlace.length && availablePositions.length >= 2; i++) {
            const symbol = pairsToPlace[i][0];
            const pos1 = availablePositions.shift();

            // 选择合适距离的第二个位置
            let pos2 = null;
            let bestDistance = 0;
            let bestIndex = -1;

            // 寻找距离适中且能连通的位置
            for (let j = 0; j < availablePositions.length; j++) {
                const testPos = availablePositions[j];
                const distance = Math.abs(testPos[0] - pos1[0]) + Math.abs(testPos[1] - pos1[1]);

                // 优先选择距离在合理范围内的位置
                if (distance >= 2 && distance <= 8 && distance > bestDistance) {
                    bestDistance = distance;
                    bestIndex = j;
                }
            }

            // 如果找到合适的位置就使用，否则使用第一个可用位置
            if (bestIndex >= 0) {
                pos2 = availablePositions.splice(bestIndex, 1)[0];
            } else if (availablePositions.length > 0) {
                pos2 = availablePositions.shift();
            }

            // 放置配对
            if (pos1 && pos2) {
                this.gameState.board[pos1[0]][pos1[1]] = symbol;
                this.gameState.board[pos2[0]][pos2[1]] = symbol;
            }
        }
    }

    // 计算阻挡位置
    calculateBlockingPositions() {
        const positions = [];
        const centerRow = Math.floor((this.gameState.rows + 1) / 2);
        const centerCol = Math.floor((this.gameState.cols + 1) / 2);

        // 计算十字形阻挡位置
        for (let col = 1; col <= this.gameState.cols; col += 4) {
            if (centerRow > 0 && centerRow <= this.gameState.rows) {
                positions.push([centerRow, col]);
            }
        }

        for (let row = 1; row <= this.gameState.rows; row += 4) {
            if (centerCol > 0 && centerCol <= this.gameState.cols) {
                positions.push([row, centerCol]);
            }
        }

        // 计算对角线阻挡位置
        for (let i = 1; i <= Math.min(this.gameState.rows, this.gameState.cols); i += 5) {
            if (i <= this.gameState.rows && i <= this.gameState.cols) {
                positions.push([i, i]);
            }
        }

        return positions;
    }

    // 创建适度阻挡模式
    createModerateBlockingPattern() {
        const centerRow = Math.floor((this.gameState.rows + 1) / 2);
        const centerCol = Math.floor((this.gameState.cols + 1) / 2);
        const blockingPositions = [];

        // 收集十字形阻挡位置
        for (let col = 1; col <= this.gameState.cols; col += 4) {
            if (centerRow > 0 && centerRow <= this.gameState.rows) {
                blockingPositions.push([centerRow, col]);
            }
        }

        for (let row = 1; row <= this.gameState.rows; row += 4) {
            if (centerCol > 0 && centerCol <= this.gameState.cols && row !== centerRow) {
                blockingPositions.push([row, centerCol]);
            }
        }

        // 收集对角线阻挡位置
        for (let i = 1; i <= Math.min(this.gameState.rows, this.gameState.cols); i += 5) {
            if (i <= this.gameState.rows && i <= this.gameState.cols) {
                // 避免重复添加已有位置
                const isDuplicate = blockingPositions.some(pos => pos[0] === i && pos[1] === i);
                if (!isDuplicate) {
                    blockingPositions.push([i, i]);
                }
            }
        }

        // 确保阻挡格子数量为偶数（这样剩余格子数才能是偶数）
        const totalTiles = this.gameState.rows * this.gameState.cols;
        let blockCount = blockingPositions.length;

        // 如果总格子数是偶数，阻挡格子必须是偶数；如果总格子数是奇数，阻挡格子必须是奇数
        const needEvenBlocking = totalTiles % 2 === 0;
        const isBlockingEven = blockCount % 2 === 0;

        if (needEvenBlocking !== isBlockingEven) {
            // 需要调整阻挡格子数量
            if (blockCount > 0) {
                // 移除最后一个阻挡位置
                blockingPositions.pop();
                blockCount--;
                console.log(`调整阻挡格子数量: 移除一个阻挡位置，确保剩余格子为偶数`);
            }
        }

        // 应用阻挡位置
        blockingPositions.forEach(pos => {
            this.gameState.board[pos[0]][pos[1]] = -1;
        });

        console.log(`创建阻挡模式: 总格子${totalTiles}个, 阻挡格子${blockCount}个, 可用格子${totalTiles - blockCount}个`);
    }

    // 验证并修复棋盘
    validateAndFixBoard() {
        // 验证棋盘并修复空格问题
        const emptyPositions = [];
        const symbolCounts = {};

        // 统计空位置和符号数量
        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                const cell = this.gameState.board[row][col];
                if (cell === 0) {
                    emptyPositions.push([row, col]);
                } else if (cell !== -1) {
                    symbolCounts[cell] = (symbolCounts[cell] || 0) + 1;
                }
            }
        }

        console.log(`验证棋盘: 空位置${emptyPositions.length}个, 符号统计:`, symbolCounts);

        // 如果有空位置，用最少的符号填充
        if (emptyPositions.length > 0) {
            const symbols = Object.keys(symbolCounts);
            const oddSymbols = symbols.filter(symbol => symbolCounts[symbol] % 2 === 1);
            let fillSymbols = [...oddSymbols];

            // 如果奇数符号不够，加入一些偶数符号
            if (fillSymbols.length * 2 < emptyPositions.length) {
                const evenSymbols = symbols.filter(symbol => symbolCounts[symbol] % 2 === 0);
                fillSymbols.push(...evenSymbols.slice(0, Math.ceil((emptyPositions.length - fillSymbols.length) / 2)));
            }

            // 如果还是不够，使用第一个可用符号
            if (fillSymbols.length === 0 && GameConfig.iconThemes[this.gameState.currentTheme].length > 0) {
                fillSymbols.push(GameConfig.iconThemes[this.gameState.currentTheme][0]);
            }

            // 填充空位置（成对填充）
            let symbolIndex = 0;
            for (let i = 0; i < emptyPositions.length; i += 2) {
                if (i + 1 < emptyPositions.length && symbolIndex < fillSymbols.length) {
                    const symbol = fillSymbols[symbolIndex % fillSymbols.length];
                    this.gameState.board[emptyPositions[i][0]][emptyPositions[i][1]] = symbol;
                    this.gameState.board[emptyPositions[i + 1][0]][emptyPositions[i + 1][1]] = symbol;
                    symbolIndex++;
                }
            }

            // 如果还有单个空位置，用已有符号填充
            if (emptyPositions.length % 2 === 1) {
                const lastPos = emptyPositions[emptyPositions.length - 1];
                const symbol = fillSymbols[0] || GameConfig.iconThemes[this.gameState.currentTheme][0];
                this.gameState.board[lastPos[0]][lastPos[1]] = symbol;
            }

            console.log(`修复完成: 填充了${emptyPositions.length}个空位置`);
        }

        // 最终验证 - 确保每个符号都是偶数个
        this.finalValidation();
    }

    // 最终验证
    finalValidation() {
        const finalCounts = {};

        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                const cell = this.gameState.board[row][col];
                if (cell !== 0 && cell !== -1) {
                    finalCounts[cell] = (finalCounts[cell] || 0) + 1;
                }
            }
        }

        console.log('最终验证:', finalCounts);

        // 修复奇数个的符号
        Object.keys(finalCounts).forEach(symbol => {
            if (finalCounts[symbol] % 2 === 1) {
                // 找一个空位置添加这个符号
                for (let row = 1; row <= this.gameState.rows; row++) {
                    for (let col = 1; col <= this.gameState.cols; col++) {
                        if (this.gameState.board[row][col] === 0) {
                            this.gameState.board[row][col] = symbol;
                            console.log(`修复奇数符号 ${symbol} 在位置 [${row}, ${col}]`);
                            return;
                        }
                    }
                }
            }
        });
    }

    // 检查游戏板是否可解
    isBoardSolvable() {
        // 创建游戏板的副本进行测试
        const testBoard = this.gameState.board.map(row => [...row]);

        // 模拟游戏解决过程
        let movesFound = true;
        let iterations = 0;
        const maxIterations = 1000; // 防止无限循环

        while (movesFound && iterations < maxIterations) {
            movesFound = false;
            iterations++;

            // 查找所有可能的匹配
            const availablePairs = this.findAvailablePairsForBoard(testBoard);

            if (availablePairs.length > 0) {
                movesFound = true;

                // 选择第一个可用的配对并移除
                const pair = availablePairs[0];
                testBoard[pair[0].row][pair[0].col] = 0;
                testBoard[pair[1].row][pair[1].col] = 0;
            }
        }

        // 检查是否所有瓦片都被清除
        return this.isBoardEmpty(testBoard);
    }

    // 为指定游戏板寻找可用配对
    findAvailablePairsForBoard(board) {
        const pairs = [];
        const tiles = [];

        // 收集所有非空瓦片
        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                if (board[row][col] !== 0) {
                    tiles.push({row, col, symbol: board[row][col]});
                }
            }
        }

        // 查找可连接的配对
        for (let i = 0; i < tiles.length; i++) {
            for (let j = i + 1; j < tiles.length; j++) {
                if (tiles[i].symbol === tiles[j].symbol &&
                    this.canConnectOnBoard(board, tiles[i].row, tiles[i].col, tiles[j].row, tiles[j].col)) {
                    pairs.push([tiles[i], tiles[j]]);
                }
            }
        }

        return pairs;
    }

    // 检查游戏板是否为空
    isBoardEmpty(board) {
        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                if (board[row][col] !== 0 && board[row][col] !== -1) {
                    return false;
                }
            }
        }
        return true;
    }

    // 在指定游戏板上检查连通性
    canConnectOnBoard(board, row1, col1, row2, col2) {
        return this.findPathOnBoard(board, row1, col1, row2, col2) !== null;
    }

    // 在指定游戏板上寻找路径
    findPathOnBoard(board, row1, col1, row2, col2) {
        if (this.directConnectOnBoard(board, row1, col1, row2, col2)) {
            return [[row1, col1], [row2, col2]];
        }

        if (this.oneCornerConnectOnBoard(board, row1, col1, row2, col2)) {
            return this.getOneCornerPathOnBoard(board, row1, col1, row2, col2);
        }

        if (this.twoCornerConnectOnBoard(board, row1, col1, row2, col2)) {
            return this.getTwoCornerPathOnBoard(board, row1, col1, row2, col2);
        }

        return null;
    }

    // 直接连接检查（在指定游戏板上）
    directConnectOnBoard(board, row1, col1, row2, col2) {
        if (row1 === row2) {
            const minCol = Math.min(col1, col2);
            const maxCol = Math.max(col1, col2);
            for (let col = minCol + 1; col < maxCol; col++) {
                if (board[row1][col] !== 0) return false;
            }
            return true;
        }

        if (col1 === col2) {
            const minRow = Math.min(row1, row2);
            const maxRow = Math.max(row1, row2);
            for (let row = minRow + 1; row < maxRow; row++) {
                if (board[row][col1] !== 0) return false;
            }
            return true;
        }

        return false;
    }

    // 一个转角连接检查（在指定游戏板上）
    oneCornerConnectOnBoard(board, row1, col1, row2, col2) {
        if (board[row1][col2] === 0 &&
            this.directConnectOnBoard(board, row1, col1, row1, col2) &&
            this.directConnectOnBoard(board, row1, col2, row2, col2)) {
            return true;
        }

        if (board[row2][col1] === 0 &&
            this.directConnectOnBoard(board, row1, col1, row2, col1) &&
            this.directConnectOnBoard(board, row2, col1, row2, col2)) {
            return true;
        }

        return false;
    }

    // 获取一个转角路径（在指定游戏板上）
    getOneCornerPathOnBoard(board, row1, col1, row2, col2) {
        if (board[row1][col2] === 0 &&
            this.directConnectOnBoard(board, row1, col1, row1, col2) &&
            this.directConnectOnBoard(board, row1, col2, row2, col2)) {
            return [[row1, col1], [row1, col2], [row2, col2]];
        }

        if (board[row2][col1] === 0 &&
            this.directConnectOnBoard(board, row1, col1, row2, col1) &&
            this.directConnectOnBoard(board, row2, col1, row2, col2)) {
            return [[row1, col1], [row2, col1], [row2, col2]];
        }

        return null;
    }

    // 两个转角连接检查（在指定游戏板上）
    twoCornerConnectOnBoard(board, row1, col1, row2, col2) {
        for (let row = 0; row < board.length; row++) {
            if (board[row][col1] === 0 && board[row][col2] === 0 &&
                this.directConnectOnBoard(board, row1, col1, row, col1) &&
                this.directConnectOnBoard(board, row, col1, row, col2) &&
                this.directConnectOnBoard(board, row, col2, row2, col2)) {
                return true;
            }
        }

        for (let col = 0; col < board[0].length; col++) {
            if (board[row1][col] === 0 && board[row2][col] === 0 &&
                this.directConnectOnBoard(board, row1, col1, row1, col) &&
                this.directConnectOnBoard(board, row1, col, row2, col) &&
                this.directConnectOnBoard(board, row2, col, row2, col2)) {
                return true;
            }
        }

        return false;
    }

    // 获取两个转角路径（在指定游戏板上）
    getTwoCornerPathOnBoard(board, row1, col1, row2, col2) {
        for (let row = 0; row < board.length; row++) {
            if (board[row][col1] === 0 && board[row][col2] === 0 &&
                this.directConnectOnBoard(board, row1, col1, row, col1) &&
                this.directConnectOnBoard(board, row, col1, row, col2) &&
                this.directConnectOnBoard(board, row, col2, row2, col2)) {
                return [[row1, col1], [row, col1], [row, col2], [row2, col2]];
            }
        }

        for (let col = 0; col < board[0].length; col++) {
            if (board[row1][col] === 0 && board[row2][col] === 0 &&
                this.directConnectOnBoard(board, row1, col1, row1, col) &&
                this.directConnectOnBoard(board, row1, col, row2, col) &&
                this.directConnectOnBoard(board, row2, col, row2, col2)) {
                return [[row1, col1], [row1, col], [row2, col], [row2, col2]];
            }
        }

        return null;
    }

    // 寻找可用配对
    findAvailablePairs() {
        const pairs = [];
        const tiles = [];

        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                if (this.gameState.board[row][col] !== 0 && this.gameState.board[row][col] !== -1) {
                    tiles.push({row, col, symbol: this.gameState.board[row][col]});
                }
            }
        }

        for (let i = 0; i < tiles.length; i++) {
            for (let j = i + 1; j < tiles.length; j++) {
                if (tiles[i].symbol === tiles[j].symbol &&
                    this.canConnect(tiles[i].row, tiles[i].col, tiles[j].row, tiles[j].col)) {
                    pairs.push([tiles[i], tiles[j]]);
                }
            }
        }

        return pairs;
    }

    // 检查两个位置是否可以连接
    canConnect(row1, col1, row2, col2) {
        return this.findPath(row1, col1, row2, col2) !== null;
    }

    // 寻找连接路径
    findPath(row1, col1, row2, col2) {
        if (this.directConnect(row1, col1, row2, col2)) {
            return [[row1, col1], [row2, col2]];
        }

        if (this.oneCornerConnect(row1, col1, row2, col2)) {
            return this.getOneCornerPath(row1, col1, row2, col2);
        }

        if (this.twoCornerConnect(row1, col1, row2, col2)) {
            return this.getTwoCornerPath(row1, col1, row2, col2);
        }

        return null;
    }

    // 直接连接检查
    directConnect(row1, col1, row2, col2) {
        if (row1 === row2) {
            const minCol = Math.min(col1, col2);
            const maxCol = Math.max(col1, col2);
            for (let col = minCol + 1; col < maxCol; col++) {
                if (this.gameState.board[row1][col] !== 0) return false;
            }
            return true;
        }

        if (col1 === col2) {
            const minRow = Math.min(row1, row2);
            const maxRow = Math.max(row1, row2);
            for (let row = minRow + 1; row < maxRow; row++) {
                if (this.gameState.board[row][col1] !== 0) return false;
            }
            return true;
        }

        return false;
    }

    // 一个转角连接检查
    oneCornerConnect(row1, col1, row2, col2) {
        if (this.gameState.board[row1][col2] === 0 &&
            this.directConnect(row1, col1, row1, col2) &&
            this.directConnect(row1, col2, row2, col2)) {
            return true;
        }

        if (this.gameState.board[row2][col1] === 0 &&
            this.directConnect(row1, col1, row2, col1) &&
            this.directConnect(row2, col1, row2, col2)) {
            return true;
        }

        return false;
    }

    // 获取一个转角路径
    getOneCornerPath(row1, col1, row2, col2) {
        if (this.gameState.board[row1][col2] === 0 &&
            this.directConnect(row1, col1, row1, col2) &&
            this.directConnect(row1, col2, row2, col2)) {
            return [[row1, col1], [row1, col2], [row2, col2]];
        }

        if (this.gameState.board[row2][col1] === 0 &&
            this.directConnect(row1, col1, row2, col1) &&
            this.directConnect(row2, col1, row2, col2)) {
            return [[row1, col1], [row2, col1], [row2, col2]];
        }

        return null;
    }

    // 两个转角连接检查
    twoCornerConnect(row1, col1, row2, col2) {
        for (let row = 0; row < this.gameState.board.length; row++) {
            if (this.gameState.board[row][col1] === 0 && this.gameState.board[row][col2] === 0 &&
                this.directConnect(row1, col1, row, col1) &&
                this.directConnect(row, col1, row, col2) &&
                this.directConnect(row, col2, row2, col2)) {
                return true;
            }
        }

        for (let col = 0; col < this.gameState.board[0].length; col++) {
            if (this.gameState.board[row1][col] === 0 && this.gameState.board[row2][col] === 0 &&
                this.directConnect(row1, col1, row1, col) &&
                this.directConnect(row1, col, row2, col) &&
                this.directConnect(row2, col, row2, col2)) {
                return true;
            }
        }

        return false;
    }

    // 获取两个转角路径
    getTwoCornerPath(row1, col1, row2, col2) {
        for (let row = 0; row < this.gameState.board.length; row++) {
            if (this.gameState.board[row][col1] === 0 && this.gameState.board[row][col2] === 0 &&
                this.directConnect(row1, col1, row, col1) &&
                this.directConnect(row, col1, row, col2) &&
                this.directConnect(row, col2, row2, col2)) {
                return [[row1, col1], [row, col1], [row, col2], [row2, col2]];
            }
        }

        for (let col = 0; col < this.gameState.board[0].length; col++) {
            if (this.gameState.board[row1][col] === 0 && this.gameState.board[row2][col] === 0 &&
                this.directConnect(row1, col1, row1, col) &&
                this.directConnect(row1, col, row2, col) &&
                this.directConnect(row2, col, row2, col2)) {
                return [[row1, col1], [row1, col], [row2, col], [row2, col2]];
            }
        }

        return null;
    }
}