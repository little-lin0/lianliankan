class LianliankanGame {
    constructor() {
        this.board = [];
        this.selectedTiles = [];
        this.score = 0;
        this.time = 0;
        this.level = 1;
        // 通用游戏状态（保持向后兼容）
        this.gameStarted = false;
        this.gamePaused = false;
        this.levelCompleted = false; // 关卡是否完成的标志
        this.timer = null;

        // 自定义模式独立状态
        this.customModeState = {
            gameStarted: false,
            gamePaused: false,
            levelCompleted: false,
            timer: null
        };

        // 闯关模式独立状态
        this.adventureModeState = {
            gameStarted: false,
            gamePaused: false,
            levelCompleted: false,
            timer: null
        };
        this.hintCount = 3;
        this.shuffleCount = 3;

        // 游戏模式
        this.gameMode = null; // 'adventure' 或 'custom'
        this.showingModeSelection = true;

        // 动态关卡生成系统
        this.currentAdventureLevel = 1; // 当前关卡数（从1开始）
        this.maxCompletedLevel = 0; // 最大完成的关卡数
        this.levelConfigCache = {}; // 关卡配置缓存，避免重复生成

        // 闯关记录系统
        this.adventureProgress = {
            maxCompletedLevel: 0,  // 最高完成关卡
            totalScore: 0,         // 总累积分数
            levelRecords: {},      // 各关卡记录 {levelNumber: {bestTime, bestScore, attempts, completed}}
            playTime: 0,           // 总游戏时间（秒）
            achievements: []       // 成就列表
        };

        // 从本地存储加载闯关进度
        this.loadAdventureProgress();

        // 关卡生成配置
        this.levelGeneration = {
            // 基础关卡配置
            baseConfig: {
                minRows: 3,
                maxRows: 12,
                minCols: 4,
                maxCols: 12,
                themes: ['fruits', 'animals', 'shapes', 'faces', 'sports', 'food', 'numbers'],
                difficulties: ['easy', 'medium', 'hard', 'expert'],
                arrangements: ['simple', 'moderate', 'complex', 'nightmare']
            },
            // 关卡名称模板
            levelNames: {
                'fruits': ['水果乐园', '果味天堂', '鲜果世界', '甜蜜果园', '热带风情'],
                'animals': ['动物王国', '野生世界', '萌宠乐园', '森林探险', '海底总动员'],
                'shapes': ['几何空间', '图形世界', '色彩魔方', '抽象艺术', '数学王国'],
                'faces': ['表情王国', '笑脸天地', '情感世界', '快乐星球', '心情花园'],
                'sports': ['运动挑战', '竞技场', '奥运会', '健身房', '体育嘉年华'],
                'food': ['美食天堂', '厨房大师', '味觉盛宴', '烹饪世界', '餐厅物语'],
                'numbers': ['数字迷宫', '算数王国', '逻辑世界', '数学乐园', '计算天地']
            }
        };

        // 可选择的图标主题
        this.iconThemes = {
            // 水果主题
            fruits: ['🍎', '🍊', '🍋', '🍌', '🍇', '🍓', '🥝', '🍑', '🍒', '🥭', '🍍', '🥥', '🍉', '🍈', '🫐', '🍅'],

            // 动物主题
            animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐧'],

            // 几何图形主题
            shapes: ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '🟤', '⚫', '⚪', '🔶', '🔷', '🔸', '🔹', '🔺', '🔻', '💠'],

            // 表情主题
            faces: ['😀', '😊', '😂', '🥰', '😍', '🤔', '😎', '🤗', '😜', '🤪', '😇', '🥳', '🤖', '👻', '🎭', '😺'],

            // 运动主题
            sports: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏓', '🏸', '🥊', '🎱', '🏆', '🥇', '🎯', '🏹', '🎪', '🎨'],

            // 食物主题
            food: ['🍕', '🍔', '🌭', '🥪', '🌮', '🍟', '🥨', '🧀', '🥓', '🍖', '🍗', '🥞', '🧇', '🍰', '🎂', '🍪'],

            // 数字主题
            numbers: ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟', '🅰️', '🅱️', '🆎', '🅾️', '💯', '🔢']
        };

        // 默认使用水果主题
        this.currentTheme = 'fruits';
        this.symbols = this.iconThemes[this.currentTheme];

        // 网格尺寸选项
        this.gridSizes = {
            'small': { rows: 4, cols: 6, name: '小型 (4×6)' },
            'medium': { rows: 5, cols: 6, name: '中型 (5×6)' },
            'large': { rows: 6, cols: 8, name: '大型 (6×8)' },
            'xlarge': { rows: 8, cols: 10, name: '超大 (8×10)' },
            'auto': { rows: 0, cols: 0, name: '自适应' },
            'custom': { rows: 4, cols: 6, name: '自定义' }
        };
        this.currentGridSize = 'auto';
        this.customRows = 4;
        this.customCols = 6;

        // 难度设置（基础时间倍数、道具数量和排列复杂度）
        this.difficultyLevels = {
            'easy': {
                timeMultiplier: 1.2,
                hints: 5,
                shuffles: 5,
                name: '简单',
                arrangementComplexity: 'simple' // 简单排列
            },
            'medium': {
                timeMultiplier: 0.8,
                hints: 3,
                shuffles: 3,
                name: '中等',
                arrangementComplexity: 'moderate' // 中等复杂排列
            },
            'hard': {
                timeMultiplier: 0.6,
                hints: 2,
                shuffles: 2,
                name: '困难',
                arrangementComplexity: 'complex' // 复杂排列
            },
            'expert': {
                timeMultiplier: 0.4,
                hints: 1,
                shuffles: 1,
                name: '专家',
                arrangementComplexity: 'nightmare' // 噩梦级排列
            }
        };

        // 排列复杂度配置
        this.arrangementComplexities = {
            'simple': {
                name: '简单排列',
                minPathLength: 1,         // 最小路径长度
                maxPathLength: 2,         // 最大路径长度
                blockingProbability: 0.1, // 阻挡概率
                clusteringFactor: 0.8,    // 聚集因子（越高越聚集）
                symmetryPreference: 0.7   // 对称偏好
            },
            'moderate': {
                name: '中等排列',
                minPathLength: 1,
                maxPathLength: 3,
                blockingProbability: 0.3,
                clusteringFactor: 0.5,
                symmetryPreference: 0.4
            },
            'complex': {
                name: '复杂排列',
                minPathLength: 2,
                maxPathLength: 4,
                blockingProbability: 0.5,
                clusteringFactor: 0.3,
                symmetryPreference: 0.2
            },
            'nightmare': {
                name: '噩梦排列',
                minPathLength: 3,
                maxPathLength: 4,
                blockingProbability: 0.7,
                clusteringFactor: 0.1,
                symmetryPreference: 0.1
            }
        };
        this.currentDifficulty = 'medium';
        this.currentArrangement = 'moderate'; // 独立的排列难度设置

        // 初始化模式选择界面
        this.initializeModeSelection();

        // 初始化背景动画
        this.initBackgroundAnimations();

        // 初始化音效系统
        this.initAudioSystem();
    }

    // 获取当前模式的游戏状态
    getCurrentModeState() {
        if (this.gameMode === 'adventure') {
            return this.adventureModeState;
        } else if (this.gameMode === 'custom') {
            return this.customModeState;
        }
        // 向后兼容：如果没有设置模式，返回通用状态
        return {
            gameStarted: this.gameStarted,
            gamePaused: this.gamePaused,
            levelCompleted: this.levelCompleted,
            timer: this.timer
        };
    }

    // 设置当前模式的游戏状态
    setCurrentModeState(stateUpdates) {
        const currentState = this.getCurrentModeState();

        if (this.gameMode === 'adventure') {
            Object.assign(this.adventureModeState, stateUpdates);
        } else if (this.gameMode === 'custom') {
            Object.assign(this.customModeState, stateUpdates);
        }

        // 同步到通用状态（向后兼容）
        if (stateUpdates.gameStarted !== undefined) {
            this.gameStarted = stateUpdates.gameStarted;
        }
        if (stateUpdates.gamePaused !== undefined) {
            this.gamePaused = stateUpdates.gamePaused;
        }
        if (stateUpdates.levelCompleted !== undefined) {
            this.levelCompleted = stateUpdates.levelCompleted;
        }
        if (stateUpdates.timer !== undefined) {
            this.timer = stateUpdates.timer;
        }
    }

    // 重置当前模式的游戏状态
    resetCurrentModeState() {
        const resetState = {
            gameStarted: false,
            gamePaused: false,
            levelCompleted: false,
            timer: null
        };

        this.setCurrentModeState(resetState);

        // 清理计时器
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    initializeModeSelection() {
        this.modeSelectionScreen = document.getElementById('modeSelectionScreen');
        this.gameContainer = document.getElementById('gameContainer');
        this.adventureModeBtn = document.getElementById('adventureModeBtn');
        this.customModeBtn = document.getElementById('customModeBtn');
        this.backBtn = null; // Will be initialized later
        this.modeIndicator = null; // Will be initialized later

        // 绑定模式选择事件
        this.adventureModeBtn.addEventListener('click', () => {
            this.playButtonClickSound();
            this.selectMode('adventure');
        });

        // 更新闯关模式按钮显示进度
        this.updateAdventureModeDisplay();

        this.customModeBtn.addEventListener('click', () => {
            this.playButtonClickSound();
            this.selectMode('custom');
        });

        // 显示模式选择界面
        this.showModeSelection();
    }

    selectMode(mode) {
        console.log('=== 选择游戏模式 ===');
        console.log(`选择模式: ${mode}`);
        const currentState = this.getCurrentModeState();
        console.log('选择前状态:', {
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            gameMode: this.gameMode,
            timer: currentState.timer ? 'active' : 'inactive'
        });

        // 无论当前状态如何，都强制重置游戏状态
        console.log('强制重置游戏状态...');
        this.terminateCurrentGame();

        // 额外确保完全重置
        this.resetCurrentModeState();
        this.selectedTiles = [];
        this.score = 0;
        this.time = 0;

        // 清理所有遮罩层
        this.forceHidePauseOverlay();
        if (this.gameOverlay) {
            this.gameOverlay.classList.remove('show');
        }

        // 重置按钮状态
        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
        }

        console.log('状态重置完成，设置新模式...');
        this.gameMode = mode;
        this.showingModeSelection = false;

        // 隐藏模式选择界面
        this.modeSelectionScreen.style.display = 'none';
        this.gameContainer.style.display = 'flex';

        console.log(`模式切换完成: ${mode}，开始初始化游戏界面`);

        // 初始化游戏界面
        this.initializeGameInterface();

        console.log('游戏界面初始化完成，模式选择流程结束');
    }

    terminateCurrentGame() {
        console.log('=== 开始终止当前游戏 ===');
        const currentState = this.getCurrentModeState();
        console.log('终止前状态:', {
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            gameMode: this.gameMode,
            timer: currentState.timer ? 'active' : 'inactive',
            selectedTiles: this.selectedTiles.length
        });

        // 清理当前模式的游戏状态
        this.resetCurrentModeState();
        console.log('当前模式游戏状态已重置');

        // 重置当前游戏分数（不影响闯关记录）
        this.score = 0;
        this.time = 0;

        // 隐藏游戏结束遮罩
        if (this.gameOverlay) {
            this.gameOverlay.classList.remove('show');
            console.log('游戏结束遮罩已隐藏');
        }

        // 彻底清理暂停遮罩
        this.forceHidePauseOverlay();

        // 清除选中状态（静默清除，不播放错误音效）
        if (this.selectedTiles && this.selectedTiles.length > 0) {
            this.selectedTiles.forEach(({tile}) => {
                if (tile) {
                    tile.classList.remove('selected');
                }
            });
            console.log(`清除了${this.selectedTiles.length}个选中格子`);
        }
        this.selectedTiles = [];

        // 重置开始按钮状态
        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
            console.log('开始按钮已重置为"开始游戏"');
        }

        console.log('当前游戏已完全终止，所有状态已清理');
    }

    forceHidePauseOverlay() {
        console.log('=== 强制清理暂停遮罩 ===');

        // 强制重置暂停状态为 false
        this.gamePaused = false;
        console.log('首先强制重置暂停状态为 false');

        // 强制隐藏暂停遮罩，处理可能的DOM残留问题
        const pauseOverlay = document.getElementById('pauseOverlay');
        if (pauseOverlay) {
            console.log('发现暂停遮罩，开始清理');
            pauseOverlay.style.display = 'none';

            // 如果仍然存在，尝试移除
            try {
                pauseOverlay.remove();
                console.log('暂停遮罩已完全移除');
            } catch (e) {
                console.warn('移除暂停遮罩时出错:', e);
            }
        } else {
            console.log('未发现pauseOverlay元素');
        }

        // 确保没有其他可能的暂停相关元素
        const allPauseOverlays = document.querySelectorAll('[id*="pause"], [class*="pause"]');
        if (allPauseOverlays.length > 0) {
            console.log(`发现${allPauseOverlays.length}个暂停相关元素，开始清理`);
            allPauseOverlays.forEach((overlay, index) => {
                if (overlay.style.position === 'fixed') {
                    overlay.style.display = 'none';
                    console.log(`清理了暂停相关元素 ${index + 1}`);
                }
            });
        } else {
            console.log('未发现其他暂停相关元素');
        }

        console.log('暂停遮罩强制清理完成');
    }

    initializeGameInterface() {
        this.initializeElements();

        // 根据游戏模式应用设置
        if (this.gameMode === 'adventure') {
            this.setupAdventureMode();
        } else {
            this.setupCustomMode();
        }

        // 初始化自适应格子布局
        if (this.currentGridSize === 'auto') {
            this.calculateAutoGridSize();
            console.log('初始化时计算自适应布局:', this.gridSizes.auto);
        }

        // 初始化游戏时间
        this.time = this.calculateGameTime();
        console.log('初始化游戏时间:', this.time);

        this.initializeBoard();

        // 监听窗口大小变化
        this.setupResizeListener();

        // 更新所有UI显示到初始状态
        this.updateAllUIToInitialState();
    }

    updateAllUIToInitialState() {
        console.log('=== 更新UI到初始状态 ===');

        // 更新模式指示器
        this.updateModeIndicator();

        // 更新分数显示
        this.updateScore();

        // 更新时间显示
        this.updateTime();

        // 更新关卡显示
        this.updateLevel();

        // 确保开始按钮显示正确文本
        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
            console.log('开始按钮已重置为"开始游戏"');
        }

        // 强制确保游戏状态为初始状态
        this.resetCurrentModeState();

        const currentState = this.getCurrentModeState();
        console.log('UI已更新到初始状态', {
            gameMode: this.gameMode,
            adventureLevel: this.currentAdventureLevel,
            score: this.score,
            time: this.time,
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            startPauseBtn: this.getCurrentModeStartPauseBtn() ? this.getCurrentModeStartPauseBtn().textContent : 'null'
        });
    }

    setupAdventureMode() {
        // 使用动态关卡生成系统
        const level = this.getCurrentLevelConfig();

        // 设置格子尺寸
        this.currentGridSize = 'custom';
        this.customRows = level.rows;
        this.customCols = level.cols;

        // 设置主题
        this.currentTheme = level.theme;
        this.symbols = this.iconThemes[level.theme];

        // 设置难度
        this.currentDifficulty = level.difficulty;
        this.currentArrangement = level.arrangement;

        console.log(`加载关卡 ${this.currentAdventureLevel}: ${level.name}`);

        // 更新关卡显示
        this.updateLevel();

        // 隐藏自定义设置控件
        this.hideCustomControls();

        // 显示闯关模式控制按钮
        this.showModeControls();
    }

    setupCustomMode() {
        // 显示自定义设置控件
        this.showCustomControls();

        // 重置为默认设置
        this.currentGridSize = 'auto';
        this.currentTheme = 'fruits';
        this.symbols = this.iconThemes[this.currentTheme];
        this.currentDifficulty = 'medium';
        this.currentArrangement = 'moderate';

        // 更新选择器显示为默认值
        this.updateCustomModeSelectors();

        // 显示自定义模式控制按钮
        this.showModeControls();

        console.log('自定义模式已加载，可自由调整游戏设置');
    }

    updateCustomModeSelectors() {
        // 更新主题选择器
        const themeSelect = document.getElementById('themeSelect');
        if (themeSelect) {
            const themeCurrent = themeSelect.querySelector('.select-current');
            if (themeCurrent) {
                themeCurrent.textContent = '🍎 水果';
            }
        }

        // 更新格子布局选择器
        const gridSelect = document.getElementById('gridSizeSelect');
        if (gridSelect) {
            const gridCurrent = gridSelect.querySelector('.select-current');
            if (gridCurrent) {
                gridCurrent.textContent = '🔄 自适应';
            }
        }

        // 更新游戏难度选择器
        const difficultySelect = document.getElementById('difficultySelect');
        if (difficultySelect) {
            const difficultyCurrent = difficultySelect.querySelector('.select-current');
            if (difficultyCurrent) {
                difficultyCurrent.textContent = '🟡 中等';
            }
        }

        // 更新排列难度选择器
        const arrangementSelect = document.getElementById('arrangementSelect');
        if (arrangementSelect) {
            const arrangementCurrent = arrangementSelect.querySelector('.select-current');
            if (arrangementCurrent) {
                arrangementCurrent.textContent = '🔀 中等排列';
            }
        }
    }

    hideCustomControls() {
        const gameSelectors = document.querySelector('.game-selectors');
        if (gameSelectors) {
            gameSelectors.style.display = 'none';
        }
        // 确保游戏控制按钮始终显示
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
        // 确保游戏控制按钮始终显示
        const gameControls = document.querySelector('.game-controls-header');
        if (gameControls) {
            gameControls.style.display = 'flex';
        }
    }

    // 动态生成关卡配置
    generateLevelConfig(levelNumber) {
        // 检查缓存，确保同一关卡配置一致
        if (this.levelConfigCache[levelNumber]) {
            return this.levelConfigCache[levelNumber];
        }

        const config = this.levelGeneration.baseConfig;

        // 根据关卡数计算难度进度 (0-1)
        const progress = Math.min((levelNumber - 1) / 50, 1); // 50关后达到最高难度

        // 计算格子尺寸（渐进式增加）
        let rows, cols;

        if (levelNumber <= 5) {
            // 前5关：简单小尺寸
            rows = Math.min(4 + Math.floor(levelNumber / 2), 6);
            cols = Math.min(4 + Math.floor(levelNumber / 1.5), 8);
        } else if (levelNumber <= 15) {
            // 6-15关：中等尺寸
            rows = Math.min(5 + Math.floor((levelNumber - 5) / 3), 8);
            cols = Math.min(6 + Math.floor((levelNumber - 5) / 2), 10);
        } else {
            // 15关后：大尺寸，有一定随机性
            const baseRows = Math.min(7 + Math.floor((levelNumber - 15) / 5), config.maxRows);
            const baseCols = Math.min(8 + Math.floor((levelNumber - 15) / 4), config.maxCols);

            // 添加随机变化 (±1-2)
            rows = Math.max(config.minRows, Math.min(config.maxRows,
                baseRows + Math.floor(Math.random() * 3) - 1));
            cols = Math.max(config.minCols, Math.min(config.maxCols,
                baseCols + Math.floor(Math.random() * 3) - 1));
        }

        // 确保格子数为偶数
        if ((rows * cols) % 2 !== 0) {
            if (cols < config.maxCols) {
                cols++;
            } else if (rows < config.maxRows) {
                rows++;
            } else {
                cols--;
            }
        }

        // 选择主题（循环或随机）
        let theme;
        if (levelNumber <= 14) {
            // 前14关按顺序循环主题，每个主题2关
            const themeIndex = Math.floor((levelNumber - 1) / 2) % config.themes.length;
            theme = config.themes[themeIndex];
        } else {
            // 15关后基于关卡编号的伪随机主题（确保一致性）
            const themeIndex = ((levelNumber * 7) + (levelNumber * 3)) % config.themes.length;
            theme = config.themes[themeIndex];
        }

        // 计算难度等级
        let difficulty;
        if (levelNumber <= 3) {
            difficulty = 'easy';
        } else if (levelNumber <= 8) {
            difficulty = 'medium';
        } else if (levelNumber <= 20) {
            difficulty = 'hard';
        } else {
            difficulty = 'expert';
        }

        // 计算排列复杂度
        let arrangement;
        if (levelNumber <= 2) {
            arrangement = 'simple';
        } else if (levelNumber <= 6) {
            arrangement = 'moderate';
        } else if (levelNumber <= 15) {
            arrangement = 'complex';
        } else {
            arrangement = 'nightmare';
        }

        // 生成关卡名称（基于关卡编号确定性选择，避免随机变化）
        const themeNames = this.levelGeneration.levelNames[theme];
        const nameIndex = (levelNumber - 1) % themeNames.length; // 根据关卡编号循环选择
        const baseName = themeNames[nameIndex];
        const name = levelNumber <= 20 ? baseName : `${baseName} ${levelNumber - 20 + 1}`;

        const levelConfig = {
            rows,
            cols,
            theme,
            difficulty,
            arrangement,
            name,
            levelNumber
        };

        // 缓存配置
        this.levelConfigCache[levelNumber] = levelConfig;
        return levelConfig;
    }

    getCurrentLevelConfig() {
        return this.generateLevelConfig(this.currentAdventureLevel);
    }

    showModeSelection() {
        this.showingModeSelection = true;
        this.modeSelectionScreen.style.display = 'flex';
        this.gameContainer.style.display = 'none';

        // 每次显示模式选择界面时更新进度显示
        this.updateAdventureModeDisplay();
    }

    updateModeIndicator() {
        if (this.modeIndicator) {
            if (this.gameMode === 'adventure') {
                const level = this.getCurrentLevelConfig();
                this.modeIndicator.textContent = `第${this.currentAdventureLevel}关: ${level.name}`;
            } else {
                this.modeIndicator.textContent = '自定义模式';
            }
        }
    }

    returnToModeSelection() {
        console.log('=== 返回模式选择界面 ===');
        const currentState = this.getCurrentModeState();
        console.log('返回前状态:', {
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            gameMode: this.gameMode,
            timer: currentState.timer ? 'active' : 'inactive'
        });

        // 终止当前游戏
        this.terminateCurrentGame();

        // 额外确保状态完全重置 - 强制重置所有游戏状态
        this.resetCurrentModeState();
        this.selectedTiles = [];
        this.score = 0;
        this.time = 0;

        // 停止任何可能残留的计时器
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
            console.log('清理了残留计时器');
        }

        // 强制清理所有可能的遮罩层
        this.forceHidePauseOverlay();
        if (this.gameOverlay) {
            this.gameOverlay.classList.remove('show');
            console.log('清理了游戏结束遮罩');
        }

        // 重置按钮状态
        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
            console.log('重置了开始按钮文本');
        }

        // 清除选中状态（不播放错误音效）
        if (this.selectedTiles && this.selectedTiles.length > 0) {
            this.selectedTiles.forEach(({tile}) => {
                if (tile) {
                    tile.classList.remove('selected');
                }
            });
            this.selectedTiles = [];
            console.log('清理了选中格子状态');
        }

        // 重置模式状态（但保持闯关进度）
        this.gameMode = null;

        // 恢复闯关进度：设置为可进入的最高关卡
        this.currentAdventureLevel = Math.max(1, this.adventureProgress.maxCompletedLevel + 1);

        const finalState = this.getCurrentModeState();
        console.log('返回后状态:', {
            gameStarted: finalState.gameStarted,
            gamePaused: finalState.gamePaused,
            gameMode: this.gameMode,
            currentAdventureLevel: this.currentAdventureLevel,
            timer: finalState.timer ? 'active' : 'inactive',
            startPauseBtn: this.getCurrentModeStartPauseBtn() ? this.getCurrentModeStartPauseBtn().textContent : 'null'
        });

        // 显示模式选择界面
        this.showModeSelection();
        console.log('已显示模式选择界面，状态重置完成');
    }

    updateAdventureModeDisplay() {
        // 更新闯关模式卡片显示进度信息
        const adventureModeCard = document.getElementById('adventureModeCard');
        if (adventureModeCard) {
            const progress = this.getProgressSummary();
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
                btnElement.textContent = progress.maxLevel > 0 ? `继续闯关 (第${this.currentAdventureLevel}关)` : '开始闯关';
            }
        }
    }

    initializeElements() {
        this.gameBoard = document.getElementById('gameBoard');
        this.scoreElement = document.getElementById('score');
        this.timeElement = document.getElementById('time');
        this.levelElement = document.getElementById('level');
        // 游戏控制按钮将在addThemeSelector中动态创建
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
                this.playButtonClickSound();
                this.returnToModeSelection();
            });
        }

        // 添加格子数显示元素
        this.addGridSizeDisplay();

        // 添加主题切换按钮
        this.addThemeSelector();
    }

    addGridSizeDisplay() {
        const gameInfo = document.querySelector('.game-info');

        // 检查是否已存在，避免重复创建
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

        // 检查是否已存在剩余格子显示，避免重复创建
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

        // 检查是否已存在选择器容器，避免重复创建
        let selectorContainer = document.querySelector('.game-selectors');
        if (!selectorContainer) {
            selectorContainer = document.createElement('div');
            selectorContainer.className = 'game-selectors';
        selectorContainer.innerHTML = `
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
                    <input type="number" id="customRows" min="3" max="12" value="4" class="custom-input" title="设置游戏板行数 (3-12)">
                </div>
                <div class="custom-input-group">
                    <label for="customCols">列数:</label>
                    <input type="number" id="customCols" min="4" max="12" value="6" class="custom-input" title="设置游戏板列数 (4-12)">
                </div>
                <div class="custom-hint" style="font-size: 0.6rem; color: #718096; text-align: center; margin-top: 2px;">
                    总格子数会自动调整为偶数
                </div>
            </div>
        `;

            gameHeader.appendChild(selectorContainer);
        }

        // 检查是否已存在游戏控制按钮区域，避免重复创建
        let gameControlsContainer = document.querySelector('.game-controls-header');
        if (!gameControlsContainer) {
            gameControlsContainer = document.createElement('div');
            gameControlsContainer.className = 'game-controls-header';

            // 创建自定义模式按钮组
            const customModeControls = document.createElement('div');
            customModeControls.className = 'mode-controls custom-mode-controls';
            customModeControls.innerHTML = `
                <div class="control-group">
                    <button id="customStartPauseBtn" class="btn btn-primary">开始游戏</button>
                    <button id="customRestartBtn" class="btn btn-secondary">重新开始</button>
                </div>
                <div class="control-group">
                    <button id="customHintBtn" class="btn btn-hint">提示</button>
                    <button id="customShuffleBtn" class="btn btn-shuffle">重排</button>
                </div>
            `;

            // 创建闯关模式按钮组
            const adventureModeControls = document.createElement('div');
            adventureModeControls.className = 'mode-controls adventure-mode-controls';
            adventureModeControls.innerHTML = `
                <div class="control-group">
                    <button id="adventureStartPauseBtn" class="btn btn-primary">开始游戏</button>
                    <button id="adventureRestartBtn" class="btn btn-secondary">重新开始</button>
                </div>
                <div class="control-group">
                    <button id="adventureHintBtn" class="btn btn-hint">提示</button>
                    <button id="adventureShuffleBtn" class="btn btn-shuffle">重排</button>
                    <button id="adventureNextBtn" class="btn btn-warning" style="display: none;">下一关</button>
                </div>
            `;

            gameControlsContainer.appendChild(customModeControls);
            gameControlsContainer.appendChild(adventureModeControls);
            gameHeader.appendChild(gameControlsContainer);
        }

        // 初始化自定义选择器
        this.initCustomSelect('themeSelect', this.currentTheme, (value) => {
            this.changeTheme(value);
        });

        this.initCustomSelect('gridSizeSelect', this.currentGridSize, (value) => {
            this.changeGridSize(value);
        });

        this.initCustomSelect('difficultySelect', this.currentDifficulty, (value) => {
            this.changeDifficulty(value);
        });

        this.initCustomSelect('arrangementSelect', this.currentArrangement, (value) => {
            this.changeArrangementDifficulty(value);
        });

        // 自定义尺寸控件
        const customSizeControls = document.getElementById('customSizeControls');
        const customRowsInput = document.getElementById('customRows');
        const customColsInput = document.getElementById('customCols');

        customRowsInput.value = this.customRows;
        customColsInput.value = this.customCols;

        customRowsInput.addEventListener('change', (e) => {
            let rows = parseInt(e.target.value);
            // 验证输入值
            if (isNaN(rows) || rows < 3) rows = 3;
            if (rows > 12) rows = 12;

            this.customRows = rows;
            e.target.value = rows; // 确保显示验证后的值

            if (this.currentGridSize === 'custom') {
                this.validateAndUpdateCustomGrid();
            }
        });

        customColsInput.addEventListener('change', (e) => {
            let cols = parseInt(e.target.value);
            // 验证输入值
            if (isNaN(cols) || cols < 4) cols = 4;
            if (cols > 12) cols = 12;

            this.customCols = cols;
            e.target.value = cols; // 确保显示验证后的值

            if (this.currentGridSize === 'custom') {
                this.validateAndUpdateCustomGrid();
            }
        });

        // 绑定游戏控制按钮事件（在DOM元素创建后）
        this.bindEvents();
    }

    // 显示当前模式的控制按钮
    showModeControls() {
        const customControls = document.querySelector('.custom-mode-controls');
        const adventureControls = document.querySelector('.adventure-mode-controls');

        if (!customControls || !adventureControls) {
            console.warn('模式控制按钮未找到');
            return;
        }

        if (this.gameMode === 'custom') {
            customControls.classList.add('show');
            adventureControls.classList.remove('show');
            console.log('显示自定义模式控制按钮');
        } else if (this.gameMode === 'adventure') {
            customControls.classList.remove('show');
            adventureControls.classList.add('show');
            console.log('显示闯关模式控制按钮');
        } else {
            // 默认显示自定义模式
            customControls.classList.add('show');
            adventureControls.classList.remove('show');
        }
    }

    // 隐藏所有模式控制按钮
    hideModeControls() {
        const customControls = document.querySelector('.custom-mode-controls');
        const adventureControls = document.querySelector('.adventure-mode-controls');

        if (customControls) customControls.classList.remove('show');
        if (adventureControls) adventureControls.classList.remove('show');
    }

    // 获取当前模式的开始/暂停按钮
    getCurrentModeStartPauseBtn() {
        if (this.gameMode === 'adventure') {
            return this.adventureStartPauseBtn;
        } else if (this.gameMode === 'custom') {
            return this.customStartPauseBtn;
        }
        return null;
    }

    // 获取当前模式的重新开始按钮
    getCurrentModeRestartBtn() {
        if (this.gameMode === 'adventure') {
            return this.adventureRestartBtn;
        } else if (this.gameMode === 'custom') {
            return this.customRestartBtn;
        }
        return null;
    }

    initCustomSelect(selectId, currentValue, onChangeCallback) {
        const selectElement = document.getElementById(selectId);
        const selectHeader = selectElement.querySelector('.select-header');
        const selectOptions = selectElement.querySelector('.select-options');
        const selectCurrent = selectElement.querySelector('.select-current');
        const selectArrow = selectElement.querySelector('.select-arrow');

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

    changeTheme(themeName) {
        if (this.iconThemes[themeName]) {
            this.currentTheme = themeName;
            this.symbols = this.iconThemes[themeName];

            // 如果游戏还没开始，重新生成棋盘
            if (!this.gameStarted) {
                this.initializeBoard();
            }
        }
    }

    changeGridSize(sizeName) {
        if (this.gridSizes[sizeName]) {
            this.currentGridSize = sizeName;

            // 显示或隐藏自定义尺寸控件
            const customSizeControls = document.getElementById('customSizeControls');
            if (sizeName === 'custom') {
                customSizeControls.style.display = 'flex';
                this.updateCustomGridSize();
            } else {
                customSizeControls.style.display = 'none';
                if (sizeName === 'auto') {
                    this.calculateAutoGridSize();
                }
            }

            // 如果游戏还没开始，重新生成棋盘并更新时间
            if (!this.gameStarted) {
                this.time = this.calculateGameTime();
                this.updateTime();
                this.initializeBoard();
            }
        }
    }

    changeDifficulty(difficultyName) {
        if (this.difficultyLevels[difficultyName]) {
            this.currentDifficulty = difficultyName;
            const difficultyConfig = this.difficultyLevels[difficultyName];

            // 只在游戏未开始时更新设置
            if (!this.gameStarted) {
                this.time = this.calculateGameTime();
                this.hintCount = difficultyConfig.hints;
                this.shuffleCount = difficultyConfig.shuffles;
                this.updateTime();
            }
        }
    }

    changeArrangementDifficulty(arrangementName) {
        if (this.arrangementComplexities[arrangementName]) {
            this.currentArrangement = arrangementName;
            console.log(`排列难度切换为: ${this.arrangementComplexities[arrangementName].name}`);

            // 只在游戏未开始时重新生成棋盘
            if (!this.gameStarted) {
                this.initializeBoard();
            }
        }
    }

    calculateGameTime() {
        // 获取当前格子数量
        const gridSize = this.gridSizes[this.currentGridSize];
        let rows = gridSize.rows;
        let cols = gridSize.cols;

        // 处理自适应和自定义模式
        if (this.currentGridSize === 'auto') {
            // 自适应模式总是重新计算
            this.calculateAutoGridSize();
            rows = this.gridSizes.auto.rows;
            cols = this.gridSizes.auto.cols;
        } else if (this.currentGridSize === 'custom') {
            rows = this.customRows;
            cols = this.customCols;
        }

        const totalTiles = rows * cols;
        const difficulty = this.difficultyLevels[this.currentDifficulty];

        // 基础时间计算：每对格子分配基础时间
        // 基础公式：(总格子数 / 2) * 每对基础时间 * 难度系数
        const basePairTime = 5.6; // 每对格子的基础时间（秒），从8秒缩短30%
        const baseTime = (totalTiles / 2) * basePairTime;
        const adjustedTime = Math.round(baseTime * difficulty.timeMultiplier);

        console.log(`动态时间计算: ${rows}×${cols}=${totalTiles}格子, 难度${this.currentDifficulty}, 时间${adjustedTime}秒`);

        return Math.max(60, adjustedTime); // 最少60秒
    }

    calculateAutoGridSize() {
        // 根据屏幕尺寸自动计算最优格子数量 - 完全重写，确保绝不超出宽度
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const isMobile = this.isMobileDevice();

        console.log('重新计算自适应格子大小:', { screenWidth, screenHeight, isMobile });

        // 优化策略，更好地利用屏幕高度
        const headerElement = document.querySelector('.game-header');
        const actualHeaderHeight = headerElement ? headerElement.offsetHeight + 10 : 80;

        // 增加宽度和高度使用率
        const maxWidthRatio = isMobile ? 0.98 : 0.98; // 稍微增加宽度使用率
        const maxHeightRatio = isMobile ? 0.85 : 0.9; // 保持高度使用率

        const maxAllowedWidth = Math.floor(screenWidth * maxWidthRatio);
        const maxAllowedHeight = Math.floor((screenHeight - actualHeaderHeight) * maxHeightRatio);

        const gap = isMobile ? 1 : 2; // 保持间距
        const minTileSize = isMobile ? 20 : 25; // 提高最小格子尺寸，确保可读性

        console.log('极端保守空间计算:', {
            screenWidth, screenHeight,
            maxAllowedWidth, maxAllowedHeight,
            maxWidthRatio, maxHeightRatio,
            actualHeaderHeight, gap, minTileSize
        });

        let bestRows = 3, bestCols = 4;
        let maxTileCount = 0;

        // 从最小组合开始测试，进一步扩大行数范围以充分利用高度
        for (let testCols = 4; testCols <= 10; testCols++) { // 保持列数范围
            for (let testRows = 3; testRows <= 20; testRows++) { // 进一步增加行数上限，更好利用高度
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

                    console.log(`✓ 安全组合 ${testRows}×${testCols}: 格子=${tileSize.toFixed(1)}px, 占用宽度=${actualWidth.toFixed(1)}/${maxAllowedWidth}, 占用高度=${actualHeight.toFixed(1)}/${maxAllowedHeight}, 总数=${tileCount}`);

                    // 优先选择格子数量最多的组合
                    if (tileCount > maxTileCount) {
                        bestRows = testRows;
                        bestCols = testCols;
                        maxTileCount = tileCount;
                    }
                } else {
                    console.log(`✗ 不安全 ${testRows}×${testCols}: 格子=${tileSize.toFixed(1)}px, 占用宽度=${actualWidth.toFixed(1)}>${maxAllowedWidth}, 占用高度=${actualHeight.toFixed(1)}>${maxAllowedHeight}`);
                }
            }
        }

        // 最终验证：确保选择的组合绝对安全
        const finalGapWidth = (bestCols - 1) * gap;
        const finalGapHeight = (bestRows - 1) * gap;
        const finalTileSize = Math.min(
            (maxAllowedWidth - finalGapWidth) / bestCols,
            (maxAllowedHeight - finalGapHeight) / bestRows
        );

        const finalWidth = bestCols * finalTileSize + finalGapWidth;
        const finalHeight = bestRows * finalTileSize + finalGapHeight;

        // 计算实际使用的屏幕比例
        const widthUsage = (finalWidth / screenWidth * 100).toFixed(1);
        const heightUsage = (finalHeight / (screenHeight - actualHeaderHeight) * 100).toFixed(1);

        console.log('最终超安全布局:', {
            bestRows, bestCols,
            finalTileSize: finalTileSize.toFixed(1),
            finalWidth: finalWidth.toFixed(1),
            finalHeight: finalHeight.toFixed(1),
            maxAllowedWidth, maxAllowedHeight,
            screenWidth, availableHeight: screenHeight - actualHeaderHeight,
            widthUsage: widthUsage + '%',
            heightUsage: heightUsage + '%',
            absolutelySafe: finalWidth <= maxAllowedWidth && finalHeight <= maxAllowedHeight
        });

        this.gridSizes.auto.rows = bestRows;
        this.gridSizes.auto.cols = bestCols;

        console.log(`超安全自适应布局: ${bestRows}×${bestCols} (${widthUsage}%宽度, ${heightUsage}%高度)`);
    }

    updateCustomGridSize() {
        this.gridSizes.custom.rows = this.customRows;
        this.gridSizes.custom.cols = this.customCols;

        if (!this.gameStarted) {
            this.time = this.calculateGameTime();
            this.updateTime();
            this.initializeBoard();
        }
    }

    validateAndUpdateCustomGrid() {
        // 确保格子总数为偶数（连连看需要配对）
        const totalTiles = this.customRows * this.customCols;
        if (totalTiles % 2 !== 0) {
            // 如果是奇数，自动调整列数
            if (this.customCols < 12) {
                this.customCols++;
                document.getElementById('customCols').value = this.customCols;
            } else if (this.customRows < 12) {
                this.customRows++;
                document.getElementById('customRows').value = this.customRows;
            } else {
                this.customCols--;
                document.getElementById('customCols').value = this.customCols;
            }

            // 显示提示信息
            this.showTemporaryMessage('已自动调整为偶数格子数', 2000);
        }

        this.updateCustomGridSize();
    }

    bindEvents() {
        // 绑定自定义模式按钮事件
        this.bindCustomModeEvents();

        // 绑定闯关模式按钮事件
        this.bindAdventureModeEvents();

        // 绑定通用事件
        this.playAgainBtn.addEventListener('click', () => {
            this.playButtonClickSound();
            this.hideOverlay();
        });

        console.log('所有模式的按钮事件绑定完成');
    }

    bindCustomModeEvents() {
        // 获取自定义模式按钮元素
        this.customStartPauseBtn = document.getElementById('customStartPauseBtn');
        this.customRestartBtn = document.getElementById('customRestartBtn');
        this.customHintBtn = document.getElementById('customHintBtn');
        this.customShuffleBtn = document.getElementById('customShuffleBtn');

        console.log('绑定自定义模式按钮事件:', {
            customStartPauseBtn: this.customStartPauseBtn,
            customRestartBtn: this.customRestartBtn,
            customHintBtn: this.customHintBtn,
            customShuffleBtn: this.customShuffleBtn
        });

        if (this.customStartPauseBtn) {
            this.customStartPauseBtn.addEventListener('click', () => {
                this.playButtonClickSound();
                this.handleCustomStartPause();
            });
        }

        if (this.customRestartBtn) {
            this.customRestartBtn.addEventListener('click', () => {
                this.playButtonClickSound();
                this.handleCustomRestart();
            });
        }

        if (this.customHintBtn) {
            this.customHintBtn.addEventListener('click', () => {
                this.playButtonClickSound();
                this.handleCustomHint();
            });
        }

        if (this.customShuffleBtn) {
            this.customShuffleBtn.addEventListener('click', () => {
                this.playButtonClickSound();
                this.handleCustomShuffle();
            });
        }
    }

    bindAdventureModeEvents() {
        // 获取闯关模式按钮元素
        this.adventureStartPauseBtn = document.getElementById('adventureStartPauseBtn');
        this.adventureRestartBtn = document.getElementById('adventureRestartBtn');
        this.adventureHintBtn = document.getElementById('adventureHintBtn');
        this.adventureShuffleBtn = document.getElementById('adventureShuffleBtn');
        this.adventureNextBtn = document.getElementById('adventureNextBtn');

        console.log('绑定闯关模式按钮事件:', {
            adventureStartPauseBtn: this.adventureStartPauseBtn,
            adventureRestartBtn: this.adventureRestartBtn,
            adventureHintBtn: this.adventureHintBtn,
            adventureShuffleBtn: this.adventureShuffleBtn,
            adventureNextBtn: this.adventureNextBtn
        });

        if (this.adventureStartPauseBtn) {
            this.adventureStartPauseBtn.addEventListener('click', () => {
                this.playButtonClickSound();
                this.handleAdventureStartPause();
            });
        }

        if (this.adventureRestartBtn) {
            this.adventureRestartBtn.addEventListener('click', () => {
                this.playButtonClickSound();
                this.handleAdventureRestart();
            });
        }

        if (this.adventureHintBtn) {
            this.adventureHintBtn.addEventListener('click', () => {
                this.playButtonClickSound();
                this.handleAdventureHint();
            });
        }

        if (this.adventureShuffleBtn) {
            this.adventureShuffleBtn.addEventListener('click', () => {
                this.playButtonClickSound();
                this.handleAdventureShuffle();
            });
        }

        if (this.adventureNextBtn) {
            this.adventureNextBtn.addEventListener('click', () => {
                this.playButtonClickSound();
                this.handleAdventureNext();
            });
        }
    }

    // ===== 自定义模式事件处理方法 =====
    handleCustomStartPause() {
        console.log('=== 自定义模式：点击开始/暂停按钮 ===');
        const currentState = this.customModeState;

        console.log('自定义模式当前状态:', {
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            timer: currentState.timer ? 'active' : 'inactive'
        });

        if (!currentState.gameStarted) {
            console.log('自定义模式：开始游戏');
            this.startCustomGame();
        } else if (currentState.gameStarted) {
            console.log('自定义模式：切换暂停状态');
            this.toggleCustomPause();
        }
    }

    handleCustomRestart() {
        console.log('=== 自定义模式：重新开始游戏 ===');
        this.restartCustomGame();
    }

    handleCustomHint() {
        console.log('=== 自定义模式：显示提示 ===');
        this.showCustomHint();
    }

    handleCustomShuffle() {
        console.log('=== 自定义模式：重排棋盘 ===');
        this.shuffleCustomBoard();
    }

    // ===== 闯关模式事件处理方法 =====
    handleAdventureStartPause() {
        console.log('=== 闯关模式：点击开始/暂停按钮 ===');
        const currentState = this.adventureModeState;

        console.log('闯关模式当前状态:', {
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            currentLevel: this.currentAdventureLevel,
            timer: currentState.timer ? 'active' : 'inactive'
        });

        if (!currentState.gameStarted) {
            console.log('闯关模式：开始游戏');
            this.startAdventureGame();
        } else if (currentState.gameStarted) {
            console.log('闯关模式：切换暂停状态');
            this.toggleAdventurePause();
        }
    }

    handleAdventureRestart() {
        console.log('=== 闯关模式：重新开始当前关卡 ===');
        this.restartAdventureGame();
    }

    handleAdventureHint() {
        console.log('=== 闯关模式：显示提示 ===');
        this.showAdventureHint();
    }

    handleAdventureShuffle() {
        console.log('=== 闯关模式：重排棋盘 ===');
        this.shuffleAdventureBoard();
    }

    handleAdventureNext() {
        console.log('=== 闯关模式：下一关 ===');
        this.goToNextAdventureLevel();
    }

    // ===== 自定义模式核心方法 =====
    startCustomGame() {
        console.log('开始自定义模式游戏');

        // 强制清理暂停状态
        this.forceHidePauseOverlay();

        // 设置自定义模式状态
        this.customModeState.gameStarted = true;
        this.customModeState.gamePaused = false;

        // 同步到通用状态
        this.gameStarted = true;
        this.gamePaused = false;

        // 启动计时器
        this.startCustomTimer();

        // 更新按钮文本
        this.customStartPauseBtn.textContent = '暂停';

        console.log('自定义模式游戏已开始');
    }

    toggleCustomPause() {
        if (!this.customModeState.gameStarted) return;

        if (this.customModeState.gamePaused) {
            this.resumeCustomGame();
        } else {
            this.pauseCustomGame();
        }
    }

    pauseCustomGame() {
        console.log('暂停自定义模式游戏');

        this.customModeState.gamePaused = true;
        this.gamePaused = true;

        if (this.customModeState.timer) {
            clearInterval(this.customModeState.timer);
            this.customModeState.timer = null;
            this.timer = null;
        }

        this.customStartPauseBtn.textContent = '继续';
        this.showPauseOverlay();
        this.clearSelection();
    }

    resumeCustomGame() {
        console.log('恢复自定义模式游戏');

        this.customModeState.gamePaused = false;
        this.gamePaused = false;

        this.startCustomTimer();
        this.customStartPauseBtn.textContent = '暂停';
        this.hidePauseOverlay();
    }

    restartCustomGame() {
        console.log('重新开始自定义模式游戏');

        // 重置自定义模式状态
        if (this.customModeState.timer) {
            clearInterval(this.customModeState.timer);
        }

        this.customModeState = {
            gameStarted: false,
            gamePaused: false,
            levelCompleted: false,
            timer: null
        };

        // 同步到通用状态
        this.gameStarted = false;
        this.gamePaused = false;
        this.levelCompleted = false;
        this.timer = null;

        // 重置游戏数据
        this.score = 0;
        this.selectedTiles = [];

        const difficultyConfig = this.difficultyLevels[this.currentDifficulty];
        this.time = this.calculateGameTime();
        this.hintCount = difficultyConfig.hints;
        this.shuffleCount = difficultyConfig.shuffles;

        this.updateScore();
        this.updateTime();
        this.updateLevel();

        this.customStartPauseBtn.textContent = '开始游戏';
        this.initializeBoard();
        this.hidePauseOverlay();
        this.gameOverlay.classList.remove('show');
    }

    showCustomHint() {
        if (this.hintCount <= 0 || !this.customModeState.gameStarted || this.customModeState.gamePaused) return;

        const availablePairs = this.findAvailablePairs();
        if (availablePairs.length > 0) {
            const randomPair = availablePairs[Math.floor(Math.random() * availablePairs.length)];
            const [pos1, pos2] = randomPair;

            const tile1 = this.getTileElement(pos1.row, pos1.col);
            const tile2 = this.getTileElement(pos2.row, pos2.col);

            tile1.classList.add('hint');
            tile2.classList.add('hint');
            this.playHintSound();

            setTimeout(() => {
                tile1.classList.remove('hint');
                tile2.classList.remove('hint');
            }, 2000);

            this.hintCount--;
        }
    }

    shuffleCustomBoard() {
        if (this.shuffleCount <= 0 || !this.customModeState.gameStarted || this.customModeState.gamePaused) return;

        const tiles = [];
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] !== 0 && this.board[row][col] !== -1) {
                    tiles.push(this.board[row][col]);
                }
            }
        }

        this.shuffleArray(tiles);

        let index = 0;
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] !== 0 && this.board[row][col] !== -1) {
                    this.board[row][col] = tiles[index++];
                }
            }
        }

        this.renderBoard();
        this.clearSelection();
        this.shuffleCount--;
        this.playShuffleSound();
    }

    startCustomTimer() {
        const timer = setInterval(() => {
            this.time--;
            this.updateTime();

            if (this.time <= 0) {
                this.handleCustomGameOver();
            }

            if (this.time % 5 === 0) {
                this.checkForCustomDeadlock();
            }
        }, 1000);

        this.customModeState.timer = timer;
        this.timer = timer; // 同步到通用状态
    }

    handleCustomGameOver() {
        console.log('自定义模式游戏结束');

        this.customModeState.gameStarted = false;
        this.gameStarted = false;

        if (this.customModeState.timer) {
            clearInterval(this.customModeState.timer);
            this.customModeState.timer = null;
            this.timer = null;
        }

        this.showOverlay('游戏结束', '时间用完了！');
    }

    checkForCustomDeadlock() {
        if (!this.customModeState.gameStarted) return;

        const availablePairs = this.findAvailablePairs();
        if (availablePairs.length === 0 && !this.isGameComplete()) {
            console.warn('自定义模式检测到死局，自动重排');
            this.shuffleBoard();
            this.showTemporaryMessage('自动重排避免死局', 2000);
        }
    }

    // ===== 闯关模式核心方法 =====
    startAdventureGame() {
        console.log('开始闯关模式游戏');

        // 强制清理暂停状态
        this.forceHidePauseOverlay();

        // 设置闯关模式状态
        this.adventureModeState.gameStarted = true;
        this.adventureModeState.gamePaused = false;

        // 同步到通用状态
        this.gameStarted = true;
        this.gamePaused = false;

        // 启动计时器
        this.startAdventureTimer();

        // 更新按钮文本
        this.adventureStartPauseBtn.textContent = '暂停';

        // 记录关卡开始
        this.recordLevelStart(this.currentAdventureLevel);

        console.log('闯关模式游戏已开始，当前关卡:', this.currentAdventureLevel);
    }

    toggleAdventurePause() {
        if (!this.adventureModeState.gameStarted) return;

        if (this.adventureModeState.gamePaused) {
            this.resumeAdventureGame();
        } else {
            this.pauseAdventureGame();
        }
    }

    pauseAdventureGame() {
        console.log('暂停闯关模式游戏');

        this.adventureModeState.gamePaused = true;
        this.gamePaused = true;

        if (this.adventureModeState.timer) {
            clearInterval(this.adventureModeState.timer);
            this.adventureModeState.timer = null;
            this.timer = null;
        }

        this.adventureStartPauseBtn.textContent = '继续';
        this.showPauseOverlay();
        this.clearSelection();
    }

    resumeAdventureGame() {
        console.log('恢复闯关模式游戏');

        this.adventureModeState.gamePaused = false;
        this.gamePaused = false;

        this.startAdventureTimer();
        this.adventureStartPauseBtn.textContent = '暂停';
        this.hidePauseOverlay();
    }

    restartAdventureGame() {
        console.log('重新开始闯关模式当前关卡');

        // 重置闯关模式状态
        if (this.adventureModeState.timer) {
            clearInterval(this.adventureModeState.timer);
        }

        this.adventureModeState = {
            gameStarted: false,
            gamePaused: false,
            levelCompleted: false,
            timer: null
        };

        // 同步到通用状态
        this.gameStarted = false;
        this.gamePaused = false;
        this.levelCompleted = false;
        this.timer = null;

        // 重置当前关卡数据
        this.score = 0;
        this.selectedTiles = [];

        // 重新应用关卡设置
        this.setupAdventureMode();
        this.time = this.calculateGameTime();

        this.updateScore();
        this.updateTime();
        this.updateLevel();

        this.adventureStartPauseBtn.textContent = '开始游戏';
        this.initializeBoard();
        this.hidePauseOverlay();
        this.gameOverlay.classList.remove('show');
        this.hideAdventureNextButton();
    }

    showAdventureHint() {
        if (this.hintCount <= 0 || !this.adventureModeState.gameStarted || this.adventureModeState.gamePaused) return;

        const availablePairs = this.findAvailablePairs();
        if (availablePairs.length > 0) {
            const randomPair = availablePairs[Math.floor(Math.random() * availablePairs.length)];
            const [pos1, pos2] = randomPair;

            const tile1 = this.getTileElement(pos1.row, pos1.col);
            const tile2 = this.getTileElement(pos2.row, pos2.col);

            tile1.classList.add('hint');
            tile2.classList.add('hint');
            this.playHintSound();

            setTimeout(() => {
                tile1.classList.remove('hint');
                tile2.classList.remove('hint');
            }, 2000);

            this.hintCount--;
        }
    }

    shuffleAdventureBoard() {
        if (this.shuffleCount <= 0 || !this.adventureModeState.gameStarted || this.adventureModeState.gamePaused) return;

        const tiles = [];
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] !== 0 && this.board[row][col] !== -1) {
                    tiles.push(this.board[row][col]);
                }
            }
        }

        this.shuffleArray(tiles);

        let index = 0;
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] !== 0 && this.board[row][col] !== -1) {
                    this.board[row][col] = tiles[index++];
                }
            }
        }

        this.renderBoard();
        this.clearSelection();
        this.shuffleCount--;
        this.playShuffleSound();
    }

    goToNextAdventureLevel() {
        console.log('前往下一关');

        this.currentAdventureLevel++;
        this.hideAdventureNextButton();
        this.startNextAdventureLevel();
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

    startAdventureTimer() {
        const timer = setInterval(() => {
            this.time--;
            this.updateTime();

            if (this.time <= 0) {
                this.handleAdventureGameOver();
            }

            if (this.time % 5 === 0) {
                this.checkForAdventureDeadlock();
            }
        }, 1000);

        this.adventureModeState.timer = timer;
        this.timer = timer; // 同步到通用状态
    }

    handleAdventureGameOver() {
        console.log('闯关模式游戏结束');

        this.adventureModeState.gameStarted = false;
        this.gameStarted = false;

        if (this.adventureModeState.timer) {
            clearInterval(this.adventureModeState.timer);
            this.adventureModeState.timer = null;
            this.timer = null;
        }

        this.showOverlay('闯关失败', `第${this.currentAdventureLevel}关时间用完了！`);
    }

    handleAdventureLevelComplete() {
        console.log('闯关模式关卡完成');

        this.adventureModeState.gameStarted = false;
        this.adventureModeState.levelCompleted = true;

        // 同步到通用状态
        this.gameStarted = false;
        this.levelCompleted = true;

        if (this.adventureModeState.timer) {
            clearInterval(this.adventureModeState.timer);
            this.adventureModeState.timer = null;
            this.timer = null;
        }

        const timeBonus = this.time * 10;
        this.score += timeBonus;
        this.updateScore();
        this.playLevelCompleteSound();

        // 记录关卡完成
        this.recordLevelComplete(this.currentAdventureLevel, this.score, this.time);

        // 显示下一关按钮
        this.showAdventureNextButton();

        setTimeout(() => {
            this.handleAdventureComplete();
        }, 1000);
    }

    handleAdventureComplete() {
        const currentLevel = this.getCurrentLevelConfig();
        const isMilestone = this.currentAdventureLevel % 10 === 0;

        if (isMilestone) {
            this.showOverlay(
                `🎊 第${this.currentAdventureLevel}关完成！`,
                `恭喜达到第${this.currentAdventureLevel}关里程碑！\n奖励时间分数：${this.time * 10}\n\n继续挑战更高难度！`
            );
        } else {
            const nextLevel = this.generateLevelConfig(this.currentAdventureLevel + 1);
            this.showOverlay(
                `🎊 ${currentLevel.name} 完成！`,
                `奖励时间分数：${this.time * 10}\n\n下一关：${nextLevel.name}\n点击下一关按钮继续`
            );
        }
    }

    checkForAdventureDeadlock() {
        if (!this.adventureModeState.gameStarted) return;

        const availablePairs = this.findAvailablePairs();
        if (availablePairs.length === 0 && !this.isGameComplete()) {
            console.warn('闯关模式检测到死局，自动重排');
            this.shuffleBoard();
            this.showTemporaryMessage('自动重排避免死局', 2000);
        }
    }

    initializeBoard() {
        console.log('初始化游戏板 - 当前格子模式:', this.currentGridSize);

        // 处理自适应模式
        if (this.currentGridSize === 'auto') {
            this.calculateAutoGridSize();
        }

        const gridSize = this.gridSizes[this.currentGridSize];
        let rows = gridSize.rows;
        let cols = gridSize.cols;

        console.log('从配置获取格子数量:', { rows, cols, gridSize });

        // 处理自定义模式
        if (this.currentGridSize === 'custom') {
            rows = this.customRows;
            cols = this.customCols;
        }

        // 确保偶数个格子（连连看需要配对）
        const totalTiles = rows * cols;
        if (totalTiles % 2 !== 0) {
            cols++;
        }

        console.log('最终格子数量:', { rows, cols, totalTiles });

        this.rows = rows;
        this.cols = cols;
        this.board = Array(rows + 2).fill().map(() => Array(cols + 2).fill(0));

        this.gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        this.gameBoard.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

        // 计算并设置动态瓦片尺寸
        this.setDynamicTileSize();

        // 更新格子数显示
        this.updateGridSizeDisplay();

        this.generateTiles();
        this.renderBoard();
        // 更新剩余格子数
        this.updateRemainingCount();
    }

    isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               ('ontouchstart' in window) ||
               (navigator.maxTouchPoints > 0);
    }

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
                bestBoard = this.board.map(row => [...row]);
            }

        } while (attempts < maxAttempts);

        if (bestBoard) {
            console.warn(`使用最优游戏板，可连接对数: ${maxSolvablePairs}`);
            this.board = bestBoard;
        } else {
            console.warn('无法生成完全可解的游戏板，使用最后一次尝试');
        }
    }

    generateSolvableBoard() {
        // 清空游戏板
        for (let row = 0; row < this.board.length; row++) {
            for (let col = 0; col < this.board[0].length; col++) {
                this.board[row][col] = 0;
            }
        }

        const totalTiles = this.rows * this.cols;
        const uniqueSymbols = Math.floor(totalTiles / 2);
        const symbolsToUse = this.symbols.slice(0, Math.min(uniqueSymbols, this.symbols.length));

        // 使用独立的排列复杂度设置
        const complexityConfig = this.arrangementComplexities[this.currentArrangement];

        console.log(`使用${complexityConfig.name}进行格子排列`);

        // 使用新的高难度生成策略
        this.generateWithComplexArrangement(symbolsToUse, uniqueSymbols, complexityConfig);

        // 验证并修复空格问题
        this.validateAndFixBoard();
    }

    generateWithComplexArrangement(symbolsToUse, uniqueSymbols, complexityConfig) {
        const tiles = [];

        // 创建瓦片对
        for (let i = 0; i < uniqueSymbols; i++) {
            const symbol = symbolsToUse[i % symbolsToUse.length];
            tiles.push(symbol, symbol);
        }

        // 获取所有有效位置
        const positions = [];
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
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

    applySimpleArrangement(tiles, positions, config) {
        // 简单排列：相对聚集，路径较短
        this.shuffleArray(positions);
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
                if (distance <= 3) { // 相对较近
                    pos2 = testPos;
                    positions.splice(j, 1);
                    break;
                }
            }

            if (!pos2 && posIndex < positions.length) {
                pos2 = positions[posIndex++];
            }

            if (pos1 && pos2) {
                this.board[pos1[0]][pos1[1]] = symbol;
                this.board[pos2[0]][pos2[1]] = symbol;
            }
        }
    }

    applyModerateArrangement(tiles, positions, config) {
        // 中等排列：增加一些阻挡和散布
        this.shuffleArray(positions);
        const pairs = [];

        // 分组为对
        for (let i = 0; i < tiles.length; i += 2) {
            pairs.push([tiles[i], tiles[i + 1]]);
        }

        this.shuffleArray(pairs);

        // 故意制造一些阻挡模式
        let posIndex = 0;
        for (const pair of pairs) {
            if (posIndex + 1 < positions.length) {
                const pos1 = positions[posIndex];

                // 有30%概率选择较远的位置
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

                this.board[pos1[0]][pos1[1]] = pair[0];
                this.board[pos2[0]][pos2[1]] = pair[1];
                posIndex++;
            }
        }
    }

    applyComplexArrangement(tiles, positions, config) {
        // 复杂排列：故意创造复杂路径和阻挡
        const pairs = [];
        for (let i = 0; i < tiles.length; i += 2) {
            pairs.push([tiles[i], tiles[i + 1]]);
        }

        this.shuffleArray(pairs);

        // 使用位置池管理可用位置
        const availablePositions = [...positions];
        this.shuffleArray(availablePositions);

        // 为每个配对找到合适的位置
        for (let pairIndex = 0; pairIndex < pairs.length && availablePositions.length >= 2; pairIndex++) {
            const symbol = pairs[pairIndex][0];

            // 选择第一个位置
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
                    // 如果没有远距离位置，选择下一个可用位置
                    pos2 = availablePositions.shift();
                }
            } else {
                // 选择下一个可用位置
                pos2 = availablePositions.shift();
            }

            // 放置配对
            if (pos1 && pos2) {
                this.board[pos1[0]][pos1[1]] = symbol;
                this.board[pos2[0]][pos2[1]] = symbol;
            }
        }

        // 确保所有剩余位置都被填充（如果有剩余的配对）
        this.fillRemainingPositions(pairs, availablePositions, pairs.length - Math.floor((positions.length - availablePositions.length) / 2));
    }

    applyNightmareArrangement(tiles, positions, config) {
        // 噩梦排列：最大化路径复杂度和阻挡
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
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] === 0) {
                    availablePositions.push([row, col]);
                }
            }
        }

        this.shuffleArray(availablePositions);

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
                this.board[pos1[0]][pos1[1]] = symbol;
                this.board[pos2[0]][pos2[1]] = symbol;
            }
        }

        // 确保剩余位置被填充
        this.fillRemainingPositions(pairsToPlace, availablePositions, pairsToPlace.length - actualPairs);
    }

    createComplexLayers(positions) {
        // 将位置分成多个层次来增加复杂性
        const layers = [];
        const numLayers = Math.min(4, Math.ceil(Math.sqrt(positions.length)));

        for (let i = 0; i < numLayers; i++) {
            layers.push([]);
        }

        positions.forEach((pos, index) => {
            const layerIndex = index % numLayers;
            layers[layerIndex].push(pos);
        });

        return layers;
    }

    calculateBlockingPositions() {
        // 计算阻挡模式会占用的位置数量（不实际放置）
        const positions = [];
        const centerRow = Math.floor((this.rows + 1) / 2);
        const centerCol = Math.floor((this.cols + 1) / 2);

        // 计算十字形阻挡位置
        for (let col = 1; col <= this.cols; col += 4) {
            if (centerRow > 0 && centerRow <= this.rows) {
                positions.push([centerRow, col]);
            }
        }

        for (let row = 1; row <= this.rows; row += 4) {
            if (centerCol > 0 && centerCol <= this.cols) {
                positions.push([row, centerCol]);
            }
        }

        // 计算对角线阻挡位置
        for (let i = 1; i <= Math.min(this.rows, this.cols); i += 5) {
            if (i <= this.rows && i <= this.cols) {
                positions.push([i, i]);
            }
        }

        return positions;
    }

    createModerateBlockingPattern() {
        // 创建适度的阻挡模式（不要太密集）
        const centerRow = Math.floor((this.rows + 1) / 2);
        const centerCol = Math.floor((this.cols + 1) / 2);

        // 创建稀疏的十字形阻挡
        for (let col = 1; col <= this.cols; col += 4) {
            if (centerRow > 0 && centerRow <= this.rows) {
                this.board[centerRow][col] = -1;
            }
        }

        for (let row = 1; row <= this.rows; row += 4) {
            if (centerCol > 0 && centerCol <= this.cols) {
                this.board[row][centerCol] = -1;
            }
        }

        // 添加少量对角线阻挡
        for (let i = 1; i <= Math.min(this.rows, this.cols); i += 5) {
            if (i <= this.rows && i <= this.cols) {
                this.board[i][i] = -1;
            }
        }
    }

    fillRemainingPositions(pairs, availablePositions, remainingPairs) {
        // 填充剩余位置，确保没有空格
        if (remainingPairs > 0 && availablePositions.length >= 2) {
            // 如果还有未放置的配对，继续放置
            for (let i = 0; i < remainingPairs && availablePositions.length >= 2; i++) {
                const symbol = pairs[pairs.length - remainingPairs + i][0];
                const pos1 = availablePositions.shift();
                const pos2 = availablePositions.shift();

                if (pos1 && pos2) {
                    this.board[pos1[0]][pos1[1]] = symbol;
                    this.board[pos2[0]][pos2[1]] = symbol;
                }
            }
        }

        // 如果还有单个剩余位置，使用已有符号填充（创建额外配对）
        if (availablePositions.length > 0) {
            const usedSymbols = [];
            for (let row = 1; row <= this.rows; row++) {
                for (let col = 1; col <= this.cols; col++) {
                    if (this.board[row][col] !== 0 && this.board[row][col] !== -1) {
                        if (!usedSymbols.includes(this.board[row][col])) {
                            usedSymbols.push(this.board[row][col]);
                        }
                    }
                }
            }

            // 用现有符号填充剩余位置（成对填充）
            let symbolIndex = 0;
            while (availablePositions.length >= 2 && symbolIndex < usedSymbols.length) {
                const symbol = usedSymbols[symbolIndex % usedSymbols.length];
                const pos1 = availablePositions.shift();
                const pos2 = availablePositions.shift();

                if (pos1 && pos2) {
                    this.board[pos1[0]][pos1[1]] = symbol;
                    this.board[pos2[0]][pos2[1]] = symbol;
                }
                symbolIndex++;
            }
        }
    }

    validateAndFixBoard() {
        // 验证棋盘并修复空格问题
        const emptyPositions = [];
        const symbolCounts = {};

        // 统计空位置和符号数量
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                const cell = this.board[row][col];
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
            // 找到出现次数最少的符号来补充配对
            const symbols = Object.keys(symbolCounts);
            const oddSymbols = symbols.filter(symbol => symbolCounts[symbol] % 2 === 1);

            // 优先使用奇数个的符号
            let fillSymbols = [...oddSymbols];

            // 如果奇数符号不够，加入一些偶数符号
            if (fillSymbols.length * 2 < emptyPositions.length) {
                const evenSymbols = symbols.filter(symbol => symbolCounts[symbol] % 2 === 0);
                fillSymbols.push(...evenSymbols.slice(0, Math.ceil((emptyPositions.length - fillSymbols.length) / 2)));
            }

            // 如果还是不够，使用第一个可用符号
            if (fillSymbols.length === 0 && this.symbols.length > 0) {
                fillSymbols.push(this.symbols[0]);
            }

            // 填充空位置（成对填充）
            let symbolIndex = 0;
            for (let i = 0; i < emptyPositions.length; i += 2) {
                if (i + 1 < emptyPositions.length && symbolIndex < fillSymbols.length) {
                    const symbol = fillSymbols[symbolIndex % fillSymbols.length];
                    this.board[emptyPositions[i][0]][emptyPositions[i][1]] = symbol;
                    this.board[emptyPositions[i + 1][0]][emptyPositions[i + 1][1]] = symbol;
                    symbolIndex++;
                }
            }

            // 如果还有单个空位置，用已有符号填充
            if (emptyPositions.length % 2 === 1) {
                const lastPos = emptyPositions[emptyPositions.length - 1];
                const symbol = fillSymbols[0] || this.symbols[0];
                this.board[lastPos[0]][lastPos[1]] = symbol;
            }

            console.log(`修复完成: 填充了${emptyPositions.length}个空位置`);
        }

        // 最终验证 - 确保每个符号都是偶数个
        this.finalValidation();
    }

    finalValidation() {
        const finalCounts = {};
        let totalTiles = 0;

        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                const cell = this.board[row][col];
                if (cell !== 0 && cell !== -1) {
                    finalCounts[cell] = (finalCounts[cell] || 0) + 1;
                    totalTiles++;
                }
            }
        }

        console.log('最终验证:', finalCounts);

        // 修复奇数个的符号
        Object.keys(finalCounts).forEach(symbol => {
            if (finalCounts[symbol] % 2 === 1) {
                // 找一个空位置添加这个符号
                for (let row = 1; row <= this.rows; row++) {
                    for (let col = 1; col <= this.cols; col++) {
                        if (this.board[row][col] === 0) {
                            this.board[row][col] = symbol;
                            console.log(`修复奇数符号 ${symbol} 在位置 [${row}, ${col}]`);
                            return;
                        }
                    }
                }
            }
        });
    }

    estimatePathComplexity(pos1, pos2) {
        // 估算两点间的路径复杂度
        const directPath = this.findPath(pos1[0], pos1[1], pos2[0], pos2[1]);
        return directPath ? directPath.length : Math.abs(pos1[0] - pos2[0]) + Math.abs(pos1[1] - pos2[1]);
    }

    generateWithBacktracking(symbolsToUse, uniqueSymbols) {
        const tiles = [];

        // 创建瓦片对
        for (let i = 0; i < uniqueSymbols; i++) {
            const symbol = symbolsToUse[i % symbolsToUse.length];
            tiles.push(symbol, symbol);
        }

        // 获取所有有效位置
        const positions = [];
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                positions.push([row, col]);
            }
        }

        // 使用改进的随机放置策略
        this.placeWithConnectivityCheck(tiles, positions);
    }

    placeWithConnectivityCheck(tiles, positions) {
        // 优化的放置策略：确保配对的瓦片之间有连接可能性
        const placed = new Set();
        const pairs = [];

        // 将瓦片分组为配对
        for (let i = 0; i < tiles.length; i += 2) {
            pairs.push([tiles[i], tiles[i + 1]]);
        }

        this.shuffleArray(pairs);
        this.shuffleArray(positions);

        let posIndex = 0;

        for (const pair of pairs) {
            // 为每一对瓦片找到合适的位置
            const pos1 = positions[posIndex++];
            const pos2 = positions[posIndex++];

            if (pos1 && pos2) {
                this.board[pos1[0]][pos1[1]] = pair[0];
                this.board[pos2[0]][pos2[1]] = pair[1];
            }
        }

        // 进行优化调整，提高可连接性
        this.optimizeConnectivity();
    }

    optimizeConnectivity() {
        // 通过智能交换来改善连接性
        const allPositions = [];
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] !== 0) {
                    allPositions.push([row, col]);
                }
            }
        }

        // 首先尝试将相同符号的瓦片放置在更易连接的位置
        const symbolPositions = {};
        allPositions.forEach(([row, col]) => {
            const symbol = this.board[row][col];
            if (!symbolPositions[symbol]) {
                symbolPositions[symbol] = [];
            }
            symbolPositions[symbol].push([row, col]);
        });

        // 对于每个符号的配对，尝试优化其位置
        Object.values(symbolPositions).forEach(positions => {
            if (positions.length === 2) {
                const [pos1, pos2] = positions;
                if (!this.canConnect(pos1[0], pos1[1], pos2[0], pos2[1])) {
                    // 如果无法连接，尝试移动其中一个到更好的位置
                    this.tryRelocateTile(pos1, pos2, allPositions);
                }
            }
        });

        // 进行少量随机交换来进一步改善布局
        for (let i = 0; i < Math.min(10, allPositions.length); i++) {
            const pos1 = allPositions[Math.floor(Math.random() * allPositions.length)];
            const pos2 = allPositions[Math.floor(Math.random() * allPositions.length)];

            if (pos1 !== pos2) {
                // 评估交换是否会改善连接性
                const beforePairs = this.findAvailablePairs().length;

                // 交换
                const temp = this.board[pos1[0]][pos1[1]];
                this.board[pos1[0]][pos1[1]] = this.board[pos2[0]][pos2[1]];
                this.board[pos2[0]][pos2[1]] = temp;

                const afterPairs = this.findAvailablePairs().length;

                // 如果交换后连接性变差，则撤销交换
                if (afterPairs < beforePairs) {
                    const temp2 = this.board[pos1[0]][pos1[1]];
                    this.board[pos1[0]][pos1[1]] = this.board[pos2[0]][pos2[1]];
                    this.board[pos2[0]][pos2[1]] = temp2;
                }
            }
        }
    }

    tryRelocateTile(pos1, pos2, allPositions) {
        const symbol1 = this.board[pos1[0]][pos1[1]];
        const symbol2 = this.board[pos2[0]][pos2[1]];

        // 尝试为pos1找一个更好的位置
        for (const testPos of allPositions) {
            if (testPos === pos1 || testPos === pos2) continue;

            // 临时交换
            const tempSymbol = this.board[testPos[0]][testPos[1]];
            this.board[testPos[0]][testPos[1]] = symbol1;
            this.board[pos1[0]][pos1[1]] = tempSymbol;

            // 检查是否能连接
            if (this.canConnect(testPos[0], testPos[1], pos2[0], pos2[1])) {
                // 找到了更好的位置，保持交换
                return true;
            }

            // 撤销交换
            this.board[pos1[0]][pos1[1]] = symbol1;
            this.board[testPos[0]][testPos[1]] = tempSymbol;
        }

        return false;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    isBoardSolvable() {
        // 创建游戏板的副本进行测试
        const testBoard = this.board.map(row => [...row]);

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

    findAvailablePairsForBoard(board) {
        const pairs = [];
        const tiles = [];

        // 收集所有非空瓦片
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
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

    canConnectOnBoard(board, row1, col1, row2, col2) {
        return this.findPathOnBoard(board, row1, col1, row2, col2) !== null;
    }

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

    isBoardEmpty(board) {
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (board[row][col] !== 0 && board[row][col] !== -1) {
                    return false;
                }
            }
        }
        return true;
    }

    getBlockedTileSymbol() {
        // 根据当前主题返回合适的阻挡符号
        const blockedSymbols = {
            'fruits': '🥀', // 枯萎的花 - 与水果主题相关
            'animals': '🦴', // 骨头 - 与动物主题相关
            'shapes': '⬛', // 黑色方块 - 与几何图形相关
            'faces': '💀', // 骷髅 - 与表情主题相关
            'sports': '🚫', // 禁止标志 - 运动相关
            'food': '🔥', // 火焰 - 与食物主题相关（烧焦）
            'numbers': '❌' // 叉号 - 与数字主题相关
        };

        return blockedSymbols[this.currentTheme] || '⬛';
    }

    getBlockedTileStyle() {
        // 根据当前主题返回合适的阻挡格子样式
        const blockStyles = {
            'fruits': {
                backgroundColor: '#8B4513', // 棕色 - 枯萎/泥土色
                color: '#DEB887',
                border: '2px solid #654321'
            },
            'animals': {
                backgroundColor: '#2F2F2F', // 深灰色 - 骨头色调
                color: '#F5F5DC',
                border: '2px solid #4A4A4A'
            },
            'shapes': {
                backgroundColor: '#000000', // 纯黑色 - 几何形状
                color: '#FFFFFF',
                border: '2px solid #333333'
            },
            'faces': {
                backgroundColor: '#4B0082', // 靛蓝色 - 神秘感
                color: '#FFD700',
                border: '2px solid #8A2BE2'
            },
            'sports': {
                backgroundColor: '#DC143C', // 深红色 - 警告色
                color: '#FFFFFF',
                border: '2px solid #B22222'
            },
            'food': {
                backgroundColor: '#8B0000', // 深红色 - 火焰/烧焦
                color: '#FFA500',
                border: '2px solid #CD5C5C'
            },
            'numbers': {
                backgroundColor: '#696969', // 灰色 - 中性
                color: '#FF6347',
                border: '2px solid #A9A9A9'
            }
        };

        return blockStyles[this.currentTheme] || {
            backgroundColor: '#333333',
            color: '#FFFFFF',
            border: '2px solid #666666'
        };
    }

    renderBoard() {
        console.log('渲染游戏板:', { rows: this.rows, cols: this.cols });

        if (!this.rows || !this.cols) {
            console.error('游戏板尺寸未设置!', { rows: this.rows, cols: this.cols });
            return;
        }

        this.gameBoard.innerHTML = '';

        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                tile.dataset.row = row;
                tile.dataset.col = col;
                tile.textContent = this.board[row][col];

                if (this.board[row][col] === 0) {
                    tile.style.visibility = 'hidden';
                } else if (this.board[row][col] === -1) {
                    // 阻挡格子的特殊样式 - 使用主题相关的阻挡符号
                    tile.className = 'tile blocked-tile';
                    tile.textContent = this.getBlockedTileSymbol();
                    tile.style.visibility = 'visible';

                    // 根据主题设置阻挡格子的颜色
                    const blockStyle = this.getBlockedTileStyle();
                    tile.style.backgroundColor = blockStyle.backgroundColor;
                    tile.style.color = blockStyle.color;
                    tile.style.border = blockStyle.border;

                    tile.style.cursor = 'not-allowed';
                    tile.style.opacity = '0.9';
                    tile.style.boxShadow = 'inset 0 0 10px rgba(0,0,0,0.5)';
                } else {
                    tile.addEventListener('click', (e) => this.handleTileClick(e));
                }

                this.gameBoard.appendChild(tile);
            }
        }
    }

    handleTileClick(event) {
        const currentState = this.getCurrentModeState();
        if (!currentState.gameStarted || currentState.gamePaused) return;

        const tile = event.target;
        const row = parseInt(tile.dataset.row);
        const col = parseInt(tile.dataset.col);

        if (this.board[row][col] === 0 || this.board[row][col] === -1) return;

        // 检查是否点击了已选中的格子
        if (tile.classList.contains('selected')) {
            // 取消选中
            this.playClickSound();
            tile.classList.remove('selected');

            // 从选中列表中移除
            this.selectedTiles = this.selectedTiles.filter(selectedTile =>
                selectedTile.row !== row || selectedTile.col !== col
            );

            return;
        }

        if (this.selectedTiles.length < 2) {
            this.playClickSound();
            tile.classList.add('selected');
            this.selectedTiles.push({ tile, row, col });

            if (this.selectedTiles.length === 2) {
                setTimeout(() => this.checkMatch(), 300);
            }
        }
    }

    checkMatch() {
        if (this.selectedTiles.length !== 2) return;

        const [tile1, tile2] = this.selectedTiles;
        const symbol1 = this.board[tile1.row][tile1.col];
        const symbol2 = this.board[tile2.row][tile2.col];

        if (symbol1 === symbol2 && this.canConnect(tile1.row, tile1.col, tile2.row, tile2.col)) {
            this.handleMatch();
        } else {
            this.clearSelection();
        }
    }

    canConnect(row1, col1, row2, col2) {
        return this.findPath(row1, col1, row2, col2) !== null;
    }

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

    directConnect(row1, col1, row2, col2) {
        if (row1 === row2) {
            const minCol = Math.min(col1, col2);
            const maxCol = Math.max(col1, col2);
            for (let col = minCol + 1; col < maxCol; col++) {
                if (this.board[row1][col] !== 0) return false;
            }
            return true;
        }

        if (col1 === col2) {
            const minRow = Math.min(row1, row2);
            const maxRow = Math.max(row1, row2);
            for (let row = minRow + 1; row < maxRow; row++) {
                if (this.board[row][col1] !== 0) return false;
            }
            return true;
        }

        return false;
    }

    oneCornerConnect(row1, col1, row2, col2) {
        if (this.board[row1][col2] === 0 &&
            this.directConnect(row1, col1, row1, col2) &&
            this.directConnect(row1, col2, row2, col2)) {
            return true;
        }

        if (this.board[row2][col1] === 0 &&
            this.directConnect(row1, col1, row2, col1) &&
            this.directConnect(row2, col1, row2, col2)) {
            return true;
        }

        return false;
    }

    getOneCornerPath(row1, col1, row2, col2) {
        if (this.board[row1][col2] === 0 &&
            this.directConnect(row1, col1, row1, col2) &&
            this.directConnect(row1, col2, row2, col2)) {
            return [[row1, col1], [row1, col2], [row2, col2]];
        }

        if (this.board[row2][col1] === 0 &&
            this.directConnect(row1, col1, row2, col1) &&
            this.directConnect(row2, col1, row2, col2)) {
            return [[row1, col1], [row2, col1], [row2, col2]];
        }

        return null;
    }

    twoCornerConnect(row1, col1, row2, col2) {
        for (let row = 0; row < this.board.length; row++) {
            if (this.board[row][col1] === 0 && this.board[row][col2] === 0 &&
                this.directConnect(row1, col1, row, col1) &&
                this.directConnect(row, col1, row, col2) &&
                this.directConnect(row, col2, row2, col2)) {
                return true;
            }
        }

        for (let col = 0; col < this.board[0].length; col++) {
            if (this.board[row1][col] === 0 && this.board[row2][col] === 0 &&
                this.directConnect(row1, col1, row1, col) &&
                this.directConnect(row1, col, row2, col) &&
                this.directConnect(row2, col, row2, col2)) {
                return true;
            }
        }

        return false;
    }

    getTwoCornerPath(row1, col1, row2, col2) {
        for (let row = 0; row < this.board.length; row++) {
            if (this.board[row][col1] === 0 && this.board[row][col2] === 0 &&
                this.directConnect(row1, col1, row, col1) &&
                this.directConnect(row, col1, row, col2) &&
                this.directConnect(row, col2, row2, col2)) {
                return [[row1, col1], [row, col1], [row, col2], [row2, col2]];
            }
        }

        for (let col = 0; col < this.board[0].length; col++) {
            if (this.board[row1][col] === 0 && this.board[row2][col] === 0 &&
                this.directConnect(row1, col1, row1, col) &&
                this.directConnect(row1, col, row2, col) &&
                this.directConnect(row2, col, row2, col2)) {
                return [[row1, col1], [row1, col], [row2, col], [row2, col2]];
            }
        }

        return null;
    }

    handleMatch() {
        const [tile1, tile2] = this.selectedTiles;

        this.playMatchSound();
        this.showConnectionLine(tile1, tile2);

        // 立即隐藏格子，无延迟
        this.board[tile1.row][tile1.col] = 0;
        this.board[tile2.row][tile2.col] = 0;
        tile1.tile.style.visibility = 'hidden';
        tile2.tile.style.visibility = 'hidden';

        this.score += 100;
        this.updateScore();
        // 更新剩余格子数
        this.updateRemainingCount();

        if (this.isGameComplete()) {
            this.handleLevelComplete();
        }

        this.selectedTiles = [];
    }

    clearSelection() {
        this.selectedTiles.forEach(({tile}) => {
            tile.classList.remove('selected');
        });
        this.selectedTiles = [];
        this.playErrorSound();
    }

    isGameComplete() {
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] !== 0 && this.board[row][col] !== -1) return false;
            }
        }
        return true;
    }

    handleLevelComplete() {
        // 根据游戏模式调用相应的关卡完成处理
        if (this.gameMode === 'adventure') {
            this.handleAdventureLevelComplete();
        } else {
            // 自定义模式的处理逻辑
            this.setCurrentModeState({
                gameStarted: false,
                levelCompleted: true
            });

            const currentState = this.getCurrentModeState();
            if (currentState.timer) {
                clearInterval(currentState.timer);
                this.setCurrentModeState({ timer: null });
            }

            const timeBonus = this.time * 10;
            this.score += timeBonus;
            this.updateScore();
            this.playLevelCompleteSound();

            setTimeout(() => {
                this.showOverlay('恭喜过关！', `第${this.level}关完成！奖励时间分数：${this.time * 10}`);
            }, 1000);
        }
    }

    handleAdventureLevelComplete() {
        const currentLevel = this.getCurrentLevelConfig();

        // 动态关卡系统没有"最后一关"的概念，可以无限挑战
        // 但我们可以设置一个里程碑系统，比如每10关庆祝一下
        const isMilestone = this.currentAdventureLevel % 10 === 0;

        if (isMilestone) {
            // 达到里程碑关卡
            this.showOverlay(
                `🎊 第${this.currentAdventureLevel}关完成！`,
                `恭喜达到第${this.currentAdventureLevel}关里程碑！\n奖励时间分数：${this.time * 10}\n\n继续挑战更高难度！`
            );
        } else {
            // 普通关卡完成
            const nextLevel = this.generateLevelConfig(this.currentAdventureLevel + 1);
            this.showOverlay(
                `🎊 ${currentLevel.name} 完成！`,
                `奖励时间分数：${this.time * 10}\n\n下一关：${nextLevel.name}\n点击继续进入下一关`
            );
        }
    }

    handleStartPause() {
        console.log('=== 点击开始/暂停按钮 ===');
        const currentState = this.getCurrentModeState();
        console.log('当前详细状态:', {
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            gameMode: this.gameMode,
            rows: this.rows,
            cols: this.cols,
            timer: currentState.timer ? 'active' : 'inactive',
            startPauseBtn: this.getCurrentModeStartPauseBtn() ? this.getCurrentModeStartPauseBtn().textContent : 'null',
            pauseOverlayExists: document.getElementById('pauseOverlay') !== null
        });

        // 检查逻辑分支
        if (!currentState.gameStarted) {
            console.log('执行路径: 开始游戏 (gameStarted = false)');
            this.startGame();
        } else if (currentState.gameStarted) {
            console.log('执行路径: 切换暂停状态 (gameStarted = true)');
            this.togglePause();
        }
    }

    startGame() {
        console.log('=== 开始游戏 ===');
        const currentState = this.getCurrentModeState();
        console.log('开始游戏前状态:', {
            currentGridSize: this.currentGridSize,
            rows: this.rows,
            cols: this.cols,
            time: this.time,
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            gameMode: this.gameMode,
            timer: currentState.timer ? 'active' : 'inactive'
        });

        // 强制确保彻底清理所有暂停状态和遮罩
        this.forceHidePauseOverlay();

        // 额外清理：确保没有任何残留的暂停遮罩
        const remainingOverlays = document.querySelectorAll('#pauseOverlay');
        remainingOverlays.forEach(overlay => {
            if (overlay && overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
                console.log('startGame: 移除了残留的暂停遮罩');
            }
        });

        // 设置当前模式的游戏状态
        this.setCurrentModeState({
            gameStarted: true,
            gamePaused: false
        });

        const newState = this.getCurrentModeState();
        console.log('状态设置完成:', {
            gameStarted: newState.gameStarted,
            gamePaused: newState.gamePaused,
            gameMode: this.gameMode
        });

        // 启动计时器
        this.startTimer();

        // 更新按钮文本
        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '暂停';
            console.log('开始按钮已更新为"暂停"');
        }

        // 播放游戏开始音效
        this.playGameStartSound();

        // 如果是闯关模式，记录关卡开始
        if (this.gameMode === 'adventure') {
            this.recordLevelStart(this.currentAdventureLevel);
            console.log('闯关模式：记录关卡开始');
        }

        console.log('游戏开始完成，状态已设置为运行中');
    }

    togglePause() {
        console.log('=== togglePause 被调用 ===');
        const currentState = this.getCurrentModeState();
        console.log('检查条件:', {
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            gameMode: this.gameMode,
            timer: currentState.timer ? 'active' : 'inactive'
        });

        // 强化条件检查：只有在游戏真正开始时才允许暂停操作
        if (!currentState.gameStarted) {
            console.log('togglePause: 条件不满足，直接返回 - 游戏未开始');
            return;
        }

        // 额外安全检查：确保计时器存在才能暂停
        if (!currentState.gamePaused && !currentState.timer) {
            console.log('togglePause: 安全检查失败 - 没有活跃的计时器，拒绝暂停');
            return;
        }

        if (currentState.gamePaused) {
            console.log('togglePause: 恢复游戏');
            this.resumeGame();
        } else {
            console.log('togglePause: 暂停游戏');
            this.pauseGame();
        }
    }

    pauseGame() {
        console.log('=== pauseGame 被调用 ===');
        const currentState = this.getCurrentModeState();
        console.log('pauseGame: 检查游戏状态:', {
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            gameMode: this.gameMode,
            timer: currentState.timer ? 'active' : 'inactive'
        });

        // 强化安全检查：只有在游戏开始时才能暂停
        if (!currentState.gameStarted) {
            console.log('pauseGame: 条件不满足，拒绝暂停 - 游戏未开始');
            return;
        }

        // 设置暂停状态
        this.setCurrentModeState({ gamePaused: true });

        // 清理计时器
        if (currentState.timer) {
            clearInterval(currentState.timer);
            this.setCurrentModeState({ timer: null });
        }

        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '继续';
        }

        // 显示暂停遮罩
        console.log('pauseGame: 准备显示暂停遮罩');
        this.showPauseOverlay();

        // 清除当前选择
        this.clearSelection();
    }

    resumeGame() {
        this.setCurrentModeState({ gamePaused: false });
        this.startTimer();
        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '暂停';
        }

        // 隐藏暂停遮罩
        this.hidePauseOverlay();
    }

    showPauseOverlay() {
        console.log('=== showPauseOverlay 被调用 ===');
        const currentState = this.getCurrentModeState();
        console.log('showPauseOverlay: 检查游戏状态:', {
            gameStarted: currentState.gameStarted,
            gamePaused: currentState.gamePaused,
            gameMode: this.gameMode
        });

        // 强化安全检查：只有在游戏真正开始且处于暂停状态时才显示暂停遮罩
        if (!currentState.gameStarted || !currentState.gamePaused) {
            console.log('showPauseOverlay: 条件不满足，拒绝显示暂停遮罩');
            console.log('showPauseOverlay: gameStarted =', currentState.gameStarted, ', gamePaused =', currentState.gamePaused, ', gameMode =', this.gameMode);
            return;
        }

        if (!document.getElementById('pauseOverlay')) {
            console.log('showPauseOverlay: 创建新的暂停遮罩');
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

            // 为遮罩中的继续按钮添加事件
            document.getElementById('resumeFromOverlay').addEventListener('click', () => {
                this.playButtonClickSound();
                this.resumeGame();
            });

            console.log('showPauseOverlay: 暂停遮罩已创建并显示');
        } else {
            console.log('showPauseOverlay: 暂停遮罩已存在，直接显示');
            document.getElementById('pauseOverlay').style.display = 'flex';
        }
    }

    hidePauseOverlay() {
        const pauseOverlay = document.getElementById('pauseOverlay');
        if (pauseOverlay) {
            pauseOverlay.style.display = 'none';
        }
    }

    restartGame() {
        // 重置当前模式的游戏状态
        this.resetCurrentModeState();
        this.score = 0;
        this.level = 1;
        this.selectedTiles = [];

        // 应用当前难度设置，动态计算时间
        const difficultyConfig = this.difficultyLevels[this.currentDifficulty];
        this.time = this.calculateGameTime();
        this.hintCount = difficultyConfig.hints;
        this.shuffleCount = difficultyConfig.shuffles;

        this.updateScore();
        this.updateTime();
        this.updateLevel();

        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
        }

        this.initializeBoard();
        this.gameOverlay.classList.remove('show');
        this.hidePauseOverlay();
    }

    startTimer() {
        const timer = setInterval(() => {
            this.time--;
            this.updateTime();

            if (this.time <= 0) {
                this.handleGameOver();
            }

            // 每5秒检查一次是否还有可连接的对
            if (this.time % 5 === 0) {
                this.checkForDeadlock();
            }
        }, 1000);

        // 保存计时器到当前模式状态
        this.setCurrentModeState({ timer: timer });
    }

    checkForDeadlock() {
        const currentState = this.getCurrentModeState();
        if (!currentState.gameStarted) return;

        const availablePairs = this.findAvailablePairs();
        if (availablePairs.length === 0 && !this.isGameComplete()) {
            // 自动重排
            console.warn('检测到死局，自动重排');
            this.shuffleBoard();

            // 显示提示信息
            this.showTemporaryMessage('自动重排避免死局', 2000);
        }
    }

    showTemporaryMessage(message, duration = 2000) {
        // 创建临时消息元素
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            font-size: 1rem;
            font-weight: bold;
            z-index: 2000;
            animation: fadeInOut ${duration}ms ease-in-out;
        `;
        messageDiv.textContent = message;

        // 添加动画样式
        if (!document.querySelector('#tempMessageStyle')) {
            const style = document.createElement('style');
            style.id = 'tempMessageStyle';
            style.textContent = `
                @keyframes fadeInOut {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                    20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(messageDiv);

        // 自动移除
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, duration);
    }

    handleGameOver() {
        // 标记游戏已结束，不再是进行状态
        this.setCurrentModeState({ gameStarted: false });

        const currentState = this.getCurrentModeState();
        if (currentState.timer) {
            clearInterval(currentState.timer);
            this.setCurrentModeState({ timer: null });
        }

        this.showOverlay('游戏结束', '时间用完了！');
    }

    showHint() {
        const currentState = this.getCurrentModeState();
        if (this.hintCount <= 0 || !currentState.gameStarted || currentState.gamePaused) return;

        const availablePairs = this.findAvailablePairs();
        if (availablePairs.length > 0) {
            const randomPair = availablePairs[Math.floor(Math.random() * availablePairs.length)];
            const [pos1, pos2] = randomPair;

            const tile1 = this.getTileElement(pos1.row, pos1.col);
            const tile2 = this.getTileElement(pos2.row, pos2.col);

            tile1.classList.add('hint');
            tile2.classList.add('hint');
            this.playHintSound();

            setTimeout(() => {
                tile1.classList.remove('hint');
                tile2.classList.remove('hint');
            }, 2000);

            this.hintCount--;
        }
    }

    findAvailablePairs() {
        const pairs = [];
        const tiles = [];

        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] !== 0 && this.board[row][col] !== -1) {
                    tiles.push({row, col, symbol: this.board[row][col]});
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

    getTileElement(row, col) {
        return document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    }

    shuffleBoard() {
        const currentState = this.getCurrentModeState();
        if (this.shuffleCount <= 0 || !currentState.gameStarted || currentState.gamePaused) return;

        const tiles = [];
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] !== 0 && this.board[row][col] !== -1) {
                    tiles.push(this.board[row][col]);
                }
            }
        }

        this.shuffleArray(tiles);

        let index = 0;
        for (let row = 1; row <= this.rows; row++) {
            for (let col = 1; col <= this.cols; col++) {
                if (this.board[row][col] !== 0 && this.board[row][col] !== -1) {
                    this.board[row][col] = tiles[index++];
                }
            }
        }

        this.renderBoard();
        this.clearSelection();
        this.shuffleCount--;
        this.playShuffleSound();
    }

    showOverlay(title, message) {
        this.overlayTitle.textContent = title;
        this.overlayMessage.textContent = message;
        this.gameOverlay.classList.add('show');
    }

    hideOverlay() {
        this.gameOverlay.classList.remove('show');

        const currentState = this.getCurrentModeState();
        if (this.gameMode === 'adventure' && !currentState.gameStarted) {
            if (currentState.levelCompleted) {
                // 闯关模式下，如果是过关状态，进入下一关
                this.currentAdventureLevel++;
                this.setCurrentModeState({ levelCompleted: false }); // 重置标志
                this.startNextAdventureLevel();
            } else {
                // 闯关模式下失败，重新开始当前关卡
                this.restartGame();
            }
        } else {
            // 自定义模式或其他情况，重新开始当前游戏
            this.restartGame();
        }
    }

    startNextAdventureLevel() {
        // 重置当前模式的游戏状态
        this.resetCurrentModeState();
        this.selectedTiles = [];

        // 应用新关卡设置
        this.setupAdventureMode();

        // 重新初始化游戏
        this.time = this.calculateGameTime();
        this.updateTime();
        this.updateLevel(); // 更新关卡显示
        this.updateModeIndicator();
        this.initializeBoard(); // 初始化游戏板，会自动更新格子数量显示和剩余格子数

        // 更新开始按钮
        const startPauseBtn = this.getCurrentModeStartPauseBtn();
        if (startPauseBtn) {
            startPauseBtn.textContent = '开始游戏';
        }
    }

    updateScore() {
        this.scoreElement.textContent = this.score;
    }

    updateTime() {
        this.timeElement.textContent = this.time;
    }

    updateLevel() {
        if (this.gameMode === 'adventure') {
            this.levelElement.textContent = this.currentAdventureLevel;
        } else {
            this.levelElement.textContent = this.level;
        }
    }

    updateGridSizeDisplay() {
        if (this.gridSizeElement) {
            this.gridSizeElement.textContent = `${this.rows}×${this.cols}`;
        }
    }

    updateRemainingCount() {
        if (this.remainingElement) {
            let remaining = 0;
            for (let row = 1; row <= this.rows; row++) {
                for (let col = 1; col <= this.cols; col++) {
                    if (this.board[row][col] !== 0 && this.board[row][col] !== -1) {
                        remaining++;
                    }
                }
            }
            this.remainingElement.textContent = remaining;
        }
    }

    setDynamicTileSize() {
        // 获取可用的屏幕空间
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const isMobile = this.isMobileDevice();

        // 根据设备类型调整预留空间 - 最大化利用屏幕空间
        let reservedHeight, widthRatio;
        if (isMobile) {
            reservedHeight = screenWidth > screenHeight ? 80 : 120; // 横屏时进一步减少预留高度
            widthRatio = 0.98;
        } else {
            reservedHeight = 150;
            widthRatio = 0.95;
        }

        const availableWidth = screenWidth * widthRatio;
        const availableHeight = Math.max(200, screenHeight - reservedHeight);

        // 考虑游戏板的内边距和间距 - 优化空间利用
        const boardPadding = isMobile ? 16 : 30;
        const gapSize = isMobile ? (screenWidth <= 480 ? 3 : 4) : 6;
        const totalGapWidth = (this.cols - 1) * gapSize;
        const totalGapHeight = (this.rows - 1) * gapSize;

        // 计算单个瓦片的最大可用尺寸
        const maxTileWidth = (availableWidth - boardPadding - totalGapWidth) / this.cols;
        const maxTileHeight = (availableHeight - boardPadding - totalGapHeight) / this.rows;

        // 取较小值保持正方形
        let tileSize = Math.min(maxTileWidth, maxTileHeight);

        // 设置合理的尺寸范围 - 充分利用增加的空间
        let minTileSize, maxTileSize;
        if (isMobile) {
            minTileSize = 30;
            maxTileSize = screenWidth <= 480 ? 60 : 80;
        } else {
            minTileSize = 40;
            maxTileSize = 120; // 大幅增加最大尺寸
        }

        tileSize = Math.max(minTileSize, Math.min(maxTileSize, tileSize));

        // 计算字体大小 - 根据瓦片大小动态调整，适应更大瓦片
        let fontSize;
        if (tileSize <= 40) {
            fontSize = tileSize * 0.4;
        } else if (tileSize <= 60) {
            fontSize = tileSize * 0.45;
        } else if (tileSize <= 80) {
            fontSize = tileSize * 0.5;
        } else {
            fontSize = tileSize * 0.55; // 大瓦片使用更大字体比例
        }

        console.log(`动态瓦片尺寸: ${Math.round(tileSize)}px, 字体: ${Math.round(fontSize)}px, 网格: ${this.rows}×${this.cols}, 设备: ${isMobile ? '移动端' : '桌面端'}`);

        // 应用样式
        this.applyTileSize(Math.round(tileSize), Math.round(fontSize));
    }

    applyTileSize(tileSize, fontSize) {
        // 创建或更新样式
        let styleId = 'dynamic-tile-styles';
        let existingStyle = document.getElementById(styleId);

        if (existingStyle) {
            existingStyle.remove();
        }

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            .tile {
                width: ${tileSize}px !important;
                height: ${tileSize}px !important;
                font-size: ${fontSize}px !important;
                min-width: ${tileSize}px !important;
                min-height: ${tileSize}px !important;
            }
        `;

        document.head.appendChild(style);
    }

    setupResizeListener() {
        let resizeTimeout;
        window.addEventListener('resize', () => {
            // 防抖处理，避免频繁重计算
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                // 如果是自适应模式且游戏未开始，重新计算格子布局
                if (this.currentGridSize === 'auto' && !this.gameStarted) {
                    this.calculateAutoGridSize();
                    this.initializeBoard();
                } else {
                    this.setDynamicTileSize();
                }
            }, 100);
        });
    }

    initBackgroundAnimations() {
        // 创建背景粒子容器
        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'background-particles';
        document.body.appendChild(particlesContainer);

        // 创建粒子
        for (let i = 0; i < 15; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';

            // 随机设置粒子属性
            const size = Math.random() * 6 + 2; // 2-8px
            const animationDuration = Math.random() * 3 + 6; // 6-9s
            const delay = Math.random() * 8; // 0-8s
            const leftPosition = Math.random() * 100; // 0-100%

            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${leftPosition}%`;
            particle.style.animationDuration = `${animationDuration}s`;
            particle.style.animationDelay = `${delay}s`;

            particlesContainer.appendChild(particle);
        }

        // 添加鼠标跟随效果
        this.initMouseTrail();
    }

    initMouseTrail() {
        let mouseTrail = [];
        const maxTrailLength = 5;

        document.addEventListener('mousemove', (e) => {
            // 创建跟随点
            const trail = document.createElement('div');
            trail.style.cssText = `
                position: fixed;
                left: ${e.clientX}px;
                top: ${e.clientY}px;
                width: 4px;
                height: 4px;
                background: rgba(255, 255, 255, 0.8);
                border-radius: 50%;
                pointer-events: none;
                z-index: 999;
                animation: trailFade 0.8s ease-out forwards;
            `;

            document.body.appendChild(trail);
            mouseTrail.push(trail);

            // 限制轨迹长度
            if (mouseTrail.length > maxTrailLength) {
                const oldTrail = mouseTrail.shift();
                if (oldTrail && oldTrail.parentNode) {
                    oldTrail.parentNode.removeChild(oldTrail);
                }
            }

            // 清理轨迹
            setTimeout(() => {
                if (trail && trail.parentNode) {
                    trail.parentNode.removeChild(trail);
                }
            }, 300);
        });

        // 添加轨迹动画样式
        if (!document.querySelector('#trailStyle')) {
            const style = document.createElement('style');
            style.id = 'trailStyle';
            style.textContent = `
                @keyframes trailFade {
                    0% {
                        opacity: 1;
                        transform: scale(1);
                    }
                    100% {
                        opacity: 0;
                        transform: scale(0);
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // 闯关进度管理方法
    loadAdventureProgress() {
        try {
            const saved = localStorage.getItem('lianliankan_adventure_progress');
            if (saved) {
                const progress = JSON.parse(saved);
                this.adventureProgress = {
                    ...this.adventureProgress,
                    ...progress
                };
                // 设置当前可进入的最高关卡
                this.currentAdventureLevel = Math.max(1, this.adventureProgress.maxCompletedLevel + 1);
                console.log('加载闯关进度:', this.adventureProgress);
            }
        } catch (error) {
            console.warn('加载闯关进度失败:', error);
        }
    }

    saveAdventureProgress() {
        try {
            localStorage.setItem('lianliankan_adventure_progress', JSON.stringify(this.adventureProgress));
            console.log('保存闯关进度:', this.adventureProgress);
        } catch (error) {
            console.warn('保存闯关进度失败:', error);
        }
    }

    recordLevelStart(levelNumber) {
        if (!this.adventureProgress.levelRecords[levelNumber]) {
            this.adventureProgress.levelRecords[levelNumber] = {
                attempts: 0,
                completed: false,
                bestTime: null,
                bestScore: 0
            };
        }
        this.adventureProgress.levelRecords[levelNumber].attempts++;
        this.levelStartTime = Date.now(); // 记录关卡开始时间
        this.saveAdventureProgress();
    }

    recordLevelComplete(levelNumber, score, timeRemaining) {
        const record = this.adventureProgress.levelRecords[levelNumber];
        if (record) {
            record.completed = true;

            // 更新最佳记录
            if (record.bestTime === null || timeRemaining > record.bestTime) {
                record.bestTime = timeRemaining;
            }
            if (score > record.bestScore) {
                record.bestScore = score;
            }
        }

        // 更新整体进度
        if (levelNumber > this.adventureProgress.maxCompletedLevel) {
            this.adventureProgress.maxCompletedLevel = levelNumber;
        }

        this.adventureProgress.totalScore += score;

        // 计算并累加游戏时间
        if (this.levelStartTime) {
            const playTime = Math.floor((Date.now() - this.levelStartTime) / 1000);
            this.adventureProgress.playTime += playTime;
        }

        // 检查成就
        this.checkAchievements(levelNumber, score, timeRemaining);

        this.saveAdventureProgress();
        console.log(`关卡${levelNumber}完成记录:`, record);
    }

    checkAchievements(levelNumber, score, timeRemaining) {
        const achievements = this.adventureProgress.achievements;

        // 检查各种成就
        const newAchievements = [];

        // 首次通关成就
        if (levelNumber === 1 && !achievements.includes('first_victory')) {
            newAchievements.push('first_victory');
            achievements.push('first_victory');
        }

        // 连续通关成就
        if (levelNumber >= 5 && !achievements.includes('level_5')) {
            newAchievements.push('level_5');
            achievements.push('level_5');
        }

        if (levelNumber >= 10 && !achievements.includes('level_10')) {
            newAchievements.push('level_10');
            achievements.push('level_10');
        }

        // 高分成就
        if (score >= 1000 && !achievements.includes('high_score_1000')) {
            newAchievements.push('high_score_1000');
            achievements.push('high_score_1000');
        }

        // 时间成就（剩余时间很多）
        if (timeRemaining >= 60 && !achievements.includes('time_master')) {
            newAchievements.push('time_master');
            achievements.push('time_master');
        }

        // 显示新获得的成就
        if (newAchievements.length > 0) {
            this.showNewAchievements(newAchievements);
        }
    }

    showNewAchievements(achievements) {
        const achievementNames = {
            'first_victory': '🎉 初战告捷 - 完成第一关',
            'level_5': '🏃 小试牛刀 - 完成第5关',
            'level_10': '🏆 勇往直前 - 完成第10关',
            'high_score_1000': '💯 高分达人 - 单关得分超过1000',
            'time_master': '⚡ 时间大师 - 剩余时间超过60秒通关'
        };

        achievements.forEach(achievement => {
            const name = achievementNames[achievement] || achievement;
            this.showTemporaryMessage(`🎖️ 获得成就：${name}`, 3000);
        });
    }

    getProgressSummary() {
        return {
            maxLevel: this.adventureProgress.maxCompletedLevel,
            totalScore: this.adventureProgress.totalScore,
            playTime: this.adventureProgress.playTime,
            achievements: this.adventureProgress.achievements.length,
            completionRate: this.adventureProgress.maxCompletedLevel > 0 ?
                Object.values(this.adventureProgress.levelRecords).filter(r => r.completed).length / this.adventureProgress.maxCompletedLevel : 0
        };
    }

    initAudioSystem() {
        this.audioEnabled = true;
        this.audioContext = null;

        // 尝试初始化音频上下文
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Audio context not supported');
            this.audioEnabled = false;
        }

        // 添加音效开关按钮
        this.addAudioToggle();
    }

    addAudioToggle() {
        const audioToggle = document.createElement('button');
        audioToggle.className = 'audio-toggle';
        audioToggle.innerHTML = this.audioEnabled ? '🔊' : '🔇';
        audioToggle.title = '音效开关';

        audioToggle.addEventListener('click', () => {
            this.audioEnabled = !this.audioEnabled;
            audioToggle.innerHTML = this.audioEnabled ? '🔊' : '🔇';

            if (this.audioEnabled && !this.audioContext) {
                try {
                    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                } catch (e) {
                    this.audioEnabled = false;
                    audioToggle.innerHTML = '🔇';
                }
            }
        });

        document.querySelector('.game-controls').appendChild(audioToggle);
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.audioEnabled || !this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.type = type;

            gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            // 静音处理
        }
    }

    playClickSound() {
        this.playTone(800, 0.1, 'square', 0.2);
    }

    playMatchSound() {
        // 成功匹配音效 - 和谐的和弦
        this.playTone(523.25, 0.2, 'sine', 0.3); // C5
        setTimeout(() => this.playTone(659.25, 0.2, 'sine', 0.3), 100); // E5
        setTimeout(() => this.playTone(783.99, 0.15, 'sine', 0.2), 200); // G5
    }

    playErrorSound() {
        // 错误音效 - 低沉的警告音
        this.playTone(200, 0.3, 'sawtooth', 0.2);
    }

    playGameStartSound() {
        // 游戏开始音效 - 上升的音阶
        const notes = [261.63, 293.66, 329.63, 349.23, 392.00]; // C D E F G
        notes.forEach((freq, index) => {
            setTimeout(() => this.playTone(freq, 0.15, 'sine', 0.25), index * 100);
        });
    }

    playLevelCompleteSound() {
        // 关卡完成音效 - 胜利旋律
        const melody = [
            { freq: 523.25, duration: 0.2 }, // C5
            { freq: 659.25, duration: 0.2 }, // E5
            { freq: 783.99, duration: 0.2 }, // G5
            { freq: 1046.50, duration: 0.4 } // C6
        ];

        melody.forEach((note, index) => {
            setTimeout(() => this.playTone(note.freq, note.duration, 'sine', 0.3), index * 150);
        });
    }

    playButtonClickSound() {
        this.playTone(600, 0.08, 'square', 0.15);
    }

    playHintSound() {
        // 提示音效 - 神秘的音调
        this.playTone(880, 0.15, 'triangle', 0.2);
        setTimeout(() => this.playTone(1108.73, 0.15, 'triangle', 0.15), 150);
    }

    playShuffleSound() {
        // 洗牌音效 - 快速的音符序列
        for (let i = 0; i < 8; i++) {
            const freq = 400 + Math.random() * 400;
            setTimeout(() => this.playTone(freq, 0.05, 'sawtooth', 0.1), i * 30);
        }
    }

    isAdjacentTiles(row1, col1, row2, col2) {
        // 检查两个格子是否相邻（水平或垂直相邻，不包括对角线）
        const rowDiff = Math.abs(row1 - row2);
        const colDiff = Math.abs(col1 - col2);

        // 相邻的条件：
        // 1. 同一行且列相差1 (水平相邻)
        // 2. 同一列且行相差1 (垂直相邻)
        return (rowDiff === 0 && colDiff === 1) || (rowDiff === 1 && colDiff === 0);
    }

    showConnectionLine(tile1, tile2) {
        const path = this.findPath(tile1.row, tile1.col, tile2.row, tile2.col);
        if (!path) return;

        // 检查是否为相邻格子（直接连接且只有2个点）
        if (this.isAdjacentTiles(tile1.row, tile1.col, tile2.row, tile2.col)) {
            console.log('相邻格子匹配，不显示连线');
            return;
        }

        // 避免重复连线，先清理之前可能存在的连线
        const existingLines = this.gameBoard.querySelectorAll('.connection-line');
        existingLines.forEach(line => line.remove());

        const gameBoard = this.gameBoard;
        const tileSize = this.getTileSize();
        const gap = parseInt(window.getComputedStyle(gameBoard).gap) || 6;
        const boardPadding = 20; // 游戏板内边距

        // 根据格子大小计算连线粗细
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

        // 简化的连线绘制：只绘制实际的路径段
        for (let i = 0; i < path.length - 1; i++) {
            const [row1, col1] = path[i];
            const [row2, col2] = path[i + 1];

            const segment = document.createElement('div');
            segment.className = 'connection-segment';

            // 计算格子中心位置（相对于扩展区域）
            const centerX1 = boardPadding + (col1 - 1) * (tileSize + gap) + tileSize / 2;
            const centerY1 = boardPadding + (row1 - 1) * (tileSize + gap) + tileSize / 2;
            const centerX2 = boardPadding + (col2 - 1) * (tileSize + gap) + tileSize / 2;
            const centerY2 = boardPadding + (row2 - 1) * (tileSize + gap) + tileSize / 2;

            if (row1 === row2) {
                // 水平线段
                segment.classList.add('connection-horizontal');
                let minX = Math.min(centerX1, centerX2);
                let maxX = Math.max(centerX1, centerX2);

                // 处理边界扩展：如果连线涉及边界位置，延伸连线
                if (col1 === 0 || col2 === 0) {
                    minX = Math.min(minX, boardPadding / 2);
                }
                if (col1 === this.cols + 1 || col2 === this.cols + 1) {
                    maxX = Math.max(maxX, boardPadding + this.cols * (tileSize + gap) + boardPadding / 2);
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

                // 处理边界扩展：如果连线涉及边界位置，延伸连线
                if (row1 === 0 || row2 === 0) {
                    minY = Math.min(minY, boardPadding / 2);
                }
                if (row1 === this.rows + 1 || row2 === this.rows + 1) {
                    maxY = Math.max(maxY, boardPadding + this.rows * (tileSize + gap) + boardPadding / 2);
                }

                segment.style.left = `${centerX1 - lineThickness / 2}px`;
                segment.style.top = `${minY}px`;
                segment.style.width = `${lineThickness}px`;
                segment.style.height = `${maxY - minY}px`;
            }

            connectionLine.appendChild(segment);
        }

        // 0.8秒后移除连线
        setTimeout(() => {
            if (connectionLine.parentNode) {
                connectionLine.parentNode.removeChild(connectionLine);
            }
        }, 50);
    }

    getTileSize() {
        const tile = this.gameBoard.querySelector('.tile');
        if (tile) {
            return tile.offsetWidth;
        }
        return 50; // 默认尺寸
    }

    showMatchEffect(tile1, tile2) {
        const createParticle = (tile) => {
            const rect = tile.getBoundingClientRect();
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                left: ${rect.left + rect.width/2}px;
                top: ${rect.top + rect.height/2}px;
                width: 6px;
                height: 6px;
                background: #ffd700;
                border-radius: 50%;
                pointer-events: none;
                z-index: 1000;
                animation: particleFloat 0.8s ease-out forwards;
            `;

            document.body.appendChild(particle);

            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 800);
        };

        for (let i = 0; i < 6; i++) {
            setTimeout(() => {
                createParticle(tile1);
                createParticle(tile2);
            }, i * 50);
        }

        if (!document.querySelector('#particleStyle')) {
            const style = document.createElement('style');
            style.id = 'particleStyle';
            style.textContent = `
                @keyframes particleFloat {
                    0% {
                        transform: translate(0, 0) scale(1);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) scale(0);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new LianliankanGame();
});