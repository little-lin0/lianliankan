# 连连看 (Seesee)

一个基于 Android WebView 的连连看游戏应用。

## 项目简介

Seesee 是一款经典的连连看游戏 Android 应用，使用 WebView 技术加载本地 HTML/CSS/JavaScript 实现游戏界面和逻辑，提供流畅的游戏体验。

## 功能特性

- 📱 原生 Android 应用
- 🎮 基于 WebView 的游戏界面
- 🖼️ 支持自定义背景图片
- ⚡ 硬件加速优化，流畅运行
- 📦 本地资源加载，无需网络连接
- 🎯 支持文件选择器上传图片

## 技术栈

- **语言**: Java
- **最低 SDK**: Android 14 (API 34)
- **目标 SDK**: Android 15 (API 36)
- **编译 SDK**: Android 15 (API 36)
- **构建工具**: Gradle

## 项目结构

```
seesee/
├── app/
│   ├── src/
│   │   └── main/
│   │       ├── java/com/example/seesee/
│   │       │   └── MainActivity.java          # 主活动
│   │       ├── res/
│   │       │   └── layout/
│   │       │       └── activity_main.xml      # 主界面布局
│   │       ├── assets/
│   │       │   └── index.html                 # 游戏HTML文件
│   │       └── AndroidManifest.xml            # 应用配置
│   └── build.gradle                           # 应用级构建配置
├── build.gradle                               # 项目级构建配置
├── settings.gradle                            # 项目设置
└── README.md                                  # 项目说明文档
```

## 开发环境要求

- Android Studio Arctic Fox 或更高版本
- JDK 11 或更高版本
- Android SDK 34 或更高版本
- Gradle 8.0 或更高版本

## 快速开始

### 克隆项目

```bash
git clone <repository-url>
cd seesee
```

### 构建项目

#### 使用 Android Studio

1. 打开 Android Studio
2. 选择 `File` -> `Open`
3. 选择项目根目录
4. 等待 Gradle 同步完成
5. 点击 `Run` 按钮或按 `Shift + F10`

#### 使用命令行

```bash
# Windows
gradlew assembleDebug

# Linux/Mac
./gradlew assembleDebug
```

生成的 APK 文件将位于 `app/build/outputs/apk/debug/` 目录下，文件名格式为 `Seesee_yyyyMMdd_HHmm.apk`。

### 安装到设备

```bash
# Windows
gradlew installDebug

# Linux/Mac
./gradlew installDebug
```

## 权限说明

应用需要以下权限：

- `READ_EXTERNAL_STORAGE` (Android 12 及以下): 用于读取用户选择的背景图片
- `READ_MEDIA_IMAGES` (Android 13 及以上): 用于访问用户图片库

## 核心功能说明

### WebView 配置

- 启用 JavaScript 支持
- 启用 DOM 存储
- 启用文件访问权限
- 硬件加速渲染
- 自动调整页面布局

### 文件选择器

应用集成了文件选择器功能，允许用户：
- 从设备图库选择图片
- 作为游戏背景图片上传

### 性能优化

- 硬件加速层
- WebView 预渲染
- 缓存优化
- 图片自动加载

## 版本历史

- **v1.0** (2024)
  - 初始版本发布
  - 基础连连看游戏功能
  - 自定义背景图片支持

## 构建变体

### Debug

用于开发和测试的构建版本。

### Release

用于发布的优化版本（需要配置签名）。

## 开发指南

### 添加新功能

1. 修改 `app/src/main/assets/index.html` 添加前端逻辑
2. 如需原生功能，在 `MainActivity.java` 中添加代码
3. 更新 `AndroidManifest.xml` 添加必要的权限

### 调试

1. 在 Chrome 浏览器中访问 `chrome://inspect`
2. 连接设备并运行应用
3. 选择对应的 WebView 进行调试

## 常见问题

**Q: 为什么需要这么高的最低 SDK 版本？**
A: 项目配置为 minSdk 34，如需支持更低版本，可以修改 `app/build.gradle` 中的 `minSdk` 值。

**Q: 如何更换应用图标？**
A: 替换 `app/src/main/res/drawable/ic_launcher_foreground.xml` 文件。

**Q: 如何修改应用名称？**
A: 修改 `app/src/main/res/values/strings.xml` 中的 `app_name` 值。

## 许可证

本项目采用 MIT 许可证。详见 LICENSE 文件。

## 联系方式

如有问题或建议，请提交 Issue 或 Pull Request。

---

**注意**: 本项目仅供学习和娱乐使用。
