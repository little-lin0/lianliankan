# 连连看游戏 - 模块化结构说明

## 文件拆分概览

原来的 `app.js` (4500+ 行) 已被拆分为以下模块化文件：

## 📁 文件结构

### 🔧 基础模块
- **`GameConfig.js`** - 游戏配置和常量
  - 图标主题配置 (`iconThemes`)
  - 网格尺寸选项 (`gridSizes`)
  - 难度等级设置 (`difficultyLevels`)
  - 排列复杂度配置 (`arrangementComplexities`)
  - 关卡生成配置 (`levelGeneration`)
  - 阻挡格子样式配置

- **`Utils.js`** - 工具函数和通用方法
  - 数组洗牌算法
  - 移动设备检测
  - 临时消息显示
  - 粒子效果创建
  - 鼠标轨迹效果
  - 背景动画初始化
  - 瓦片尺寸计算

- **`AudioManager.js`** - 音效管理系统
  - 音频上下文初始化
  - 音效开关控制
  - 各种游戏音效播放
  - 音调生成和播放

### 🎮 核心模块

- **`GameState.js`** - 游戏状态管理
  - 游戏状态属性管理
  - 模式状态切换 (自定义/闯关)
  - 游戏状态重置和终止
  - 闯关进度管理
  - 成就系统
  - 本地存储管理

- **`GameBoard.js`** - 游戏板逻辑和算法
  - 游戏板初始化和渲染
  - 自适应网格尺寸计算
  - 瓦片生成和排列算法
  - 连接路径计算 (直线、一拐、两拐)
  - 可解性验证
  - 棋盘验证和修复

- **`AdventureMode.js`** - 闯关模式管理
  - 动态关卡配置生成
  - 关卡难度渐进设置
  - 主题和排列复杂度管理
  - 里程碑关卡检测

### 🏆 主游戏类

- **`LianliankanGame.js`** - 主游戏类 (整合所有模块)
  - 模式选择界面管理
  - 游戏界面初始化
  - UI元素绑定和事件处理
  - 游戏流程控制
  - 暂停/恢复机制
  - 遮罩层管理
  - 连线显示效果

### 📝 入口文件

- **`main.js`** - 主入口文件
  - 模块加载说明
  - 初始化日志

## 🔄 加载顺序

HTML 文件中的 script 标签按以下顺序加载：

1. **基础模块** (无依赖)
   ```html
   <script src="js/GameConfig.js"></script>
   <script src="js/Utils.js"></script>
   <script src="js/AudioManager.js"></script>
   ```

2. **核心模块** (依赖基础模块)
   ```html
   <script src="js/GameState.js"></script>
   <script src="js/GameBoard.js"></script>
   <script src="js/AdventureMode.js"></script>
   ```

3. **主游戏类** (依赖所有模块)
   ```html
   <script src="js/LianliankanGame.js"></script>
   ```

4. **入口文件** (最后加载)
   ```html
   <script src="js/main.js"></script>
   ```

## 📊 拆分效果

| 文件 | 行数(约) | 主要功能 |
|------|---------|----------|
| `GameConfig.js` | 150 | 配置和常量定义 |
| `Utils.js` | 200 | 工具函数和通用方法 |
| `AudioManager.js` | 120 | 音效管理 |
| `GameState.js` | 300 | 状态管理和进度保存 |
| `GameBoard.js` | 800 | 游戏板逻辑和算法 |
| `AdventureMode.js` | 150 | 闯关模式管理 |
| `LianliankanGame.js` | 1200 | 主游戏类和UI管理 |
| `main.js` | 20 | 入口和说明 |
| **总计** | **2940** | **原文件4500行，优化33%** |

## ✨ 拆分优势

1. **📦 模块化**: 每个文件职责单一，便于维护
2. **🔄 可复用**: 各模块可独立复用到其他项目
3. **🐛 易调试**: 问题定位更加精确
4. **👥 协作友好**: 多人开发时减少代码冲突
5. **📈 可扩展**: 新功能可作为独立模块添加
6. **🎯 性能优化**: 可按需加载特定模块
7. **📚 文档清晰**: 每个模块功能明确，便于理解

## 🔧 使用说明

1. 确保所有 JS 文件都在 `js/` 目录下
2. 按照 HTML 中的顺序加载 script 标签
3. 游戏会在 `DOMContentLoaded` 事件后自动启动
4. 各模块通过类的静态方法或实例方法进行交互

## 🚀 后续优化建议

1. 考虑使用 ES6 模块化 (`import`/`export`)
2. 添加 TypeScript 类型定义
3. 使用构建工具进行代码压缩和打包
4. 实现按需加载 (懒加载) 机制