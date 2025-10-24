// 背景管理器
class BackgroundManager {
    constructor() {
        this.currentBackground = null;
        this.backgroundType = 'default'; // default, preset, custom
        this.presetBackgrounds = [
            // === 游戏风格渐变背景 ===
            {
                id: 'game1',
                name: '🎮 赛博朋克',
                value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                category: 'game'
            },
            {
                id: 'game2',
                name: '🎮 电玩霓虹',
                value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                category: 'game'
            },
            {
                id: 'game3',
                name: '🎮 森林冒险',
                value: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                category: 'game'
            },
            {
                id: 'game4',
                name: '🎮 烈焰战场',
                value: 'linear-gradient(135deg, #ee0979 0%, #ff6a00 100%)',
                category: 'game'
            },
            {
                id: 'game5',
                name: '🎮 海洋之心',
                value: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                category: 'game'
            },
            {
                id: 'game6',
                name: '🎮 极光幻境',
                value: 'linear-gradient(135deg, #2e3192 0%, #1bffff 100%)',
                category: 'game'
            },
            {
                id: 'game7',
                name: '🎮 暮光之城',
                value: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                category: 'game'
            },
            {
                id: 'game8',
                name: '🎮 星辰大海',
                value: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
                category: 'game'
            },
            {
                id: 'game9',
                name: '🎮 糖果乐园',
                value: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                category: 'game'
            },
            {
                id: 'game10',
                name: '🎮 魔法森林',
                value: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
                category: 'game'
            },

            // === 动画效果背景 ===
            {
                id: 'animated1',
                name: '✨ 彩虹流动',
                value: 'linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab)',
                isAnimated: true,
                animation: 'gradient-shift',
                category: 'animated'
            },
            {
                id: 'animated2',
                name: '✨ 极光舞动',
                value: 'linear-gradient(-45deg, #667eea, #764ba2, #f093fb, #4facfe)',
                isAnimated: true,
                animation: 'gradient-shift',
                category: 'animated'
            },
            {
                id: 'animated3',
                name: '✨ 日落余晖',
                value: 'linear-gradient(-45deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3)',
                isAnimated: true,
                animation: 'gradient-shift',
                category: 'animated'
            },
            {
                id: 'animated4',
                name: '✨ 梦幻星空',
                value: 'linear-gradient(-45deg, #ee0979, #ff6a00, #667eea, #764ba2)',
                isAnimated: true,
                animation: 'gradient-shift',
                category: 'animated'
            },
            {
                id: 'animated5',
                name: '✨ 绿野仙踪',
                value: 'linear-gradient(-45deg, #11998e, #38ef7d, #a8edea, #30cfd0)',
                isAnimated: true,
                animation: 'gradient-shift',
                category: 'animated'
            },

            // === 经典渐变 ===
            {
                id: 'gradient1',
                name: '🌈 蓝紫渐变',
                value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                category: 'classic'
            },
            {
                id: 'gradient2',
                name: '🌈 粉橙渐变',
                value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                category: 'classic'
            },
            {
                id: 'gradient3',
                name: '🌈 绿蓝渐变',
                value: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                category: 'classic'
            },
            {
                id: 'gradient4',
                name: '🌈 黄橙渐变',
                value: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                category: 'classic'
            },

            // === 纯色背景 ===
            {
                id: 'solid1',
                name: '⬜ 淡蓝',
                value: '#E3F2FD',
                category: 'solid'
            },
            {
                id: 'solid2',
                name: '⬜ 淡粉',
                value: '#FCE4EC',
                category: 'solid'
            },
            {
                id: 'solid3',
                name: '⬜ 淡绿',
                value: '#E8F5E9',
                category: 'solid'
            },
            {
                id: 'solid4',
                name: '⬜ 淡黄',
                value: '#FFFDE7',
                category: 'solid'
            },

            // === 精美图片背景 (使用渐变模拟图片效果) ===
            {
                id: 'image1',
                name: '🌸 樱花盛开',
                value: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
                category: 'image',
                description: '浪漫粉橙樱花渐变'
            },
            {
                id: 'image2',
                name: '🌊 深海漫游',
                value: 'linear-gradient(135deg, #0093E9 0%, #80D0C7 100%)',
                category: 'image',
                description: '清新海洋蓝绿渐变'
            },
            {
                id: 'image3',
                name: '🌅 日出东方',
                value: 'linear-gradient(135deg, #FA8BFF 0%, #2BD2FF 50%, #2BFF88 100%)',
                category: 'image',
                description: '多彩日出渐变'
            },
            {
                id: 'image4',
                name: '🍂 秋日枫叶',
                value: 'linear-gradient(135deg, #FFE53B 0%, #FF2525 100%)',
                category: 'image',
                description: '秋季金红渐变'
            },
            {
                id: 'image5',
                name: '🌌 星空银河',
                value: 'linear-gradient(135deg, #0F2027 0%, #203A43 50%, #2C5364 100%)',
                category: 'image',
                description: '深邃星空渐变'
            },
            {
                id: 'image6',
                name: '🌺 热带花园',
                value: 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)',
                category: 'image',
                description: '热情花园渐变'
            },
            {
                id: 'image7',
                name: '❄️ 冰雪世界',
                value: 'linear-gradient(135deg, #E0EAFC 0%, #CFDEF3 100%)',
                category: 'image',
                description: '纯净冰雪渐变'
            },
            {
                id: 'image8',
                name: '🌴 热带雨林',
                value: 'linear-gradient(135deg, #134E5E 0%, #71B280 100%)',
                category: 'image',
                description: '雨林绿色渐变'
            },
            {
                id: 'image9',
                name: '🎆 烟花绽放',
                value: 'linear-gradient(135deg, #FF3CAC 0%, #784BA0 50%, #2B86C5 100%)',
                category: 'image',
                description: '绚丽烟花渐变'
            },
            {
                id: 'image10',
                name: '🌄 山峦叠翠',
                value: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
                category: 'image',
                description: '山峦紫色渐变'
            }
        ];

