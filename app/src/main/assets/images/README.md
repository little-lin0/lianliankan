# 连连看游戏背景图片说明

## 图片存放位置
将下载的背景图片放在此目录下：`app/src/main/assets/images/`

## 推荐图片来源（免费无版权）

### 1. Pixabay (https://pixabay.com/)
- 完全免费，无需注册
- 高质量图片资源
- 可商用

### 2. Unsplash (https://unsplash.com/)
- 免费高分辨率照片
- 专业摄影师作品
- 可商用

### 3. Pexels (https://pexels.com/)
- 免费素材图片
- 定期更新
- 可商用

## 推荐搜索关键词

### 自然风景类：
- `cherry blossoms` - 樱花盛开
- `ocean underwater coral` - 深海珊瑚
- `sunset sky gradient` - 日落渐变
- `autumn maple leaves` - 秋日枫叶
- `milky way galaxy` - 星空银河
- `tropical flowers garden` - 热带花园
- `winter snow landscape` - 冰雪世界
- `rainforest jungle` - 热带雨林
- `fireworks night sky` - 烟花夜空
- `mountain landscape purple` - 山峦叠翠

### 抽象/图案类：
- `colorful gradient abstract` - 彩色渐变
- `geometric pattern background` - 几何图案
- `watercolor texture` - 水彩纹理
- `bokeh light background` - 散景光效

## 图片规格建议

### 尺寸：
- 推荐：1920x1080px 或更高
- 最小：1280x720px
- 纵横比：16:9 或 4:3

### 格式：
- JPG（压缩后文件小）
- PNG（支持透明，但文件较大）
- WebP（现代格式，压缩率高）

### 文件大小：
- 建议单个图片 < 500KB
- 使用在线工具压缩：TinyPNG, Squoosh

## 命名规范

下载图片后，按以下格式重命名：

```
bg_<类别>_<编号>.jpg

示例：
bg_cherry_01.jpg       - 樱花背景1
bg_ocean_01.jpg        - 海洋背景1
bg_sunset_01.jpg       - 日落背景1
bg_autumn_01.jpg       - 秋天背景1
bg_galaxy_01.jpg       - 星空背景1
bg_tropical_01.jpg     - 热带背景1
bg_snow_01.jpg         - 雪景背景1
bg_forest_01.jpg       - 森林背景1
bg_fireworks_01.jpg    - 烟花背景1
bg_mountain_01.jpg     - 山峦背景1
```

## 如何添加到游戏中

### 步骤1：下载并放置图片
1. 从上述网站下载图片
2. 压缩图片（建议使用 TinyPNG）
3. 重命名并放到 `images` 文件夹

### 步骤2：更新 BackgroundManager.js

在 `BackgroundManager.js` 的 `presetBackgrounds` 数组中，将现有的渐变背景替换为真实图片路径：

```javascript
// 替换前（渐变）：
{
    id: 'image1',
    name: '🌸 樱花盛开',
    value: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    category: 'image',
    description: '浪漫粉橙樱花渐变'
}

// 替换后（真实图片）：
{
    id: 'image1',
    name: '🌸 樱花盛开',
    value: 'url(images/bg_cherry_01.jpg)',
    category: 'image',
    description: '浪漫樱花实景',
    isImage: true
}
```

### 步骤3：更新 applyPresetBackgroundInternal 方法

确保图片背景正确应用：

```javascript
applyPresetBackgroundInternal(backgroundValue, backgroundId) {
    const gameContainer = document.getElementById('gameContainer');
    if (gameContainer) {
        // 检查是否为图片背景
        if (backgroundValue.startsWith('url(')) {
            gameContainer.style.background = backgroundValue;
            gameContainer.style.backgroundSize = 'cover';
            gameContainer.style.backgroundPosition = 'center';
            gameContainer.style.backgroundRepeat = 'no-repeat';
        } else {
            gameContainer.style.background = backgroundValue;
        }

        gameContainer.classList.add('custom-background');

        // 检查是否为动画背景
        const bg = this.presetBackgrounds.find(b => b.id === backgroundId);
        if (bg && bg.isAnimated) {
            gameContainer.classList.add('animated-background');
        } else {
            gameContainer.classList.remove('animated-background');
        }
    }
}
```

## 注意事项

1. **版权问题**：确保从免费无版权网站下载
2. **文件大小**：压缩图片以减小APK体积
3. **测试**：在不同设备上测试显示效果
4. **备份**：保留原始高质量图片作为备份

## 当前状态

当前游戏使用 **CSS渐变** 模拟图片效果，可以正常使用。如需更真实的视觉效果，请按照上述步骤添加真实图片。
