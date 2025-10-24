// 连连看游戏主类 - 整合所有模块
class LianliankanGame {
    constructor() {
        // 初始化各个管理器
        this.gameState = new GameState();
        this.audioManager = new AudioManager();
        this.gameBoard = new GameBoard(this.gameState);
        this.adventureMode = new AdventureMode(this.gameState);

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

        // 模式选择相关元素
        this.modeSelectionScreen = null;
        this.gameContainer = null;
        this.adventureModeBtn = null;
        this.customModeBtn = null;
        this.backBtn = null;
        this.modeIndicator = null;

        // 按钮元素
        this.customStartPauseBtn = null;
        this.customRestartBtn = null;
        this.customHintBtn = null;
        this.customShuffleBtn = null;
        this.adventureStartPauseBtn = null;
        this.adventureRestartBtn = null;
        this.adventureHintBtn = null;
        this.adventureShuffleBtn = null;
        this.adventureNextBtn = null;

        // 初始化游戏
        this.initializeModeSelection();
        this.initBackgroundAnimations();
    }

    // ===== 模式选择相关方法 =====
    initializeModeSelection() {
        this.modeSelectionScreen = document.getElementById('modeSelectionScreen');
        this.gameContainer = document.getElementById('gameContainer');
        this.adventureModeBtn = document.getElementById('adventureModeBtn');
        this.customModeBtn = document.getElementById('customModeBtn');

        // 绑定模式选择事件
        this.adventureModeBtn.addEventListener('click', () => {
            this.audioManager.playButtonClickSound();
            this.selectMode('adventure');
        });

        this.customModeBtn.addEventListener('click', () => {
            this.audioManager.playButtonClickSound();
            this.selectMode('custom');
        });

        // 更新闯关模式按钮显示进度
        this.updateAdventureModeDisplay();

        // 显示模式选择界面
        this.showModeSelection();
    }

    selectMode(mode) {
        console.log('=== 选择游戏模式 ===');
        console.log(`选择模式: ${mode}`);

        // 强制重置游戏状态
        this.gameState.terminateCurrentGame();
        this.forceHidePauseOverlay();

        // 设置新模式
        this.gameState.gameMode = mode;
        this.gameState.showingModeSelection = false;

        // 隐藏模式选择界面
        this.modeSelectionScreen.style.display = 'none';
        this.gameContainer.style.display = 'flex';

        // 初始化游戏界面
        this.initializeGameInterface();
    }

    showModeSelection() {
        this.gameState.showingModeSelection = true;
        this.modeSelectionScreen.style.display = 'flex';
        this.gameContainer.style.display = 'none';

        // 更新进度显示
        this.updateAdventureModeDisplay();
    }

    updateAdventureModeDisplay() {
        const adventureModeCard = document.getElementById('adventureModeCard');
        if (adventureModeCard) {
            const progress = this.gameState.getProgressSummary();
            const progressText = progress.maxLevel > 0 ?
                `当前进度: 第${progress.maxLevel}关\n总分: ${progress.totalScore}分\n成就: ${progress.achievements}个` :
                `挑战不同难度的关卡\n逐步提升你的技能`;

            // 更新描述文本
            const descElement = adventureModeCard.querySelector('p');
            if (descElement) {
                descElement.innerHTML = progressText.replace(/\n/g, '<br>');
            }

            // 更新按钮文本
            const btnElement = adventureModeCard.querySelector('.mode-btn');
            if (btnElement) {
                btnElement.textContent = progress.maxLevel > 0 ? `继续闯关 (第${this.gameState.currentAdventureLevel}关)` : '开始闯关';
            }
        }
    }

    returnToModeSelection() {
        console.log('=== 返回模式选择界面 ===');

        // 终止当前游戏
        this.gameState.terminateCurrentGame();
        this.forceHidePauseOverlay();

        // 清理遮罩
        if (this.gameOverlay) {
            this.gameOverlay.classList.remove('show');
        }

        // 重置按钮状态
        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
        }

        // 重置模式状态
        this.gameState.gameMode = null;
        this.gameState.currentAdventureLevel = Math.max(1, this.gameState.adventureProgress.maxCompletedLevel + 1);

