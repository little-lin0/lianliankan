// 闯关模式管理器
class AdventureMode {
    constructor(gameState) {
        this.gameState = gameState;
    }

    // 动态生成关卡配置
    generateLevelConfig(levelNumber) {
        // 检查缓存，确保同一关卡配置一致
        if (this.gameState.levelConfigCache[levelNumber]) {
            return this.gameState.levelConfigCache[levelNumber];
        }

        const config = GameConfig.levelGeneration.baseConfig;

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
            // 15关后：大尺寸，使用确定性计算（避免随机性导致的布局问题）
            const baseRows = Math.min(7 + Math.floor((levelNumber - 15) / 5), config.maxRows);
            const baseCols = Math.min(8 + Math.floor((levelNumber - 15) / 4), config.maxCols);

            // 使用确定性变化（基于关卡编号，而不是随机数）
            const variation = (levelNumber % 3) - 1; // -1, 0, 或 1
            rows = Math.max(config.minRows, Math.min(config.maxRows, baseRows + variation));
            cols = Math.max(config.minCols, Math.min(config.maxCols, baseCols + variation));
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
        const themeNames = GameConfig.levelGeneration.levelNames[theme];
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
        this.gameState.levelConfigCache[levelNumber] = levelConfig;
        return levelConfig;
    }

    // 获取当前关卡配置
    getCurrentLevelConfig() {
        return this.generateLevelConfig(this.gameState.currentAdventureLevel);
    }

    // 设置闯关模式
    setupAdventureMode() {
        // 使用动态关卡生成系统
        const level = this.getCurrentLevelConfig();

        // 设置格子尺寸
        this.gameState.currentGridSize = 'custom';
        this.gameState.customRows = level.rows;
        this.gameState.customCols = level.cols;

        // 设置主题
        this.gameState.currentTheme = level.theme;

        // 设置难度
        this.gameState.currentDifficulty = level.difficulty;
        this.gameState.currentArrangement = level.arrangement;

        console.log(`加载关卡 ${this.gameState.currentAdventureLevel}: ${level.name}`);
    }

    // 检查是否是里程碑关卡
    isMilestone(levelNumber) {
        return levelNumber % 10 === 0;
    }

    // 获取下一关配置
    getNextLevelConfig() {
        return this.generateLevelConfig(this.gameState.currentAdventureLevel + 1);
    }

    // 前往下一关
    goToNextLevel() {
        this.gameState.currentAdventureLevel++;
        console.log(`进入第${this.gameState.currentAdventureLevel}关`);
    }
}