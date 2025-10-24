// 自定义模式专用游戏类
class CustomGame {
    constructor() {
        // 初始化各个管理器
        this.gameState = new GameState();
        this.audioManager = new AudioManager();
        this.gameBoard = new GameBoard(this.gameState);
        this.backgroundManager = new BackgroundManager();

        // 强制设置为自定义模式
        this.gameState.gameMode = 'custom';

        // UI相关元素
        this.gameBoard_element = null;
        this.scoreElement = null;
        this.timeElement = null;
        this.levelElement = null;
        this.progressBarFill = null;
        this.progressText = null;
        this.gameOverlay = null;
        this.overlayTitle = null;
        this.overlayMessage = null;
        this.playAgainBtn = null;

        // 自定义模式按钮元素
        this.customStartPauseBtn = null;
        this.customRestartBtn = null;
        this.customHintBtn = null;
        this.customShuffleBtn = null;
        this.backBtn = null;
        this.modeIndicator = null;

        // 自定义设置选择器
        this.themeSelect = null;
        this.gridSizeSelect = null;
        this.difficultySelect = null;
        this.arrangementSelect = null;
        this.customSizeControls = null;
        this.customRowsInput = null;
        this.customColsInput = null;

        // 背景相关元素
        this.backgroundBtn = null;
        this.backgroundModal = null;
        this.backgroundCloseBtn = null;
        this.presetBackgroundGrid = null;
        this.uploadBackgroundBtn = null;
        this.resetBackgroundBtn = null;

        // 初始化游戏
        this.initializeGame();
        this.initBackgroundAnimations();
    }

