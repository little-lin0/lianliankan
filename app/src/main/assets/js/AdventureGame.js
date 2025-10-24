// 闯关模式专用游戏类
class AdventureGame {
    constructor() {
        // 初始化各个管理器
        this.gameState = new GameState();
        this.audioManager = new AudioManager();
        this.gameBoard = new GameBoard(this.gameState);
        this.adventureMode = new AdventureMode(this.gameState);
        this.backgroundManager = new BackgroundManager();

        // 强制设置为闯关模式
        this.gameState.gameMode = 'adventure';

        // UI相关元素
        this.gameBoard_element = null;
        this.scoreElement = null;
        this.timeElement = null;
        this.levelElement = null;
        this.gridSizeElement = null;
        this.remainingElement = null;
        this.gameOverlay = null;
        this.overlayTitle = null;
        this.overlayMessage = null;
        this.playAgainBtn = null;

        // 闯关模式按钮元素
        this.adventureStartPauseBtn = null;
        this.adventureRestartBtn = null;
        this.adventureHintBtn = null;
        this.adventureShuffleBtn = null;
        this.adventureNextBtn = null;
        this.backBtn = null;
        this.modeIndicator = null;

        // 关卡选择元素
        this.levelSelectBtn = null;
        this.levelSelectModal = null;
        this.levelSelectCloseBtn = null;
        this.levelSelectGrid = null;
        this.unlockedLevelsSpan = null;
        this.maxCompletedSpan = null;
        this.unlockAllBtn = null;

        // 初始化游戏
        this.initializeGame();
        this.initBackgroundAnimations();
    }

    initializeGame() {
        this.initializeElements();
        this.setupAdventureMode();
        this.bindEvents();

        // 初始化游戏时间和游戏板
        this.gameState.time = this.gameState.calculateGameTime();
        this.gameBoard.initializeBoard();
        this.renderBoard();

        // 更新所有UI显示到初始状态
        this.updateAllUIToInitialState();
    }

