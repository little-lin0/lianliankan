// 主入口文件 - 加载所有模块
// 模块加载顺序很重要，基础模块需要先加载

// 1. 首先加载配置和工具类
// GameConfig.js - 游戏配置
// Utils.js - 工具函数
// AudioManager.js - 音效管理

// 2. 然后加载核心状态管理
// GameState.js - 游戏状态管理

// 3. 再加载游戏逻辑模块
// GameBoard.js - 游戏板逻辑
// AdventureMode.js - 闯关模式

// 4. 最后加载主游戏类
// LianliankanGame.js - 主游戏类

// 所有模块都通过script标签在HTML中按顺序加载
// 这个文件主要用于文档说明和可能的初始化代码

console.log('连连看游戏模块化版本加载完成');
console.log('模块拆分说明:');
console.log('- GameConfig.js: 游戏配置和常量');
console.log('- Utils.js: 工具函数和通用方法');
console.log('- AudioManager.js: 音效管理');
console.log('- GameState.js: 游戏状态管理');
console.log('- GameBoard.js: 游戏板逻辑和算法');
console.log('- AdventureMode.js: 闯关模式管理');
console.log('- LianliankanGame.js: 主游戏类，整合所有模块');