    initializeGame() {
        this.initializeElements();
        this.setupCustomMode();
        this.bindEvents();
        this.initializeConfigModal();

        // 初始化游戏板
        this.gameBoard.initializeBoard();
        this.renderBoard();

        // 更新所有UI显示到初始状态
        this.updateAllUIToInitialState();

        // 初始化游戏时间（在UI更新之后）
        this.gameState.time = this.gameState.calculateGameTime();
        this.updateTime();

        // 确保配置文本被初始化
        this.updateConfigDisplay();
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

        // 配置弹框元素
        this.configBtn = document.getElementById('configBtn');
        this.configModal = document.getElementById('configModal');
        this.configCloseBtn = document.getElementById('configCloseBtn');
        this.configConfirmBtn = document.getElementById('configConfirmBtn');
        this.customSizeInput = document.getElementById('customSizeInput');
        this.customRowsInput = document.getElementById('customRows');
        this.customColsInput = document.getElementById('customCols');
        this.configText = document.getElementById('configText');

        // 添加格子数和剩余数显示
        this.addGridSizeDisplay();

        // 背景相关元素
        this.backgroundBtn = document.getElementById('backgroundBtn');
        this.backgroundModal = document.getElementById('backgroundModal');
        this.backgroundCloseBtn = document.getElementById('backgroundCloseBtn');
        this.presetBackgroundGrid = document.getElementById('presetBackgroundGrid');
        this.uploadBackgroundBtn = document.getElementById('uploadBackgroundBtn');
        this.resetBackgroundBtn = document.getElementById('resetBackgroundBtn');

        // 绑定返回按钮事件
        if (this.backBtn) {
            this.backBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.returnToHomePage();
            });
        }

        // 初始化背景选择器
        this.initBackgroundSelector();
    }

    addGridSizeDisplay() {
        // 添加进度条容器 - 单独一行
        const gameHeader = document.querySelector('.game-header');

        if (!document.getElementById('progressBarContainer')) {
            const progressContainer = document.createElement('div');
            progressContainer.className = 'progress-bar-container';
            progressContainer.id = 'progressBarContainer';
            progressContainer.innerHTML = `
                <div class="progress-bar-wrapper">
                    <div class="progress-bar-track">
                        <div class="progress-bar-fill" id="progressBarFill"></div>
                        <div class="progress-bar-text" id="progressText">0/0</div>
                    </div>
                </div>
            `;
            // 插入到 game-info 之后
            const gameInfo = document.querySelector('.game-info');
            gameInfo.parentNode.insertBefore(progressContainer, gameInfo.nextSibling);
        }

        this.progressBarFill = document.getElementById('progressBarFill');
        this.progressText = document.getElementById('progressText');
    }

    setupCustomMode() {
        // 设置默认的自定义模式参数
        this.gameState.currentTheme = 'fruits';
        this.gameState.currentGridSize = 'auto'; // 默认自适应布局

        // 根据屏幕大小设置默认行列数
        const isMobile = window.innerWidth < 768;
        this.gameState.rows = isMobile ? 4 : 6;
        this.gameState.cols = isMobile ? 6 : 8;

        this.gameState.currentDifficulty = 'medium';
        this.gameState.currentArrangement = 'moderate';
        this.gameState.hintCount = 3;
        this.gameState.shuffleCount = 2;

        console.log('初始化自定义模式:', this.gameState.rows, 'x', this.gameState.cols, 'isMobile:', isMobile);
    }

    initializeSelectors() {
        // 初始化主题选择器
        this.initThemeSelector();
        // 初始化格子布局选择器
        this.initGridSizeSelector();
        // 初始化难度选择器
        this.initDifficultySelector();
        // 初始化排列难度选择器
        this.initArrangementSelector();
    }

    initThemeSelector() {
        if (!this.themeSelect) return;

        const selectHeader = this.themeSelect.querySelector('.select-header');
        const selectCurrent = this.themeSelect.querySelector('.select-current');

        selectHeader.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeAllSelectors();
            this.themeSelect.classList.toggle('active');
        });

        this.themeSelect.querySelectorAll('.select-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                const value = option.dataset.value;
                const text = option.textContent;

                selectCurrent.textContent = text;
                this.themeSelect.classList.remove('active');

                this.gameState.currentTheme = value;
                this.updateTheme();
                this.audioManager.playButtonClickSound();
            });
        });
    }

    initGridSizeSelector() {
        if (!this.gridSizeSelect) return;

        const selectHeader = this.gridSizeSelect.querySelector('.select-header');
        const selectCurrent = this.gridSizeSelect.querySelector('.select-current');

        selectHeader.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeAllSelectors();
            this.gridSizeSelect.classList.toggle('active');
        });

        this.gridSizeSelect.querySelectorAll('.select-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                const value = option.dataset.value;
                const text = option.textContent;

                selectCurrent.textContent = text;
                this.gridSizeSelect.classList.remove('active');

                this.updateGridSize(value);
                this.audioManager.playButtonClickSound();
            });
        });
    }

    initDifficultySelector() {
        if (!this.difficultySelect) return;

        const selectHeader = this.difficultySelect.querySelector('.select-header');
        const selectCurrent = this.difficultySelect.querySelector('.select-current');

        selectHeader.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeAllSelectors();
            this.difficultySelect.classList.toggle('active');
        });

        this.difficultySelect.querySelectorAll('.select-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                const value = option.dataset.value;
                const text = option.textContent;

                selectCurrent.textContent = text;
                this.difficultySelect.classList.remove('active');

                this.gameState.currentDifficulty = value;
                this.updateDifficulty();
                this.audioManager.playButtonClickSound();
            });
        });
    }

    initArrangementSelector() {
        if (!this.arrangementSelect) return;

        const selectHeader = this.arrangementSelect.querySelector('.select-header');
        const selectCurrent = this.arrangementSelect.querySelector('.select-current');

        selectHeader.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeAllSelectors();
            this.arrangementSelect.classList.toggle('active');
        });

        this.arrangementSelect.querySelectorAll('.select-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                const value = option.dataset.value;
                const text = option.textContent;

                selectCurrent.textContent = text;
                this.arrangementSelect.classList.remove('active');

                this.gameState.currentArrangement = value;
                this.updateArrangement();
                this.audioManager.playButtonClickSound();
            });
        });
    }

    closeAllSelectors() {
        const allSelectors = document.querySelectorAll('.custom-select');
        allSelectors.forEach(selector => {
            selector.classList.remove('active');
        });
    }

    updateTheme() {
        const currentState = this.gameState.getCurrentModeState();
        if (currentState.gameStarted) return; // 游戏进行中不允许更改

        this.gameBoard.initializeBoard();
        this.renderBoard();
        this.updateRemainingCount();
    }

    updateGridSize(size) {
        const currentState = this.gameState.getCurrentModeState();
        if (currentState.gameStarted) return; // 游戏进行中不允许更改

        // 设置当前格子布局模式
        this.gameState.currentGridSize = size;

        if (size === 'custom') {
            this.customSizeControls.style.display = 'block';
            this.bindCustomSizeInputs();
            return; // 等待用户输入自定义尺寸
        } else if (size === 'auto') {
            // 自适应模式：根据屏幕大小自动选择
            this.customSizeControls.style.display = 'none';
            const isMobile = window.innerWidth < 768;
            if (isMobile) {
                this.gameState.rows = 4;
                this.gameState.cols = 6;
            } else {
                this.gameState.rows = 6;
                this.gameState.cols = 8;
            }
        } else {
            this.customSizeControls.style.display = 'none';
            const gridConfig = GameConfig.getGridSizeConfig(size);
            if (gridConfig && gridConfig.rows > 0 && gridConfig.cols > 0) {
                this.gameState.rows = gridConfig.rows;
                this.gameState.cols = gridConfig.cols;
            } else {
                // 如果配置无效，使用默认值
                this.gameState.rows = 4;
                this.gameState.cols = 6;
            }
        }

        this.gameState.time = this.gameState.calculateGameTime();
        this.gameBoard.initializeBoard();
        this.renderBoard();
        this.updateRemainingCount();
        this.updateTime();
    }

    bindCustomSizeInputs() {
        if (this.customRowsInput && this.customColsInput) {
            const updateCustomSize = () => {
                const currentState = this.gameState.getCurrentModeState();
                if (currentState.gameStarted) return;

                let rows = parseInt(this.customRowsInput.value);
                let cols = parseInt(this.customColsInput.value);

                // 确保格子总数为偶数
                let totalTiles = rows * cols;
                if (totalTiles % 2 !== 0) {
                    cols++;
                    this.customColsInput.value = cols;
                }

                // 保持自定义模式
                this.gameState.currentGridSize = 'custom';
                this.gameState.customRows = rows;
                this.gameState.customCols = cols;
                this.gameState.rows = rows;
                this.gameState.cols = cols;
                this.gameState.time = this.gameState.calculateGameTime();
                this.gameBoard.initializeBoard();
                this.renderBoard();
                this.updateRemainingCount();
                this.updateTime();
            };

            this.customRowsInput.addEventListener('change', updateCustomSize);
            this.customColsInput.addEventListener('change', updateCustomSize);
        }
    }

    updateDifficulty() {
        const currentState = this.gameState.getCurrentModeState();
        if (currentState.gameStarted) return; // 游戏进行中不允许更改

        // 根据难度更新提示次数和重排次数
        const difficultyConfig = GameConfig.getDifficultyConfig(this.gameState.currentDifficulty);
        this.gameState.hintCount = difficultyConfig.hints;
        this.gameState.shuffleCount = difficultyConfig.shuffles;
        this.gameState.time = this.gameState.calculateGameTime();
        this.updateTime();
    }

    updateArrangement() {
        const currentState = this.gameState.getCurrentModeState();
        if (currentState.gameStarted) return; // 游戏进行中不允许更改

        this.gameBoard.initializeBoard();
        this.renderBoard();
        this.updateRemainingCount();
    }

    bindEvents() {
        this.customStartPauseBtn = document.getElementById('customStartPauseBtn');
        this.customRestartBtn = document.getElementById('customRestartBtn');
        this.customHintBtn = document.getElementById('customHintBtn');
        this.customShuffleBtn = document.getElementById('customShuffleBtn');

        if (this.customStartPauseBtn) {
            this.customStartPauseBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.handleStartPause();
            });
        }

        if (this.customRestartBtn) {
            this.customRestartBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.restartGame();
            });
        }

        if (this.customHintBtn) {
            this.customHintBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.showHint();
            });
        }

        if (this.customShuffleBtn) {
            this.customShuffleBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.shuffleBoard();
            });
        }

        if (this.playAgainBtn) {
            this.playAgainBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.hideOverlay();
            });
        }

        // 点击空白区域关闭选择器
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.custom-select')) {
                this.closeAllSelectors();
            }
        });
    }

    // 初始化配置弹框
    initializeConfigModal() {
        if (!this.configModal) return;

        // 打开配置弹框
        if (this.configBtn) {
            this.configBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.showConfigModal();
            });
        }

        // 关闭配置弹框
        if (this.configCloseBtn) {
            this.configCloseBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.hideConfigModal();
            });
        }

        // 点击弹框外部关闭
        this.configModal.addEventListener('click', (e) => {
            if (e.target === this.configModal) {
                this.hideConfigModal();
            }
        });

        // 初始化配置选项
        this.initConfigOptions();

        // 确认配置按钮
        if (this.configConfirmBtn) {
            this.configConfirmBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.applyConfig();
                this.hideConfigModal();
            });
        }
    }

    // 初始化配置选项
    initConfigOptions() {
        const configOptions = this.configModal.querySelectorAll('.config-option');

        configOptions.forEach(option => {
            option.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();

                const parent = option.parentElement;
                // 移除同组的其他选中状态
                parent.querySelectorAll('.config-option').forEach(opt => {
                    opt.classList.remove('active');
                });
                // 设置当前选项为选中
                option.classList.add('active');

                // 处理自定义尺寸显示
                if (option.dataset.size === 'custom' && this.customSizeInput) {
                    this.customSizeInput.style.display = 'flex';
                } else if (option.dataset.size && this.customSizeInput) {
                    this.customSizeInput.style.display = 'none';
                }
            });
        });
    }

    // 应用配置
    applyConfig() {
        const currentState = this.gameState.getCurrentModeState();
        if (currentState.gameStarted) {
            Utils.showTemporaryMessage('游戏进行中无法更改配置', 2000);
            return;
        }

        // 获取选中的主题
        const selectedTheme = this.configModal.querySelector('[data-theme].active');
        if (selectedTheme) {
            this.gameState.currentTheme = selectedTheme.dataset.theme;
        }

        // 获取选中的格子布局
        const selectedSize = this.configModal.querySelector('[data-size].active');
        if (selectedSize) {
            const size = selectedSize.dataset.size;
            console.log('选中的布局:', size);
            if (size === 'custom' && this.customRowsInput && this.customColsInput) {
                const rows = parseInt(this.customRowsInput.value);
                const cols = parseInt(this.customColsInput.value);
                console.log('自定义尺寸 - 行:', rows, '列:', cols);

                // 确保格子总数为偶数
                let totalTiles = rows * cols;
                if (totalTiles % 2 !== 0) {
                    Utils.showTemporaryMessage('格子总数必须为偶数！已自动调整列数', 2500);
                    const adjustedCols = cols + 1;
                    this.customColsInput.value = adjustedCols;
                    this.gameState.cols = adjustedCols;
                    this.gameState.customCols = adjustedCols;
                    console.log('调整后列数:', adjustedCols);
                } else {
                    this.gameState.cols = cols;
                    this.gameState.customCols = cols;
                }

                this.gameState.rows = rows;
                this.gameState.customRows = rows;
                this.gameState.currentGridSize = 'custom';
                console.log('应用自定义布局:', this.gameState.rows, 'x', this.gameState.cols);
            } else if (size === 'auto') {
                const isMobile = window.innerWidth < 768;
                this.gameState.rows = isMobile ? 4 : 6;
                this.gameState.cols = isMobile ? 6 : 8;
                this.gameState.currentGridSize = 'auto';
                console.log('应用自适应布局:', this.gameState.rows, 'x', this.gameState.cols, 'isMobile:', isMobile, '屏幕宽度:', window.innerWidth);
            } else {
                const gridConfig = GameConfig.getGridSizeConfig(size);
                if (gridConfig) {
                    this.gameState.rows = gridConfig.rows;
                    this.gameState.cols = gridConfig.cols;
                    this.gameState.currentGridSize = size;
                    console.log('应用预设布局:', this.gameState.rows, 'x', this.gameState.cols);
                }
            }
        }

        // 获取选中的难度
        const selectedDifficulty = this.configModal.querySelector('[data-difficulty].active');
        if (selectedDifficulty) {
            this.gameState.currentDifficulty = selectedDifficulty.dataset.difficulty;
            const difficultyConfig = GameConfig.getDifficultyConfig(this.gameState.currentDifficulty);
            this.gameState.hintCount = difficultyConfig.hints;
            this.gameState.shuffleCount = difficultyConfig.shuffles;
        }

        // 获取选中的排列难度
        const selectedArrangement = this.configModal.querySelector('[data-arrangement].active');
        if (selectedArrangement) {
            this.gameState.currentArrangement = selectedArrangement.dataset.arrangement;
        }

        // 重新初始化游戏板（先初始化，确定最终的rows和cols）
        this.gameBoard.initializeBoard();
        this.renderBoard();

        // 根据最终的rows和cols计算时间
        this.gameState.time = this.gameState.calculateGameTime();

        // 更新UI
        this.updateRemainingCount();
        this.updateTime();
        this.updateConfigDisplay();

        Utils.showTemporaryMessage('配置已更新', 1500);
    }

    // 更新配置显示
    updateConfigDisplay() {
        if (!this.configText) return;

        const themeNames = {
            'fruits': '🍎 水果',
            'animals': '🐶 动物',
            'shapes': '🔴 图形',
            'faces': '😀 表情',
            'sports': '⚽ 运动',
            'food': '🍕 美食',
            'numbers': '1️⃣ 数字'
        };

        const difficultyNames = {
            'easy': '🟢 简单',
            'medium': '🟡 中等',
            'hard': '🔴 困难',
            'expert': '⚫ 专家'
        };

        const arrangementNames = {
            'simple': '🟢 简单',
            'moderate': '🟡 中等',
            'complex': '🔴 复杂',
            'nightmare': '💀 噩梦'
        };

        const themeName = themeNames[this.gameState.currentTheme] || '🍎 水果';
        const gridSize = `📐 ${this.gameState.rows}×${this.gameState.cols}`;
        const difficultyName = difficultyNames[this.gameState.currentDifficulty] || '🟡 中等';
        const arrangementName = arrangementNames[this.gameState.currentArrangement] || '🟡 中等';

        this.configText.textContent = `${themeName}|${gridSize}|${difficultyName}|${arrangementName}`;
    }

    // 显示配置弹框
    showConfigModal() {
        if (this.configModal) {
            this.configModal.classList.add('show');
        }
    }

    // 隐藏配置弹框
    hideConfigModal() {
        if (this.configModal) {
            this.configModal.classList.remove('show');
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
        this.customStartPauseBtn.textContent = '⏸️ 暂停';
        this.audioManager.playGameStartSound();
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

        this.customStartPauseBtn.textContent = '▶️ 继续';
        this.showPauseOverlay();
        this.clearSelection();
    }

    resumeGame() {
        this.gameState.setCurrentModeState({ gamePaused: false });
        this.startTimer();
        this.customStartPauseBtn.textContent = '⏸️ 暂停';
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

        // 根据当前配置重新计算游戏时间
        this.gameState.time = this.gameState.calculateGameTime();

        // 更新UI显示
        this.updateScore();
        this.updateTime();
        this.updateModeIndicator();

        // 确保按钮状态正确
        this.customStartPauseBtn.textContent = '▶️ 开始';

        // 重新初始化游戏板
        this.gameBoard.initializeBoard();
        this.renderBoard();
        this.updateRemainingCount();

        // 清理遮罩
        this.gameOverlay.classList.remove('show');
        this.hidePauseOverlay();
    }

    // ===== 游戏逻辑方法 =====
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
                // 立即检查匹配，不等待
                requestAnimationFrame(() => this.checkMatch());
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

        // 立即更新数据和清空选中，允许下一次点击
        this.gameState.board[tile1.row][tile1.col] = 0;
        this.gameState.board[tile2.row][tile2.col] = 0;
        this.gameState.selectedTiles = [];

        // 使用cssText批量设置样式，一次性隐藏，更高效
        tile1.tile.style.cssText += 'transform: scale(0) translateZ(0); opacity: 0; pointer-events: none;';
        tile2.tile.style.cssText += 'transform: scale(0) translateZ(0); opacity: 0; pointer-events: none;';

        // 移除选中样式
        tile1.tile.classList.remove('selected');
        tile2.tile.classList.remove('selected');

        // 立即更新分数，不等待下一帧
        this.gameState.score += 100;
        this.scoreElement.textContent = this.gameState.score;

        // 异步更新剩余数和检查完成，不阻塞
        requestAnimationFrame(() => {
            this.updateRemainingCount();
            if (this.isGameComplete()) {
                this.handleGameComplete();
            }
        });

        // 异步播放音效和连线，完全不阻塞
        this.audioManager.playMatchSound();
        this.showConnectionLine(tile1, tile2);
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

    handleGameComplete() {
        this.gameState.setCurrentModeState({ gameStarted: false });

        const currentState = this.gameState.getCurrentModeState();
        if (currentState.timer) {
            clearInterval(currentState.timer);
            this.gameState.setCurrentModeState({ timer: null });
        }

        const timeBonus = this.gameState.time * 10;
        this.gameState.score += timeBonus;
        this.updateScore();
        this.audioManager.playLevelCompleteSound();

        setTimeout(() => {
            this.showOverlay(
                '🎊 游戏完成！',
                `恭喜完成自定义模式！\n最终得分：${this.gameState.score}\n奖励时间分数：${timeBonus}`
            );
        }, 1000);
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

        const message = '时间用完了！';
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

        // 使用requestAnimationFrame优化渲染时机
        requestAnimationFrame(() => {
            this.gameBoard_element.innerHTML = '';
            this.gameBoard_element.style.gridTemplateColumns = `repeat(${this.gameState.cols}, 1fr)`;
            this.gameBoard_element.style.gridTemplateRows = `repeat(${this.gameState.rows}, 1fr)`;

            // 设置动态瓦片尺寸
            this.setDynamicTileSize();

            // 使用DocumentFragment批量渲染，减少重排
            const fragment = document.createDocumentFragment();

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
                        // 使用事件委托，不在每个tile上绑定事件
                        tile.addEventListener('click', (e) => this.handleTileClick(e), { passive: true });
                    }

                    fragment.appendChild(tile);
                }
            }

            // 一次性插入所有tiles，只触发一次重排
            this.gameBoard_element.appendChild(fragment);
        });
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
            return; // 相邻格子不显示连线
        }

        // 使用requestAnimationFrame优化渲染时机
        requestAnimationFrame(() => {
            // 避免重复连线 - 使用更快的方法
            const existingLines = this.gameBoard_element.querySelectorAll('.connection-line');
            if (existingLines.length > 0) {
                existingLines.forEach(line => line.remove());
            }

            const gameBoard = this.gameBoard_element;
            const tileSize = this.getTileSize();
            const gap = parseInt(window.getComputedStyle(gameBoard).gap) || 6;
            const boardPadding = 20;
            const lineThickness = Math.max(2, Math.min(6, Math.round(tileSize * 0.06))); // 减少线条粗细

            const connectionLine = document.createElement('div');
            connectionLine.className = 'connection-line';
            connectionLine.style.cssText = `
                position: absolute;
                top: -${boardPadding}px;
                left: -${boardPadding}px;
                right: -${boardPadding}px;
                bottom: -${boardPadding}px;
                pointer-events: none;
            `;

            // 使用DocumentFragment批量添加线段
            const fragment = document.createDocumentFragment();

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
                    let minX = Math.min(centerX1, centerX2);
                    let maxX = Math.max(centerX1, centerX2);

                    if (col1 === 0 || col2 === 0) minX = Math.min(minX, boardPadding / 2);
                    if (col1 === this.gameState.cols + 1 || col2 === this.gameState.cols + 1) {
                        maxX = Math.max(maxX, boardPadding + this.gameState.cols * (tileSize + gap) + boardPadding / 2);
                    }

                    segment.style.cssText = `
                        position: absolute;
                        left: ${minX}px;
                        top: ${centerY1 - lineThickness / 2}px;
                        width: ${maxX - minX}px;
                        height: ${lineThickness}px;
                    `;
                } else {
                    // 垂直线段
                    let minY = Math.min(centerY1, centerY2);
                    let maxY = Math.max(centerY1, centerY2);

                    if (row1 === 0 || row2 === 0) minY = Math.min(minY, boardPadding / 2);
                    if (row1 === this.gameState.rows + 1 || row2 === this.gameState.rows + 1) {
                        maxY = Math.max(maxY, boardPadding + this.gameState.rows * (tileSize + gap) + boardPadding / 2);
                    }

                    segment.style.cssText = `
                        position: absolute;
                        left: ${centerX1 - lineThickness / 2}px;
                        top: ${minY}px;
                        width: ${lineThickness}px;
                        height: ${maxY - minY}px;
                    `;
                }

                fragment.appendChild(segment);
            }

            connectionLine.appendChild(fragment);
            gameBoard.appendChild(connectionLine);

            // 极速移除连线 - 80ms与CSS动画一致
            setTimeout(() => {
                if (connectionLine.parentNode) {
                    connectionLine.remove();
                }
            }, 80);
        });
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
        this.restartGame();
    }

    // ===== UI更新方法 =====
    updateAllUIToInitialState() {
        this.updateModeIndicator();
        this.updateScore();
        this.updateTime();
        this.updateLevel();
        this.updateRemainingCount();

        this.customStartPauseBtn.textContent = '▶️ 开始';
        this.gameState.resetCurrentModeState();
    }

    updateModeIndicator() {
        if (this.modeIndicator) {
            this.modeIndicator.textContent = '自定义游戏';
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
            this.levelElement.textContent = '自定义';
        }
    }

    updateRemainingCount() {
        if (!this.progressBarFill || !this.progressText) return;

        // 计算总格子数和剩余格子数
        let total = 0;
        let remaining = 0;
        for (let row = 1; row <= this.gameState.rows; row++) {
            for (let col = 1; col <= this.gameState.cols; col++) {
                if (this.gameState.board[row][col] !== -1) {
                    total++;
                    if (this.gameState.board[row][col] !== 0) {
                        remaining++;
                    }
                }
            }
        }

        // 更新进度文本
        this.progressText.textContent = `${remaining}/${total}`;

        // 计算进度百分比（已完成的百分比）
        const percentage = total > 0 ? ((total - remaining) / total * 100) : 0;

        // 更新进度条宽度
        this.progressBarFill.style.width = `${percentage}%`;

        // 根据进度改变颜色
        if (percentage < 33) {
            this.progressBarFill.style.background = 'linear-gradient(90deg, #f093fb 0%, #f5576c 100%)';
        } else if (percentage < 66) {
            this.progressBarFill.style.background = 'linear-gradient(90deg, #ffc107 0%, #ff8f00 100%)';
        } else {
            this.progressBarFill.style.background = 'linear-gradient(90deg, #48bb78 0%, #38a169 100%)';
        }
    }

    initBackgroundAnimations() {
        Utils.initBackgroundAnimations();
    }

    // ===== 背景选择器方法 =====
    initBackgroundSelector() {
        if (!this.backgroundBtn || !this.backgroundModal) return;

        // 打开背景选择弹窗
        this.backgroundBtn.addEventListener('click', () => {
            this.audioManager.playButtonClickSound();
            this.showBackgroundModal();
        });

        // 关闭背景选择弹窗
        this.backgroundCloseBtn.addEventListener('click', () => {
            this.audioManager.playButtonClickSound();
            this.hideBackgroundModal();
        });

        // 点击弹窗外部关闭
        this.backgroundModal.addEventListener('click', (e) => {
            if (e.target === this.backgroundModal) {
                this.hideBackgroundModal();
            }
        });

        // 初始化Tab切换
        this.initBackgroundTabs();

        // 渲染所有分类的预设背景选项
        this.renderPresetBackgrounds();

        // 上传自定义背景
        this.uploadBackgroundBtn.addEventListener('click', async () => {
            this.audioManager.playButtonClickSound();
            try {
                await this.backgroundManager.uploadCustomBackground();
                Utils.showTemporaryMessage('背景已更新', 2000);
                this.renderPresetBackgrounds(); // 更新选中状态
            } catch (error) {
                console.error('上传背景失败:', error);
                Utils.showTemporaryMessage('上传失败: ' + error.message, 3000);
            }
        });

        // 重置背景
        this.resetBackgroundBtn.addEventListener('click', () => {
            this.audioManager.playButtonClickSound();
            this.backgroundManager.resetBackground();
            this.renderPresetBackgrounds(); // 更新选中状态
            Utils.showTemporaryMessage('已恢复默认背景', 2000);
        });
    }

    initBackgroundTabs() {
        const tabs = document.querySelectorAll('.background-tab');
        const panes = document.querySelectorAll('.tab-pane');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetTab = tab.dataset.tab;

                // 移除所有active类
                tabs.forEach(t => t.classList.remove('active'));
                panes.forEach(p => p.classList.remove('active'));

                // 添加active类到当前tab和对应pane
                tab.classList.add('active');
                const targetPane = document.querySelector(`.tab-pane[data-pane="${targetTab}"]`);
                if (targetPane) {
                    targetPane.classList.add('active');
                }

                this.audioManager.playButtonClickSound();
            });
        });
    }

    showBackgroundModal() {
        if (this.backgroundModal) {
            this.backgroundModal.classList.add('show');
        }
    }

    hideBackgroundModal() {
        if (this.backgroundModal) {
            this.backgroundModal.classList.remove('show');
        }
    }

    renderPresetBackgrounds() {
        const presetBackgrounds = this.backgroundManager.getPresetBackgrounds();
        const currentBg = this.backgroundManager.getCurrentBackgroundInfo();

        // 按分类渲染到不同的grid中
        const categoryGridMap = {
            'game': document.getElementById('gameBackgroundGrid'),
            'animated': document.getElementById('animatedBackgroundGrid'),
            'image': document.getElementById('imageBackgroundGrid'),
            'classic': document.getElementById('classicBackgroundGrid')
        };

        // 清空所有grid
        Object.values(categoryGridMap).forEach(grid => {
            if (grid) grid.innerHTML = '';
        });

        // 按分类渲染背景选项
        presetBackgrounds.forEach(bg => {
            const targetGrid = categoryGridMap[bg.category];
            if (!targetGrid) return;

            const option = document.createElement('div');
            option.className = 'background-option';
            option.style.background = bg.value;

            // 如果是动画背景，添加动画类
            if (bg.isAnimated) {
                option.style.backgroundSize = '400% 400%';
                option.style.animation = 'gradient-shift 15s ease infinite';
            }

            // 检查是否为当前选中的背景
            if (currentBg.type === 'preset' && currentBg.value === bg.value) {
                option.classList.add('active');
            }

            const label = document.createElement('div');
            label.className = 'background-label';
            label.textContent = bg.name;
            option.appendChild(label);

            // 添加描述（如果有）
            if (bg.description) {
                const desc = document.createElement('div');
                desc.className = 'background-description';
                desc.style.fontSize = '0.7rem';
                desc.style.color = 'rgba(255, 255, 255, 0.8)';
                desc.style.marginTop = '4px';
                desc.textContent = bg.description;
                option.appendChild(desc);
            }

            option.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.backgroundManager.applyPresetBackground(bg.value, bg.id);
                this.renderPresetBackgrounds(); // 更新选中状态
                Utils.showTemporaryMessage('背景已更新', 1500);
            });

            targetGrid.appendChild(option);
        });
    }
}

// 启动自定义模式游戏
document.addEventListener('DOMContentLoaded', () => {
    new CustomGame();
});