        // 从本地存储加载背景设置
        this.loadBackgroundSettings();
    }

    // 加载背景设置
    loadBackgroundSettings() {
        try {
            const savedType = localStorage.getItem('backgroundType');
            const savedBackground = localStorage.getItem('customBackground');
            const savedBackgroundId = localStorage.getItem('backgroundId');

            console.log('加载背景设置:', { savedType, savedBackgroundId, savedBackgroundLength: savedBackground?.length });

            if (savedType === 'custom' && savedBackground) {
                console.log('应用自定义背景');
                this.backgroundType = 'custom';
                this.currentBackground = savedBackground;
                this.applyCustomBackgroundInternal(savedBackground);
            } else if (savedType === 'preset' && savedBackground) {
                console.log('应用预设背景:', savedBackground);
                this.backgroundType = 'preset';
                this.currentBackground = savedBackground;
                this.applyPresetBackgroundInternal(savedBackground, savedBackgroundId);
            } else {
                console.log('使用默认背景');
                // 不调用applyDefaultBackground，避免保存
                this.backgroundType = 'default';
                this.currentBackground = null;
            }
        } catch (error) {
            console.error('加载背景设置失败:', error);
            this.backgroundType = 'default';
            this.currentBackground = null;
        }
    }

    // 保存背景设置
    saveBackgroundSettings(backgroundId) {
        try {
            console.log('保存背景设置:', { type: this.backgroundType, hasBackground: !!this.currentBackground, id: backgroundId });
            localStorage.setItem('backgroundType', this.backgroundType);
            if (this.currentBackground) {
                localStorage.setItem('customBackground', this.currentBackground);
                if (backgroundId) {
                    localStorage.setItem('backgroundId', backgroundId);
                }
            } else {
                // 清除旧的背景数据
                localStorage.removeItem('customBackground');
                localStorage.removeItem('backgroundId');
            }
        } catch (error) {
            console.error('保存背景设置失败:', error);
        }
    }

    // 应用默认背景
    applyDefaultBackground() {
        this.backgroundType = 'default';
        this.currentBackground = null;

        const gameContainer = document.getElementById('gameContainer');
        if (gameContainer) {
            gameContainer.style.background = '';
            gameContainer.classList.remove('custom-background');
        }

        // 清除localStorage中的背景设置
        localStorage.removeItem('backgroundType');
        localStorage.removeItem('customBackground');
        console.log('已清除背景设置，恢复默认');
    }

    // 内部方法：应用预设背景（不保存）
    applyPresetBackgroundInternal(backgroundValue, backgroundId) {
        const gameContainer = document.getElementById('gameContainer');
        if (gameContainer) {
            // 检查是否为图片背景（url格式）
            if (backgroundValue.startsWith('url(')) {
                gameContainer.style.background = backgroundValue;
                gameContainer.style.backgroundSize = 'cover';
                gameContainer.style.backgroundPosition = 'center';
                gameContainer.style.backgroundRepeat = 'no-repeat';
            } else {
                // 渐变或纯色背景
                gameContainer.style.background = backgroundValue;
                gameContainer.style.backgroundSize = '';
                gameContainer.style.backgroundPosition = '';
                gameContainer.style.backgroundRepeat = '';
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

    // 内部方法：应用自定义背景图片（不保存）
    applyCustomBackgroundInternal(imageDataUrl) {
        const gameContainer = document.getElementById('gameContainer');
        if (gameContainer) {
            gameContainer.style.background = `url(${imageDataUrl})`;
            gameContainer.style.backgroundSize = 'cover';
            gameContainer.style.backgroundPosition = 'center';
            gameContainer.style.backgroundRepeat = 'no-repeat';
            gameContainer.classList.add('custom-background');
        }
    }

    // 应用预设背景
    applyPresetBackground(backgroundValue, backgroundId) {
        this.backgroundType = 'preset';
        this.currentBackground = backgroundValue;
        this.applyPresetBackgroundInternal(backgroundValue, backgroundId);
        this.saveBackgroundSettings(backgroundId);
    }

    // 应用自定义背景图片
    applyCustomBackground(imageDataUrl) {
        this.backgroundType = 'custom';
        this.currentBackground = imageDataUrl;
        this.applyCustomBackgroundInternal(imageDataUrl);
        this.saveBackgroundSettings();
    }

    // 压缩图片
    compressImage(file, maxSizeMB = 2) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                const img = new Image();

                img.onload = () => {
                    // 创建canvas进行压缩
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');

                    // 计算合适的尺寸（限制最大边为2048px）
                    let width = img.width;
                    let height = img.height;
                    const maxDimension = 2048;

                    if (width > maxDimension || height > maxDimension) {
                        if (width > height) {
                            height = (height / width) * maxDimension;
                            width = maxDimension;
                        } else {
                            width = (width / height) * maxDimension;
                            height = maxDimension;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;

                    // 绘制图片到canvas
                    ctx.drawImage(img, 0, 0, width, height);

                    // 尝试不同的质量参数，找到合适的压缩率
                    let quality = 0.9;
                    const maxSizeBytes = maxSizeMB * 1024 * 1024;

                    const tryCompress = (q) => {
                        const compressedDataUrl = canvas.toDataURL('image/jpeg', q);
                        const sizeBytes = Math.round((compressedDataUrl.length - 'data:image/jpeg;base64,'.length) * 0.75);

                        console.log(`压缩质量: ${q}, 大小: ${(sizeBytes / 1024 / 1024).toFixed(2)}MB`);

                        if (sizeBytes <= maxSizeBytes || q <= 0.1) {
                            resolve({
                                dataUrl: compressedDataUrl,
                                originalSize: file.size,
                                compressedSize: sizeBytes,
                                quality: q
                            });
                        } else {
                            // 降低质量继续压缩
                            tryCompress(q - 0.1);
                        }
                    };

                    tryCompress(quality);
                };

                img.onerror = () => {
                    reject(new Error('无法加载图片，请选择有效的图片文件'));
                };

                img.src = e.target.result;
            };

            reader.onerror = () => {
                reject(new Error('读取文件失败'));
            };

            reader.readAsDataURL(file);
        });
    }

    // 打开文件选择器
    openFilePicker() {
        return new Promise((resolve, reject) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';

            input.onchange = async (event) => {
                const file = event.target.files[0];
                if (!file) {
                    reject(new Error('未选择文件'));
                    return;
                }

                try {
                    const targetSizeMB = 2; // 压缩后目标大小2MB

                    // 显示压缩提示
                    const originalSizeMB = (file.size / 1024 / 1024).toFixed(2);
                    console.log(`原始图片大小: ${originalSizeMB}MB`);

                    // 如果文件大于目标大小，进行压缩
                    if (file.size > targetSizeMB * 1024 * 1024) {
                        Utils.showTemporaryMessage(`正在压缩图片（${originalSizeMB}MB）...`, 2000);

                        const result = await this.compressImage(file, targetSizeMB);
                        const compressedSizeMB = (result.compressedSize / 1024 / 1024).toFixed(2);

                        console.log(`压缩完成: ${originalSizeMB}MB -> ${compressedSizeMB}MB (质量: ${(result.quality * 100).toFixed(0)}%)`);
                        Utils.showTemporaryMessage(`压缩完成: ${originalSizeMB}MB → ${compressedSizeMB}MB`, 2000);

                        resolve(result.dataUrl);
                    } else {
                        // 文件足够小，直接使用
                        const reader = new FileReader();
                        reader.onload = (e) => {
                            const img = new Image();
                            img.onload = () => {
                                resolve(e.target.result);
                            };
                            img.onerror = () => {
                                reject(new Error('无法加载图片，请选择有效的图片文件'));
                            };
                            img.src = e.target.result;
                        };
                        reader.onerror = () => {
                            reject(new Error('读取文件失败'));
                        };
                        reader.readAsDataURL(file);
                    }
                } catch (error) {
                    reject(error);
                }
            };

            input.click();
        });
    }

    // 上传自定义背景
    async uploadCustomBackground() {
        try {
            const imageDataUrl = await this.openFilePicker();
            this.applyCustomBackground(imageDataUrl);
            return true;
        } catch (error) {
            console.error('上传背景失败:', error);
            throw error;
        }
    }

    // 获取所有预设背景
    getPresetBackgrounds() {
        return this.presetBackgrounds;
    }

    // 获取当前背景信息
    getCurrentBackgroundInfo() {
        return {
            type: this.backgroundType,
            value: this.currentBackground
        };
    }

    // 重置背景
    resetBackground() {
        this.applyDefaultBackground();
    }
}
