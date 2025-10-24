// 游戏配置和常量
class GameConfig {
    // 可选择的图标主题
    static iconThemes = {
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

    // 网格尺寸选项
    static gridSizes = {
        'small': { rows: 4, cols: 6, name: '小型 (4×6)' },
        'medium': { rows: 5, cols: 6, name: '中型 (5×6)' },
        'large': { rows: 6, cols: 8, name: '大型 (6×8)' },
        'xlarge': { rows: 8, cols: 10, name: '超大 (8×10)' },
        'auto': { rows: 0, cols: 0, name: '自适应' },
        'custom': { rows: 4, cols: 6, name: '自定义' }
    };

    // 难度设置（基础时间倍数、道具数量和排列复杂度）
    static difficultyLevels = {
        'easy': {
            timeMultiplier: 1.2,
            hints: 5,
            shuffles: 5,
            name: '简单',
            arrangementComplexity: 'simple'
        },
        'medium': {
            timeMultiplier: 0.8,
            hints: 3,
            shuffles: 3,
            name: '中等',
            arrangementComplexity: 'moderate'
        },
        'hard': {
            timeMultiplier: 0.6,
            hints: 2,
            shuffles: 2,
            name: '困难',
            arrangementComplexity: 'complex'
        },
        'expert': {
            timeMultiplier: 0.4,
            hints: 1,
            shuffles: 1,
            name: '专家',
            arrangementComplexity: 'nightmare'
        }
    };

    // 排列复杂度配置
    static arrangementComplexities = {
        'simple': {
            name: '简单排列',
            minPathLength: 1,
            maxPathLength: 2,
            blockingProbability: 0.1,
            clusteringFactor: 0.8,
            symmetryPreference: 0.7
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

    // 关卡生成配置
    static levelGeneration = {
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

    // 阻挡格子符号配置
    static getBlockedTileSymbol(theme) {
        const blockedSymbols = {
            'fruits': '🥀',
            'animals': '🦴',
            'shapes': '⬛',
            'faces': '💀',
            'sports': '🚫',
            'food': '🔥',
            'numbers': '❌'
        };
        return blockedSymbols[theme] || '⬛';
    }

    // 阻挡格子样式配置
    static getBlockedTileStyle(theme) {
        const blockStyles = {
            'fruits': {
                backgroundColor: '#8B4513',
                color: '#DEB887',
                border: '2px solid #654321'
            },
            'animals': {
                backgroundColor: '#2F2F2F',
                color: '#F5F5DC',
                border: '2px solid #4A4A4A'
            },
            'shapes': {
                backgroundColor: '#000000',
                color: '#FFFFFF',
                border: '2px solid #333333'
            },
            'faces': {
                backgroundColor: '#4B0082',
                color: '#FFD700',
                border: '2px solid #8A2BE2'
            },
            'sports': {
                backgroundColor: '#DC143C',
                color: '#FFFFFF',
                border: '2px solid #B22222'
            },
            'food': {
                backgroundColor: '#8B0000',
                color: '#FFA500',
                border: '2px solid #CD5C5C'
            },
            'numbers': {
                backgroundColor: '#696969',
                color: '#FF6347',
                border: '2px solid #A9A9A9'
            }
        };

        return blockStyles[theme] || {
            backgroundColor: '#333333',
            color: '#FFFFFF',
            border: '2px solid #666666'
        };
    }

    // 获取格子尺寸配置
    static getGridSizeConfig(size) {
        return GameConfig.gridSizes[size] || GameConfig.gridSizes['medium'];
    }

    // 获取难度配置
    static getDifficultyConfig(difficulty) {
        return GameConfig.difficultyLevels[difficulty] || GameConfig.difficultyLevels['medium'];
    }
}