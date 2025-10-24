// 游戏状态管理器
class GameState {
    constructor() {
        // 基础游戏状态
        this.board = [];
        this.selectedTiles = [];
        this.score = 0;
        this.time = 0;
        this.level = 1;
        this.hintCount = 3;
        this.shuffleCount = 3;

        // 通用游戏状态（保持向后兼容）
        this.gameStarted = false;
        this.gamePaused = false;
        this.levelCompleted = false;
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

        // 游戏模式
        this.gameMode = null; // 'adventure' 或 'custom'
        this.showingModeSelection = true;

        // 动态关卡生成系统
        this.currentAdventureLevel = 1;
        this.maxCompletedLevel = 0;
        this.levelConfigCache = {};

        // 游戏设置
        this.currentTheme = 'fruits';
        this.currentGridSize = 'auto';
        this.currentDifficulty = 'medium';
        this.currentArrangement = 'moderate';
        this.customRows = 4;
        this.customCols = 6;
        this.rows = 0;
        this.cols = 0;

        // 初始化闯关进度
        this.initAdventureProgress();
    }

    // 初始化闯关进度
    initAdventureProgress() {
        this.adventureProgress = {
            maxCompletedLevel: 0,
            totalScore: 0,
            levelRecords: {},
            playTime: 0,
            achievements: []
        };
        this.loadAdventureProgress();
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

    // 完全终止当前游戏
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

        console.log('当前游戏已完全终止，所有状态已清理');
    }

    // 加载闯关进度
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

    // 保存闯关进度
    saveAdventureProgress() {
        try {
            localStorage.setItem('lianliankan_adventure_progress', JSON.stringify(this.adventureProgress));
            console.log('保存闯关进度:', this.adventureProgress);
        } catch (error) {
            console.warn('保存闯关进度失败:', error);
        }
    }

    // 记录关卡开始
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

    // 记录关卡完成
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

    // 检查成就
    checkAchievements(levelNumber, score, timeRemaining) {
        const achievements = this.adventureProgress.achievements;
        const newAchievements = [];

        // 检查各种成就
        if (levelNumber === 1 && !achievements.includes('first_victory')) {
            newAchievements.push('first_victory');
            achievements.push('first_victory');
        }

        if (levelNumber >= 5 && !achievements.includes('level_5')) {
            newAchievements.push('level_5');
            achievements.push('level_5');
        }

        if (levelNumber >= 10 && !achievements.includes('level_10')) {
            newAchievements.push('level_10');
            achievements.push('level_10');
        }

        if (score >= 1000 && !achievements.includes('high_score_1000')) {
            newAchievements.push('high_score_1000');
            achievements.push('high_score_1000');
        }

        if (timeRemaining >= 60 && !achievements.includes('time_master')) {
            newAchievements.push('time_master');
            achievements.push('time_master');
        }

        // 显示新获得的成就
        if (newAchievements.length > 0) {
            this.showNewAchievements(newAchievements);
        }
    }

    // 显示新成就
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
            Utils.showTemporaryMessage(`🎖️ 获得成就：${name}`, 3000);
        });
    }

    // 获取进度摘要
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

    // 计算游戏时间
    calculateGameTime() {
        let rows, cols;

        // 处理自定义模式
        if (this.currentGridSize === 'custom') {
            rows = this.customRows;
            cols = this.customCols;
        }
        // 处理自适应模式 - 使用实际的rows和cols
        else if (this.currentGridSize === 'auto') {
            // 如果已经有实际的rows和cols值，使用它们
            if (this.rows > 0 && this.cols > 0) {
                rows = this.rows;
                cols = this.cols;
            } else {
                // 否则根据屏幕大小设置默认值
                const isMobile = window.innerWidth < 768;
                rows = isMobile ? 4 : 6;
                cols = isMobile ? 6 : 8;
            }
        }
        // 其他预设尺寸
        else {
            const gridSize = GameConfig.gridSizes[this.currentGridSize];
            if (gridSize) {
                rows = gridSize.rows;
                cols = gridSize.cols;
            } else {
                // 默认使用中等尺寸
                rows = 5;
                cols = 6;
            }
        }

        const totalTiles = rows * cols;
        const difficulty = GameConfig.difficultyLevels[this.currentDifficulty] || GameConfig.difficultyLevels['medium'];

        // 基础时间计算：每对格子分配基础时间
        const basePairTime = 5.6; // 每对格子的基础时间（秒）
        const baseTime = (totalTiles / 2) * basePairTime;
        const adjustedTime = Math.round(baseTime * difficulty.timeMultiplier);

        console.log(`动态时间计算: ${rows}×${cols}=${totalTiles}格子, 难度${this.currentDifficulty}(×${difficulty.timeMultiplier}), 基础${baseTime.toFixed(1)}秒→调整后${adjustedTime}秒, 最终${Math.max(60, adjustedTime)}秒`);

        return Math.max(60, adjustedTime); // 最少60秒
    }
}