        // 显示模式选择界面
        this.showModeSelection();
    }

    // ===== 游戏界面初始化 =====
    initializeGameInterface() {
        this.initializeElements();

        // 根据游戏模式应用设置
        if (this.gameState.gameMode === 'adventure') {
            this.adventureMode.setupAdventureMode();
        } else {
            this.setupCustomMode();
        }

        // 初始化自适应格子布局
        if (this.gameState.currentGridSize === 'auto') {
            this.gameBoard.calculateAutoGridSize();
        }

        // 初始化游戏时间
        this.gameState.time = this.gameState.calculateGameTime();
        this.gameBoard.initializeBoard();

        // 渲染游戏板
        this.renderBoard();

        // 监听窗口大小变化
        this.setupResizeListener();

        // 更新所有UI显示到初始状态
        this.updateAllUIToInitialState();
    }

    setupCustomMode() {
        // 显示自定义设置控件
        this.showCustomControls();

        // 重置为默认设置
        this.gameState.currentGridSize = 'auto';
        this.gameState.currentTheme = 'fruits';
        this.gameState.currentDifficulty = 'medium';
        this.gameState.currentArrangement = 'moderate';

        // 更新选择器显示为默认值
        this.updateCustomModeSelectors();

        // 显示自定义模式控制按钮
        this.showModeControls();

        console.log('自定义模式已加载，可自由调整游戏设置');
    }

    updateCustomModeSelectors() {
        // 更新各种选择器显示
        const updates = [
            { id: 'themeSelect', text: '🍎 水果' },
            { id: 'gridSizeSelect', text: '🔄 自适应' },
            { id: 'difficultySelect', text: '🟡 中等' },
            { id: 'arrangementSelect', text: '🔀 中等排列' }
        ];

        updates.forEach(({ id, text }) => {
            const select = document.getElementById(id);
            if (select) {
                const current = select.querySelector('.select-current');
                if (current) {
                    current.textContent = text;
                }
            }
        });
    }

    // ===== UI元素初始化 =====
    initializeElements() {
        this.gameBoard_element = document.getElementById('gameBoard');
        this.scoreElement = document.getElementById('score');
        this.timeElement = document.getElementById('time');
        this.levelElement = document.getElementById('level');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.playAgainBtn = document.getElementById('playAgainBtn');

        // 初始化返回按钮和模式指示器
        this.backBtn = document.getElementById('backBtn');
        this.modeIndicator = document.getElementById('modeIndicator');

        // 绑定返回按钮事件
        if (this.backBtn) {
            this.backBtn.addEventListener('click', () => {
                this.audioManager.playButtonClickSound();
                this.returnToModeSelection();
            });
        }

        // 添加格子数显示元素和主题选择器
        this.addGridSizeDisplay();
        this.addThemeSelector();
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

    addThemeSelector() {
        const gameHeader = document.querySelector('.game-header');

        // 创建选择器容器和游戏控制按钮
        let selectorContainer = document.querySelector('.game-selectors');
        if (!selectorContainer) {
            selectorContainer = document.createElement('div');
            selectorContainer.className = 'game-selectors';
            selectorContainer.innerHTML = this.getSelectorHTML();
            gameHeader.appendChild(selectorContainer);
        }

        let gameControlsContainer = document.querySelector('.game-controls-header');
        if (!gameControlsContainer) {
            gameControlsContainer = document.createElement('div');
            gameControlsContainer.className = 'game-controls-header';
            gameControlsContainer.innerHTML = this.getControlsHTML();
            gameHeader.appendChild(gameControlsContainer);
        }

        // 初始化选择器和事件绑定
        this.initializeSelectors();
        this.bindEvents();
    }

    getSelectorHTML() {
        return `
            <div class="selector-group">
                <label>主题选择:</label>
                <div class="custom-select" id="themeSelect">
                    <div class="select-header">
                        <span class="select-current">🍎 水果</span>
                        <span class="select-arrow">▼</span>
                    </div>
                    <div class="select-options">
                        <div class="select-option" data-value="fruits">🍎 水果</div>
                        <div class="select-option" data-value="animals">🐶 动物</div>
                        <div class="select-option" data-value="shapes">🔴 图形</div>
                        <div class="select-option" data-value="faces">😀 表情</div>
                        <div class="select-option" data-value="sports">⚽ 运动</div>
                        <div class="select-option" data-value="food">🍕 美食</div>
                        <div class="select-option" data-value="numbers">1️⃣ 数字</div>
                    </div>
                </div>
            </div>
            <div class="selector-group">
                <label>格子布局:</label>
                <div class="custom-select" id="gridSizeSelect">
                    <div class="select-header">
                        <span class="select-current">🔄 自适应</span>
                        <span class="select-arrow">▼</span>
                    </div>
                    <div class="select-options">
                        <div class="select-option" data-value="small">📱 小型 (4×6)</div>
                        <div class="select-option" data-value="medium">💻 中型 (5×6)</div>
                        <div class="select-option" data-value="large">🖥️ 大型 (6×8)</div>
                        <div class="select-option" data-value="xlarge">📺 超大 (8×10)</div>
                        <div class="select-option" data-value="auto">🔄 自适应</div>
                        <div class="select-option" data-value="custom">⚙️ 自定义</div>
                    </div>
                </div>
            </div>
            <div class="selector-group">
                <label>游戏难度:</label>
                <div class="custom-select" id="difficultySelect">
                    <div class="select-header">
                        <span class="select-current">🟡 中等</span>
                        <span class="select-arrow">▼</span>
                    </div>
                    <div class="select-options">
                        <div class="select-option" data-value="easy">🟢 简单</div>
                        <div class="select-option" data-value="medium">🟡 中等</div>
                        <div class="select-option" data-value="hard">🔴 困难</div>
                        <div class="select-option" data-value="expert">⚫ 专家</div>
                    </div>
                </div>
            </div>
            <div class="selector-group">
                <label>排列难度:</label>
                <div class="custom-select" id="arrangementSelect">
                    <div class="select-header">
                        <span class="select-current">🔀 中等排列</span>
                        <span class="select-arrow">▼</span>
                    </div>
                    <div class="select-options">
                        <div class="select-option" data-value="simple">🟢 简单排列</div>
                        <div class="select-option" data-value="moderate">🟡 中等排列</div>
                        <div class="select-option" data-value="complex">🔴 复杂排列</div>
                        <div class="select-option" data-value="nightmare">💀 噩梦排列</div>
                    </div>
                </div>
            </div>
            <div class="custom-size-controls" id="customSizeControls" style="display: none;">
                <div class="custom-input-group">
                    <label for="customRows">行数:</label>
                    <input type="number" id="customRows" min="3" max="12" value="4" class="custom-input">
                </div>
                <div class="custom-input-group">
                    <label for="customCols">列数:</label>
                    <input type="number" id="customCols" min="4" max="12" value="6" class="custom-input">
                </div>
                <div class="custom-hint" style="font-size: 0.6rem; color: #718096; text-align: center; margin-top: 2px;">
                    总格子数会自动调整为偶数
                </div>
            </div>
        `;
    }

    getControlsHTML() {
        return `
            <div class="mode-controls custom-mode-controls">
                <div class="control-group">
                    <button id="customStartPauseBtn" class="btn btn-primary">开始游戏</button>
                    <button id="customRestartBtn" class="btn btn-secondary">重新开始</button>
                </div>
                <div class="control-group">
                    <button id="customHintBtn" class="btn btn-hint">提示</button>
                    <button id="customShuffleBtn" class="btn btn-shuffle">重排</button>
                </div>
            </div>
            <div class="mode-controls adventure-mode-controls">
                <div class="control-group">
                    <button id="adventureStartPauseBtn" class="btn btn-primary">开始游戏</button>
                    <button id="adventureRestartBtn" class="btn btn-secondary">重新开始</button>
                </div>
                <div class="control-group">
                    <button id="adventureHintBtn" class="btn btn-hint">提示</button>
                    <button id="adventureShuffleBtn" class="btn btn-shuffle">重排</button>
                    <button id="adventureNextBtn" class="btn btn-warning" style="display: none;">下一关</button>
                </div>
            </div>
        `;
    }

    // ===== 选择器和事件相关 =====
    initializeSelectors() {
        this.initCustomSelect('themeSelect', this.gameState.currentTheme, (value) => {
            this.changeTheme(value);
        });

        this.initCustomSelect('gridSizeSelect', this.gameState.currentGridSize, (value) => {
            this.changeGridSize(value);
        });

        this.initCustomSelect('difficultySelect', this.gameState.currentDifficulty, (value) => {
            this.changeDifficulty(value);
        });

        this.initCustomSelect('arrangementSelect', this.gameState.currentArrangement, (value) => {
            this.changeArrangementDifficulty(value);
        });

        // 自定义尺寸控件
        this.setupCustomSizeControls();
    }

    initCustomSelect(selectId, currentValue, onChangeCallback) {
        const selectElement = document.getElementById(selectId);
        if (!selectElement) return;

        const selectHeader = selectElement.querySelector('.select-header');
        const selectOptions = selectElement.querySelector('.select-options');
        const selectCurrent = selectElement.querySelector('.select-current');

        // 设置初始值
        const currentOption = selectOptions.querySelector(`[data-value="${currentValue}"]`);
        if (currentOption) {
            selectCurrent.textContent = currentOption.textContent;
        }

        // 点击头部展开/收起选项
        selectHeader.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleCustomSelect(selectElement);
        });

        // 选项点击事件
        selectOptions.addEventListener('click', (e) => {
            const option = e.target.closest('.select-option');
            if (option) {
                const value = option.dataset.value;
                const text = option.textContent;

                // 更新显示
                selectCurrent.textContent = text;

                // 移除其他选择器的活跃状态
                document.querySelectorAll('.custom-select').forEach(select => {
                    select.classList.remove('active');
                });

                // 触发回调
                onChangeCallback(value);
            }
        });

        // 点击外部关闭
        document.addEventListener('click', (e) => {
            if (!selectElement.contains(e.target)) {
                selectElement.classList.remove('active');
            }
        });
    }

    toggleCustomSelect(selectElement) {
        // 关闭其他选择器
        document.querySelectorAll('.custom-select').forEach(select => {
            if (select !== selectElement) {
                select.classList.remove('active');
            }
        });

        // 切换当前选择器
        selectElement.classList.toggle('active');
    }

    setupCustomSizeControls() {
        const customRowsInput = document.getElementById('customRows');
        const customColsInput = document.getElementById('customCols');

        if (!customRowsInput || !customColsInput) return;

        customRowsInput.value = this.gameState.customRows;
        customColsInput.value = this.gameState.customCols;

        customRowsInput.addEventListener('change', (e) => {
            let rows = parseInt(e.target.value);
            if (isNaN(rows) || rows < 3) rows = 3;
            if (rows > 12) rows = 12;

            this.gameState.customRows = rows;
            e.target.value = rows;

            if (this.gameState.currentGridSize === 'custom') {
                this.validateAndUpdateCustomGrid();
            }
        });

        customColsInput.addEventListener('change', (e) => {
            let cols = parseInt(e.target.value);
            if (isNaN(cols) || cols < 4) cols = 4;
            if (cols > 12) cols = 12;

            this.gameState.customCols = cols;
            e.target.value = cols;

            if (this.gameState.currentGridSize === 'custom') {
                this.validateAndUpdateCustomGrid();
            }
        });
    }

    validateAndUpdateCustomGrid() {
        const totalTiles = this.gameState.customRows * this.gameState.customCols;
        if (totalTiles % 2 !== 0) {
            if (this.gameState.customCols < 12) {
                this.gameState.customCols++;
                document.getElementById('customCols').value = this.gameState.customCols;
            } else if (this.gameState.customRows < 12) {
                this.gameState.customRows++;
                document.getElementById('customRows').value = this.gameState.customRows;
            } else {
                this.gameState.customCols--;
                document.getElementById('customCols').value = this.gameState.customCols;
            }

            Utils.showTemporaryMessage('已自动调整为偶数格子数', 2000);
        }

        this.updateCustomGridSize();
    }

    updateCustomGridSize() {
        GameConfig.gridSizes.custom.rows = this.gameState.customRows;
        GameConfig.gridSizes.custom.cols = this.gameState.customCols;

        if (!this.gameState.gameStarted) {
            this.gameState.time = this.gameState.calculateGameTime();
            this.updateTime();
            this.gameBoard.initializeBoard();
            this.renderBoard();
            this.updateGridSizeDisplay();
            this.updateRemainingCount();
        }
    }

    // ===== 设置更改方法 =====
    changeTheme(themeName) {
        if (GameConfig.iconThemes[themeName]) {
            this.gameState.currentTheme = themeName;

            if (!this.gameState.gameStarted) {
                this.gameBoard.initializeBoard();
                this.renderBoard();
                this.updateRemainingCount();
            }
        }
    }

    changeGridSize(sizeName) {
        if (GameConfig.gridSizes[sizeName]) {
            this.gameState.currentGridSize = sizeName;

            const customSizeControls = document.getElementById('customSizeControls');
            if (sizeName === 'custom') {
                if (customSizeControls) customSizeControls.style.display = 'flex';
                this.updateCustomGridSize();
            } else {
                if (customSizeControls) customSizeControls.style.display = 'none';
                if (sizeName === 'auto') {
                    this.gameBoard.calculateAutoGridSize();
                }
            }

            if (!this.gameState.gameStarted) {
                this.gameState.time = this.gameState.calculateGameTime();
                this.updateTime();
                this.gameBoard.initializeBoard();
                this.renderBoard();
                this.updateGridSizeDisplay();
                this.updateRemainingCount();
            }
        }
    }

    changeDifficulty(difficultyName) {
        if (GameConfig.difficultyLevels[difficultyName]) {
            this.gameState.currentDifficulty = difficultyName;
            const difficultyConfig = GameConfig.difficultyLevels[difficultyName];

            if (!this.gameState.gameStarted) {
                this.gameState.time = this.gameState.calculateGameTime();
                this.gameState.hintCount = difficultyConfig.hints;
                this.gameState.shuffleCount = difficultyConfig.shuffles;
                this.updateTime();
            }
        }
    }

    changeArrangementDifficulty(arrangementName) {
        if (GameConfig.arrangementComplexities[arrangementName]) {
            this.gameState.currentArrangement = arrangementName;
            console.log(`排列难度切换为: ${GameConfig.arrangementComplexities[arrangementName].name}`);

            if (!this.gameState.gameStarted) {
                this.gameBoard.initializeBoard();
                this.renderBoard();
                this.updateRemainingCount();
            }
        }
    }

    // ===== 按钮绑定和模式控制 =====
    bindEvents() {
        this.bindCustomModeEvents();
        this.bindAdventureModeEvents();

        this.playAgainBtn.addEventListener('click', () => {
            this.audioManager.playButtonClickSound();
            this.hideOverlay();
        });

        console.log('所有模式的按钮事件绑定完成');
    }

    bindCustomModeEvents() {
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
    }

    bindAdventureModeEvents() {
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
    }

    getCurrentModeStartPauseBtn() {
        if (this.gameState.gameMode === 'adventure') {
            return this.adventureStartPauseBtn;
        } else if (this.gameState.gameMode === 'custom') {
            return this.customStartPauseBtn;
        }
        return null;
    }

    showModeControls() {
        const customControls = document.querySelector('.custom-mode-controls');
        const adventureControls = document.querySelector('.adventure-mode-controls');

        if (!customControls || !adventureControls) return;

        if (this.gameState.gameMode === 'custom') {
            customControls.classList.add('show');
            adventureControls.classList.remove('show');
        } else if (this.gameState.gameMode === 'adventure') {
            customControls.classList.remove('show');
            adventureControls.classList.add('show');
        }
    }

    hideCustomControls() {
        const gameSelectors = document.querySelector('.game-selectors');
        if (gameSelectors) {
            gameSelectors.style.display = 'none';
        }
        const gameControls = document.querySelector('.game-controls-header');
        if (gameControls) {
            gameControls.style.display = 'flex';
        }
    }

    showCustomControls() {
        const gameSelectors = document.querySelector('.game-selectors');
        if (gameSelectors) {
            gameSelectors.style.display = 'flex';
        }
        const gameControls = document.querySelector('.game-controls-header');
        if (gameControls) {
            gameControls.style.display = 'flex';
        }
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
        this.forceHidePauseOverlay();

        this.gameState.setCurrentModeState({
            gameStarted: true,
            gamePaused: false
        });

        this.startTimer();

        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '暂停';
        }

        this.audioManager.playGameStartSound();

        if (this.gameState.gameMode === 'adventure') {
            this.gameState.recordLevelStart(this.gameState.currentAdventureLevel);
        }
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

        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '继续';
        }

        this.showPauseOverlay();
        this.clearSelection();
    }

    resumeGame() {
        this.gameState.setCurrentModeState({ gamePaused: false });
        this.startTimer();

        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '暂停';
        }

        this.hidePauseOverlay();
    }

    restartGame() {
        this.gameState.resetCurrentModeState();
        this.gameState.score = 0;
        this.gameState.selectedTiles = [];

        if (this.gameState.gameMode === 'adventure') {
            this.adventureMode.setupAdventureMode();
        } else {
            const difficultyConfig = GameConfig.difficultyLevels[this.gameState.currentDifficulty];
            this.gameState.hintCount = difficultyConfig.hints;
            this.gameState.shuffleCount = difficultyConfig.shuffles;
        }

        this.gameState.time = this.gameState.calculateGameTime();

        this.updateScore();
        this.updateTime();
        this.updateLevel();

        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
        }

        this.gameBoard.initializeBoard();
        this.renderBoard();
        this.updateGridSizeDisplay();
        this.updateRemainingCount();
        this.gameOverlay.classList.remove('show');
        this.hidePauseOverlay();
        this.hideAdventureNextButton();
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
        if (this.gameState.gameMode === 'adventure') {
            this.handleAdventureLevelComplete();
        } else {
            // 自定义模式的处理逻辑
            this.gameState.setCurrentModeState({
                gameStarted: false,
                levelCompleted: true
            });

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
                this.showOverlay('恭喜过关！', `第${this.gameState.level}关完成！奖励时间分数：${this.gameState.time * 10}`);
            }, 1000);
        }
    }

    handleAdventureLevelComplete() {
        this.gameState.adventureModeState.gameStarted = false;
        this.gameState.adventureModeState.levelCompleted = true;

        this.gameState.gameStarted = false;
        this.gameState.levelCompleted = true;

        if (this.gameState.adventureModeState.timer) {
            clearInterval(this.gameState.adventureModeState.timer);
            this.gameState.adventureModeState.timer = null;
            this.gameState.timer = null;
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
        this.gameState.resetCurrentModeState();
        this.gameState.selectedTiles = [];

        this.adventureMode.setupAdventureMode();

        this.gameState.time = this.gameState.calculateGameTime();
        this.updateTime();
        this.updateLevel();
        this.updateModeIndicator();
        this.gameBoard.initializeBoard();
        this.renderBoard();
        this.updateGridSizeDisplay();
        this.updateRemainingCount();

        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
        }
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

    // ===== 计时器和游戏流程 =====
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

        const message = this.gameState.gameMode === 'adventure' ?
            `第${this.gameState.currentAdventureLevel}关时间用完了！` : '时间用完了！';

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

    forceHidePauseOverlay() {
        console.log('=== 强制清理暂停遮罩 ===');

        this.gameState.gamePaused = false;

        const pauseOverlay = document.getElementById('pauseOverlay');
        if (pauseOverlay) {
            pauseOverlay.style.display = 'none';
            try {
                pauseOverlay.remove();
            } catch (e) {
                console.warn('移除暂停遮罩时出错:', e);
            }
        }

        const allPauseOverlays = document.querySelectorAll('[id*="pause"], [class*="pause"]');
        allPauseOverlays.forEach((overlay) => {
            if (overlay.style.position === 'fixed') {
                overlay.style.display = 'none';
            }
        });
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

            // 使用DocumentFragment批量添加DOM节点，减少重绘
            const fragment = document.createDocumentFragment();

            for (let row = 1; row <= this.gameState.rows; row++) {
                for (let col = 1; col <= this.gameState.cols; col++) {
                    const tile = document.createElement('div');
                    tile.className = 'tile';
                    tile.dataset.row = row;
                    tile.dataset.col = col;
                    tile.dataset.symbol = this.gameState.board[row][col];

                    // 使用::after伪元素显示内容，减少DOM操作
                    tile.setAttribute('data-symbol', this.gameState.board[row][col]);

                    if (this.gameState.board[row][col] === 0) {
                        tile.style.visibility = 'hidden';
                    } else if (this.gameState.board[row][col] === -1) {
                        // 阻挡格子的特殊样式
                        tile.className = 'tile blocked-tile';
                        tile.setAttribute('data-symbol', GameConfig.getBlockedTileSymbol(this.gameState.currentTheme));
                        tile.style.visibility = 'visible';

                        const blockStyle = GameConfig.getBlockedTileStyle(this.gameState.currentTheme);
                        tile.style.backgroundColor = blockStyle.backgroundColor;
                        tile.style.color = blockStyle.color;
                        tile.style.border = blockStyle.border;

                        tile.style.cursor = 'not-allowed';
                        tile.style.opacity = '0.9';
                        tile.style.boxShadow = 'inset 0 0 10px rgba(0,0,0,0.5)';
                    } else {
                        // 使用事件委托而不是每个tile绑定事件
                        tile.style.cursor = 'pointer';
                    }

                    fragment.appendChild(tile);
                }
            }

            // 一次性添加所有节点
            this.gameBoard_element.appendChild(fragment);

            // 使用事件委托处理点击
            this.setupBoardEventDelegation();
        });
    }

    // 使用事件委托优化点击性能
    setupBoardEventDelegation() {
        // 移除旧的事件监听器（如果存在）
        if (this._boardClickHandler) {
            this.gameBoard_element.removeEventListener('click', this._boardClickHandler);
        }

        // 创建新的事件处理器
        this._boardClickHandler = (event) => {
            const tile = event.target.closest('.tile');
            if (tile && tile.classList.contains('tile') && !tile.classList.contains('blocked-tile')) {
                this.handleTileClick(event);
            }
        };

        // 绑定事件到父元素
        this.gameBoard_element.addEventListener('click', this._boardClickHandler);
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
        if (this.gameState.gameMode === 'adventure' && !currentState.gameStarted) {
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
        this.updateModeIndicator();
        this.updateScore();
        this.updateTime();
        this.updateLevel();
        this.updateGridSizeDisplay();
        this.updateRemainingCount();

        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
        }

        this.gameState.resetCurrentModeState();
    }

    updateModeIndicator() {
        if (this.modeIndicator) {
            if (this.gameState.gameMode === 'adventure') {
                const level = this.adventureMode.getCurrentLevelConfig();
                this.modeIndicator.textContent = `第${this.gameState.currentAdventureLevel}关: ${level.name}`;
            } else {
                this.modeIndicator.textContent = '自定义模式';
            }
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
            if (this.gameState.gameMode === 'adventure') {
                this.levelElement.textContent = this.gameState.currentAdventureLevel;
            } else {
                this.levelElement.textContent = this.gameState.level;
            }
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

    // ===== 窗口调整相关 =====
    setupResizeListener() {
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                if (this.gameState.currentGridSize === 'auto' && !this.gameState.gameStarted) {
                    this.gameBoard.calculateAutoGridSize();
                    this.gameBoard.initializeBoard();
                } else {
                    this.setDynamicTileSize();
                }
            }, 100);
        });
    }

    // ===== 初始化背景动画 =====
    initBackgroundAnimations() {
        Utils.initBackgroundAnimations();
    }
}

// 启动游戏
document.addEventListener('DOMContentLoaded', () => {
    new LianliankanGame();
});