    initializeElements() {
        this.gameBoard_element = document.getElementById('gameBoard');
        this.scoreElement = document.getElementById('score');
        this.timeElement = document.getElementById('time');
        this.levelElement = document.getElementById('level');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.backBtn = document.getElementById('backBtn');
        this.modeIndicator = document.getElementById('modeIndicator');

        // 关卡选择元素
        this.levelSelectBtn = document.getElementById('levelSelectBtn');
        this.levelSelectModal = document.getElementById('levelSelectModal');
        this.levelSelectCloseBtn = document.getElementById('levelSelectCloseBtn');
        this.levelSelectGrid = document.getElementById('levelSelectGrid');
        this.unlockedLevelsSpan = document.getElementById('unlockedLevels');
        this.maxCompletedSpan = document.getElementById('maxCompleted');
        this.unlockAllBtn = document.getElementById('unlockAllBtn');

        // 添加格子数和剩余数显示
        this.addGridSizeDisplay();

        // 绑定返回按钮事件
        if (this.backBtn) {
            this.backBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.returnToHomePage();
            });
        }
    }

    addGridSizeDisplay() {
        const gameInfo = document.querySelector('.game-info');

        if (!document.getElementById('gridSize')) {
            const gridSizeDiv = document.createElement('div');
            gridSizeDiv.className = 'grid-size';
            gridSizeDiv.innerHTML = `
                <span>格子: </span>
                <span id="gridSize">4×6</span>
            `;
            gameInfo.appendChild(gridSizeDiv);
        }
        this.gridSizeElement = document.getElementById('gridSize');

        if (!document.getElementById('remaining')) {
            const remainingDiv = document.createElement('div');
            remainingDiv.className = 'remaining';
            remainingDiv.innerHTML = `
                <span>剩余: </span>
                <span id="remaining">0</span>
            `;
            gameInfo.appendChild(remainingDiv);
        }
        this.remainingElement = document.getElementById('remaining');
    }

    setupAdventureMode() {
        // 设置闯关模式
        this.adventureMode.setupAdventureMode();
    }

    bindEvents() {
        this.adventureStartPauseBtn = document.getElementById('adventureStartPauseBtn');
        this.adventureRestartBtn = document.getElementById('adventureRestartBtn');
        this.adventureHintBtn = document.getElementById('adventureHintBtn');
        this.adventureShuffleBtn = document.getElementById('adventureShuffleBtn');
        this.adventureNextBtn = document.getElementById('adventureNextBtn');

        if (this.adventureStartPauseBtn) {
            this.adventureStartPauseBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.handleStartPause();
            });
        }

        if (this.adventureRestartBtn) {
            this.adventureRestartBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.restartGame();
            });
        }

        if (this.adventureHintBtn) {
            this.adventureHintBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.showHint();
            });
        }

        if (this.adventureShuffleBtn) {
            this.adventureShuffleBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.shuffleBoard();
            });
        }

        if (this.adventureNextBtn) {
            this.adventureNextBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.goToNextAdventureLevel();
            });
        }

        if (this.playAgainBtn) {
            this.playAgainBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.hideOverlay();
            });
        }

        // 关卡选择按钮事件
        if (this.levelSelectBtn) {
            this.levelSelectBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.showLevelSelectModal();
            });
        }

        if (this.levelSelectCloseBtn) {
            this.levelSelectCloseBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.hideLevelSelectModal();
            });
        }

        // 点击模态框背景关闭
        if (this.levelSelectModal) {
            this.levelSelectModal.addEventListener('click', (e) => {
                if (e.target === this.levelSelectModal) {
                    this.audioManager.playButtonClickSound();
                    this.hideLevelSelectModal();
                }
            });
        }

        // 解锁全部关卡按钮
        if (this.unlockAllBtn) {
            this.unlockAllBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.unlockAllLevels();
            });
        }
    }

    returnToHomePage() {
        // 返回主页
        window.location.href = 'index.html';
    }

    // ===== 游戏控制方法 =====
    handleStartPause() {
        const currentState = this.gameState.getCurrentModeState();

        if (!currentState.gameStarted) {
            this.startGame();
        } else if (currentState.gameStarted) {
            this.togglePause();
        }
    }

    startGame() {
        this.gameState.setCurrentModeState({
            gameStarted: true,
            gamePaused: false
        });

        this.startTimer();
        this.adventureStartPauseBtn.textContent = '⏸️ 暂停';
        this.audioManager.playGameStartSound();
        this.gameState.recordLevelStart(this.gameState.currentAdventureLevel);
    }

    togglePause() {
        const currentState = this.gameState.getCurrentModeState();
        if (!currentState.gameStarted) return;

        if (currentState.gamePaused) {
            this.resumeGame();
        } else {
            this.pauseGame();
        }
    }

    pauseGame() {
        const currentState = this.gameState.getCurrentModeState();
        if (!currentState.gameStarted) return;

        this.gameState.setCurrentModeState({ gamePaused: true });

        if (currentState.timer) {
            clearInterval(currentState.timer);
            this.gameState.setCurrentModeState({ timer: null });
        }

        this.adventureStartPauseBtn.textContent = '▶️ 继续';
        this.showPauseOverlay();
        this.clearSelection();
    }

    resumeGame() {
        this.gameState.setCurrentModeState({ gamePaused: false });
        this.startTimer();
        this.adventureStartPauseBtn.textContent = '⏸️ 暂停';
        this.hidePauseOverlay();
    }

    restartGame() {
        // 首先清理任何活动的计时器
        const currentState = this.gameState.getCurrentModeState();
        if (currentState.timer) {
            clearInterval(currentState.timer);
        }

        // 重置游戏状态
        this.gameState.resetCurrentModeState();
        this.gameState.score = 0;
        this.gameState.selectedTiles = [];

        // 设置闯关模式配置
        this.adventureMode.setupAdventureMode();
        this.gameState.time = this.gameState.calculateGameTime();

        // 更新UI显示
        this.updateScore();
        this.updateTime();
        this.updateLevel();
        this.updateModeIndicator();

        // 确保按钮状态正确
        this.adventureStartPauseBtn.textContent = '▶️ 开始';

        // 重新初始化游戏板
        this.gameBoard.initializeBoard();
        this.renderBoard();
        this.updateGridSizeDisplay();
        this.updateRemainingCount();

        // 清理遮罩和按钮状态
        this.gameOverlay.classList.remove('show');
        this.hidePauseOverlay();
        this.hideAdventureNextButton();
    }

    // ===== 游戏逻辑方法 (从原LianliankanGame.js复制关键方法) =====
    handleTileClick(event) {
        const currentState = this.gameState.getCurrentModeState();
        if (!currentState.gameStarted || currentState.gamePaused) return;

        const tile = event.target;
        const row = parseInt(tile.dataset.row);
        const col = parseInt(tile.dataset.col);

        if (this.gameState.board[row][col] === 0 || this.gameState.board[row][col] === -1) return;

        // 检查是否点击了已选中的格子
        if (tile.classList.contains('selected')) {
            this.audioManager.playClickSound();
            tile.classList.remove('selected');
            this.gameState.selectedTiles = this.gameState.selectedTiles.filter(selectedTile =>
                selectedTile.row !== row || selectedTile.col !== col
            );
            return;
        }

        if (this.gameState.selectedTiles.length < 2) {
            this.audioManager.playClickSound();
            tile.classList.add('selected');
            this.gameState.selectedTiles.push({ tile, row, col });

            if (this.gameState.selectedTiles.length === 2) {
                setTimeout(() => this.checkMatch(), 300);
            }
        }
    }

    checkMatch() {
        if (this.gameState.selectedTiles.length !== 2) return;

        const [tile1, tile2] = this.gameState.selectedTiles;
        const symbol1 = this.gameState.board[tile1.row][tile1.col];
        const symbol2 = this.gameState.board[tile2.row][tile2.col];

        if (symbol1 === symbol2 && this.gameBoard.canConnect(tile1.row, tile1.col, tile2.row, tile2.col)) {
            this.handleMatch();
        } else {
            this.clearSelection();
        }
    }

    handleMatch() {
        const [tile1, tile2] = this.gameState.selectedTiles;

        this.audioManager.playMatchSound();
        this.showConnectionLine(tile1, tile2);

        // 立即隐藏格子
        this.gameState.board[tile1.row][tile1.col] = 0;
        this.gameState.board[tile2.row][tile2.col] = 0;
        tile1.tile.style.visibility = 'hidden';
        tile2.tile.style.visibility = 'hidden';

        this.gameState.score += 100;
        this.updateScore();
        this.updateRemainingCount();

        if (this.isGameComplete()) {
            this.handleLevelComplete();
        }

        this.gameState.selectedTiles = [];
    }

    clearSelection() {
        this.gameState.selectedTiles.forEach(({tile}) => {
            tile.classList.remove('selected');
        });
        this.gameState.selectedTiles = [];
        this.audioManager.playErrorSound();
    }

    isGameComplete() {
        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                if (this.gameState.board[row][col] !== 0 && this.gameState.board[row][col] !== -1) return false;
            }
        }
        return true;
    }

    handleLevelComplete() {
        this.gameState.adventureModeState.gameStarted = false;
        this.gameState.adventureModeState.levelCompleted = true;

        if (this.gameState.adventureModeState.timer) {
            clearInterval(this.gameState.adventureModeState.timer);
            this.gameState.adventureModeState.timer = null;
        }

        const timeBonus = this.gameState.time * 10;
        this.gameState.score += timeBonus;
        this.updateScore();
        this.audioManager.playLevelCompleteSound();

        // 记录关卡完成
        this.gameState.recordLevelComplete(this.gameState.currentAdventureLevel, this.gameState.score, this.gameState.time);

        // 显示下一关按钮
        this.showAdventureNextButton();

        setTimeout(() => {
            this.handleAdventureComplete();
        }, 1000);
    }

    handleAdventureComplete() {
        const currentLevel = this.adventureMode.getCurrentLevelConfig();
        const isMilestone = this.adventureMode.isMilestone(this.gameState.currentAdventureLevel);

        if (isMilestone) {
            this.showOverlay(
                `🎊 第${this.gameState.currentAdventureLevel}关完成！`,
                `恭喜达到第${this.gameState.currentAdventureLevel}关里程碑！\n奖励时间分数：${this.gameState.time * 10}\n\n继续挑战更高难度！`
            );
        } else {
            const nextLevel = this.adventureMode.generateLevelConfig(this.gameState.currentAdventureLevel + 1);
            this.showOverlay(
                `🎊 ${currentLevel.name} 完成！`,
                `奖励时间分数：${this.gameState.time * 10}\n\n下一关：${nextLevel.name}\n点击下一关按钮继续`
            );
        }
    }

    goToNextAdventureLevel() {
        this.gameState.currentAdventureLevel++;
        this.hideAdventureNextButton();
        this.startNextAdventureLevel();
    }

    startNextAdventureLevel() {
        // 首先清理任何活动的计时器
        const currentState = this.gameState.getCurrentModeState();
        if (currentState.timer) {
            clearInterval(currentState.timer);
        }

        // 重置游戏状态
        this.gameState.resetCurrentModeState();
        this.gameState.selectedTiles = [];

        // 设置新关卡配置
        this.adventureMode.setupAdventureMode();

        // 计算新关卡时间
        this.gameState.time = this.gameState.calculateGameTime();

        // 更新UI显示
        this.updateTime();
        this.updateLevel();
        this.updateModeIndicator();
        this.gameBoard.initializeBoard();
        this.renderBoard();
        this.updateGridSizeDisplay();
        this.updateRemainingCount();

        // 确保按钮状态正确
        this.adventureStartPauseBtn.textContent = '▶️ 开始';
    }

    showAdventureNextButton() {
        if (this.adventureNextBtn) {
            this.adventureNextBtn.style.display = 'inline-block';
        }
    }

    hideAdventureNextButton() {
        if (this.adventureNextBtn) {
            this.adventureNextBtn.style.display = 'none';
        }
    }

    // ===== 计时器方法 =====
    startTimer() {
        const timer = setInterval(() => {
            this.gameState.time--;
            this.updateTime();

            if (this.gameState.time <= 0) {
                this.handleGameOver();
            }

            if (this.gameState.time % 5 === 0) {
                this.checkForDeadlock();
            }
        }, 1000);

        this.gameState.setCurrentModeState({ timer: timer });
    }

    handleGameOver() {
        this.gameState.setCurrentModeState({ gameStarted: false });

        const currentState = this.gameState.getCurrentModeState();
        if (currentState.timer) {
            clearInterval(currentState.timer);
            this.gameState.setCurrentModeState({ timer: null });
        }

        const message = `第${this.gameState.currentAdventureLevel}关时间用完了！`;
        this.showOverlay('游戏结束', message);
    }

    checkForDeadlock() {
        const currentState = this.gameState.getCurrentModeState();
        if (!currentState.gameStarted) return;

        const availablePairs = this.gameBoard.findAvailablePairs();
        if (availablePairs.length === 0 && !this.isGameComplete()) {
            console.warn('检测到死局，自动重排');
            this.shuffleBoard();
            Utils.showTemporaryMessage('自动重排避免死局', 2000);
        }
    }

    // ===== 游戏工具方法 =====
    showHint() {
        const currentState = this.gameState.getCurrentModeState();
        if (this.gameState.hintCount <= 0 || !currentState.gameStarted || currentState.gamePaused) return;

        const availablePairs = this.gameBoard.findAvailablePairs();
        if (availablePairs.length > 0) {
            const randomPair = availablePairs[Math.floor(Math.random() * availablePairs.length)];
            const [pos1, pos2] = randomPair;

            const tile1 = this.getTileElement(pos1.row, pos1.col);
            const tile2 = this.getTileElement(pos2.row, pos2.col);

            tile1.classList.add('hint');
            tile2.classList.add('hint');
            this.audioManager.playHintSound();

            setTimeout(() => {
                tile1.classList.remove('hint');
                tile2.classList.remove('hint');
            }, 2000);

            this.gameState.hintCount--;
        }
    }

    shuffleBoard() {
        const currentState = this.gameState.getCurrentModeState();
        if (this.gameState.shuffleCount <= 0 || !currentState.gameStarted || currentState.gamePaused) return;

        const tiles = [];
        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                if (this.gameState.board[row][col] !== 0 && this.gameState.board[row][col] !== -1) {
                    tiles.push(this.gameState.board[row][col]);
                }
            }
        }

        Utils.shuffleArray(tiles);

        let index = 0;
        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                if (this.gameState.board[row][col] !== 0 && this.gameState.board[row][col] !== -1) {
                    this.gameState.board[row][col] = tiles[index++];
                }
            }
        }

        this.renderBoard();
        this.clearSelection();
        this.gameState.shuffleCount--;
        this.audioManager.playShuffleSound();
    }

    getTileElement(row, col) {
        return document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    }

    // ===== 暂停遮罩管理 =====
    showPauseOverlay() {
        const currentState = this.gameState.getCurrentModeState();
        if (!currentState.gameStarted || !currentState.gamePaused) return;

        if (!document.getElementById('pauseOverlay')) {
            const pauseOverlay = document.createElement('div');
            pauseOverlay.id = 'pauseOverlay';
            pauseOverlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1500;
                backdrop-filter: blur(5px);
            `;

            const pauseContent = document.createElement('div');
            pauseContent.style.cssText = `
                background: white;
                padding: 40px;
                border-radius: 20px;
                text-align: center;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                max-width: 300px;
                width: 90%;
            `;

            pauseContent.innerHTML = `
                <h2 style="color: #4a5568; margin: 0 0 20px 0; font-size: 2rem;">游戏暂停</h2>
                <p style="color: #718096; margin: 0 0 30px 0; font-size: 1.1rem;">点击继续按钮恢复游戏</p>
                <button id="resumeFromOverlay" class="btn btn-primary">继续游戏</button>
            `;

            pauseOverlay.appendChild(pauseContent);
            document.body.appendChild(pauseOverlay);

            document.getElementById('resumeFromOverlay').addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.resumeGame();
            });
        } else {
            document.getElementById('pauseOverlay').style.display = 'flex';
        }
    }

    hidePauseOverlay() {
        const pauseOverlay = document.getElementById('pauseOverlay');
        if (pauseOverlay) {
            pauseOverlay.style.display = 'none';
        }
    }

    // ===== 游戏板渲染 =====
    renderBoard() {
        if (!this.gameState.rows || !this.gameState.cols) {
            console.error('游戏板尺寸未设置!', { rows: this.gameState.rows, cols: this.gameState.cols });
            return;
        }

        this.gameBoard_element.innerHTML = '';
        this.gameBoard_element.style.gridTemplateColumns = `repeat(${this.gameState.cols}, 1fr)`;
        this.gameBoard_element.style.gridTemplateRows = `repeat(${this.gameState.rows}, 1fr)`;

        // 设置动态瓦片尺寸
        this.setDynamicTileSize();

        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                tile.dataset.row = row;
                tile.dataset.col = col;

                const symbol = this.gameState.board[row][col];
                tile.dataset.symbol = symbol;

                if (symbol === 0) {
                    tile.style.visibility = 'hidden';
                } else if (symbol === -1) {
                    // 阻挡格子的特殊样式
                    tile.className = 'tile blocked-tile';
                    const blockedSymbol = GameConfig.getBlockedTileSymbol(this.gameState.currentTheme);
                    tile.dataset.symbol = blockedSymbol;
                    tile.style.visibility = 'visible';

                    const blockStyle = GameConfig.getBlockedTileStyle(this.gameState.currentTheme);
                    tile.style.backgroundColor = blockStyle.backgroundColor;
                    tile.style.color = blockStyle.color;
                    tile.style.border = blockStyle.border;

                    tile.style.cursor = 'not-allowed';
                    tile.style.opacity = '0.9';
                    tile.style.boxShadow = 'inset 0 0 10px rgba(0,0,0,0.5)';
                } else {
                    tile.addEventListener('click', (e) => this.handleTileClick(e));
                }

                this.gameBoard_element.appendChild(tile);
            }
        }
    }

    setDynamicTileSize() {
        const { tileSize, fontSize } = Utils.calculateTileSize(
            this.gameState.rows,
            this.gameState.cols,
            Utils.isMobileDevice()
        );

        Utils.applyTileSize(tileSize, fontSize);
    }

    // ===== 连线显示 =====
    showConnectionLine(tile1, tile2) {
        const path = this.gameBoard.findPath(tile1.row, tile1.col, tile2.row, tile2.col);
        if (!path) return;

        // 检查是否为相邻格子
        if (Utils.isAdjacentTiles(tile1.row, tile1.col, tile2.row, tile2.col)) {
            console.log('相邻格子匹配，不显示连线');
            return;
        }

        // 避免重复连线
        const existingLines = this.gameBoard_element.querySelectorAll('.connection-line');
        existingLines.forEach(line => line.remove());

        const gameBoard = this.gameBoard_element;
        const tileSize = this.getTileSize();
        const gap = parseInt(window.getComputedStyle(gameBoard).gap) || 6;
        const boardPadding = 20;

        const lineThickness = Math.max(2, Math.min(8, Math.round(tileSize * 0.08)));

        const connectionLine = document.createElement('div');
        connectionLine.className = 'connection-line';
        connectionLine.style.position = 'absolute';
        connectionLine.style.top = `-${boardPadding}px`;
        connectionLine.style.left = `-${boardPadding}px`;
        connectionLine.style.right = `-${boardPadding}px`;
        connectionLine.style.bottom = `-${boardPadding}px`;
        connectionLine.style.pointerEvents = 'none';
        gameBoard.appendChild(connectionLine);

        // 绘制连线段
        for (let i = 0; i < path.length - 1; i++) {
            const [row1, col1] = path[i];
            const [row2, col2] = path[i + 1];

            const segment = document.createElement('div');
            segment.className = 'connection-segment';

            const centerX1 = boardPadding + (col1 - 1) * (tileSize + gap) + tileSize / 2;
            const centerY1 = boardPadding + (row1 - 1) * (tileSize + gap) + tileSize / 2;
            const centerX2 = boardPadding + (col2 - 1) * (tileSize + gap) + tileSize / 2;
            const centerY2 = boardPadding + (row2 - 1) * (tileSize + gap) + tileSize / 2;

            if (row1 === row2) {
                // 水平线段
                segment.classList.add('connection-horizontal');
                let minX = Math.min(centerX1, centerX2);
                let maxX = Math.max(centerX1, centerX2);

                if (col1 === 0 || col2 === 0) {
                    minX = Math.min(minX, boardPadding / 2);
                }
                if (col1 === this.gameState.cols + 1 || col2 === this.gameState.cols + 1) {
                    maxX = Math.max(maxX, boardPadding + this.gameState.cols * (tileSize + gap) + boardPadding / 2);
                }

                segment.style.left = `${minX}px`;
                segment.style.top = `${centerY1 - lineThickness / 2}px`;
                segment.style.width = `${maxX - minX}px`;
                segment.style.height = `${lineThickness}px`;
            } else {
                // 垂直线段
                segment.classList.add('connection-vertical');
                let minY = Math.min(centerY1, centerY2);
                let maxY = Math.max(centerY1, centerY2);

                if (row1 === 0 || row2 === 0) {
                    minY = Math.min(minY, boardPadding / 2);
                }
                if (row1 === this.gameState.rows + 1 || row2 === this.gameState.rows + 1) {
                    maxY = Math.max(maxY, boardPadding + this.gameState.rows * (tileSize + gap) + boardPadding / 2);
                }

                segment.style.left = `${centerX1 - lineThickness / 2}px`;
                segment.style.top = `${minY}px`;
                segment.style.width = `${lineThickness}px`;
                segment.style.height = `${maxY - minY}px`;
            }

            connectionLine.appendChild(segment);
        }

        // 移除连线
        setTimeout(() => {
            if (connectionLine.parentNode) {
                connectionLine.parentNode.removeChild(connectionLine);
            }
        }, 50);
    }

    getTileSize() {
        const tile = this.gameBoard_element.querySelector('.tile');
        if (tile) {
            return tile.offsetWidth;
        }
        return 50;
    }

    // ===== 遮罩层管理 =====
    showOverlay(title, message) {
        this.overlayTitle.textContent = title;
        this.overlayMessage.textContent = message;
        this.gameOverlay.classList.add('show');
    }

    hideOverlay() {
        this.gameOverlay.classList.remove('show');

        const currentState = this.gameState.getCurrentModeState();
        if (!currentState.gameStarted) {
            if (currentState.levelCompleted) {
                this.gameState.currentAdventureLevel++;
                this.gameState.setCurrentModeState({ levelCompleted: false });
                this.startNextAdventureLevel();
            } else {
                this.restartGame();
            }
        } else {
            this.restartGame();
        }
    }

    // ===== UI更新方法 =====
    updateAllUIToInitialState() {
        // 首先确保游戏状态正确重置
        this.gameState.resetCurrentModeState();

        // 确保按钮状态正确
        this.adventureStartPauseBtn.textContent = '▶️ 开始';

        // 更新UI显示
        this.updateModeIndicator();
        this.updateScore();
        this.updateTime();
        this.updateLevel();
        this.updateGridSizeDisplay();
        this.updateRemainingCount();
    }

    updateModeIndicator() {
        if (this.modeIndicator) {
            const level = this.adventureMode.getCurrentLevelConfig();
            this.modeIndicator.textContent = `第${this.gameState.currentAdventureLevel}关: ${level.name}`;
        }
    }

    updateScore() {
        if (this.scoreElement) {
            this.scoreElement.textContent = this.gameState.score;
        }
    }

    updateTime() {
        if (this.timeElement) {
            this.timeElement.textContent = this.gameState.time;
        }
    }

    updateLevel() {
        if (this.levelElement) {
            this.levelElement.textContent = this.gameState.currentAdventureLevel;
        }
    }

    updateGridSizeDisplay() {
        if (this.gridSizeElement) {
            this.gridSizeElement.textContent = `${this.gameState.rows}×${this.gameState.cols}`;
        }
    }

    updateRemainingCount() {
        if (this.remainingElement) {
            let remaining = 0;
            for (let row = 1; row <= this.gameState.rows; row++) {
                for (let col = 1; col <= this.gameState.cols; col++) {
                    if (this.gameState.board[row][col] !== 0 && this.gameState.board[row][col] !== -1) {
                        remaining++;
                    }
                }
            }
            this.remainingElement.textContent = remaining;
        }
    }

    initBackgroundAnimations() {
        Utils.initBackgroundAnimations();
    }

    // ===== 关卡选择功能 =====
    showLevelSelectModal() {
        // 暂停游戏
        const currentState = this.gameState.getCurrentModeState();
        if (currentState.gameStarted && !currentState.gamePaused) {
            this.pauseGame();
        }

        // 更新解锁信息
        const maxUnlocked = this.gameState.adventureProgress.maxCompletedLevel + 1;
        const maxCompleted = this.gameState.adventureProgress.maxCompletedLevel;

        if (this.unlockedLevelsSpan) {
            this.unlockedLevelsSpan.textContent = maxUnlocked;
        }
        if (this.maxCompletedSpan) {
            this.maxCompletedSpan.textContent = maxCompleted;
        }

        // 生成关卡按钮
        this.generateLevelButtons();

        // 显示模态框
        if (this.levelSelectModal) {
            this.levelSelectModal.classList.add('show');
        }
    }

    hideLevelSelectModal() {
        if (this.levelSelectModal) {
            this.levelSelectModal.classList.remove('show');
        }
    }

    generateLevelButtons() {
        if (!this.levelSelectGrid) return;

        // 清空现有按钮
        this.levelSelectGrid.innerHTML = '';

        const maxUnlocked = this.gameState.adventureProgress.maxCompletedLevel + 1;
        const maxCompleted = this.gameState.adventureProgress.maxCompletedLevel;
        const currentLevel = this.gameState.currentAdventureLevel;

        // 生成关卡按钮（显示前100关）
        const totalLevelsToShow = Math.max(100, maxUnlocked);

        for (let level = 1; level <= totalLevelsToShow; level++) {
            const isUnlocked = level <= maxUnlocked;
            const isCompleted = level <= maxCompleted;
            const isCurrent = level === currentLevel;

            const levelConfig = this.adventureMode.generateLevelConfig(level);
            const levelBtn = document.createElement('button');
            levelBtn.className = 'level-btn';

            // 设置按钮状态类
            if (!isUnlocked) {
                levelBtn.classList.add('locked');
                levelBtn.disabled = true;
            } else if (isCurrent) {
                levelBtn.classList.add('current');
            } else if (isCompleted) {
                levelBtn.classList.add('completed');
            }

            // 按钮内容
            levelBtn.innerHTML = `
                <div class="level-number">${level}</div>
                <div class="level-name">${levelConfig.name}</div>
                ${isCompleted ? '<div class="completed-badge">✓</div>' : ''}
            `;

            // 点击事件
            if (isUnlocked) {
                levelBtn.addEventListener('click', () => {
                    this.audioManager.playButtonClickSound();
                    this.selectLevel(level);
                });
            }

            this.levelSelectGrid.appendChild(levelBtn);
        }
    }

    selectLevel(levelNumber) {
        // 如果选择的是当前关卡，直接关闭模态框
        if (levelNumber === this.gameState.currentAdventureLevel) {
            this.hideLevelSelectModal();
            return;
        }

        // 设置新关卡
        this.gameState.currentAdventureLevel = levelNumber;

        // 隐藏模态框
        this.hideLevelSelectModal();

        // 重新开始游戏
        this.restartGame();

        // 显示提示信息
        const levelConfig = this.adventureMode.generateLevelConfig(levelNumber);
        Utils.showTemporaryMessage(`已切换到第${levelNumber}关：${levelConfig.name}`, 2000);
    }

    unlockAllLevels() {
        // 弹出确认对话框
        if (!confirm('确定要解锁全部100关吗？\n\n这将允许您直接挑战任意关卡。')) {
            return;
        }

        // 设置最高完成关卡为99（这样100关都会解锁）
        this.gameState.adventureProgress.maxCompletedLevel = 99;

        // 保存进度
        this.gameState.saveAdventureProgress();

        // 刷新关卡选择界面
        this.generateLevelButtons();

        // 更新解锁信息显示
        const maxUnlocked = this.gameState.adventureProgress.maxCompletedLevel + 1;
        if (this.unlockedLevelsSpan) {
            this.unlockedLevelsSpan.textContent = maxUnlocked;
        }
        if (this.maxCompletedSpan) {
            this.maxCompletedSpan.textContent = this.gameState.adventureProgress.maxCompletedLevel;
        }

        // 显示成功消息
        Utils.showTemporaryMessage('🎉 已解锁全部100关！', 2000);
    }
}

// 启动闯关模式游戏
document.addEventListener('DOMContentLoaded', () => {
    new AdventureGame();
});