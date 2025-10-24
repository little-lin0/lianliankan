// 主页 - 模式选择功能
class HomePage {
    constructor() {
        this.gameState = new GameState();
        this.backgroundManager = new BackgroundManager();
        this.audioManager = new AudioManager();
        this.initializeHomePage();
        this.initBackgroundAnimations();
        this.initBackgroundModal();
        this.initAudioModal();
    }

    initializeHomePage() {
        // 获取页面元素
        this.adventureModeBtn = document.getElementById('adventureModeBtn');
        this.customModeBtn = document.getElementById('customModeBtn');
        this.adventureProgressElement = document.getElementById('adventureProgress');

        // 绑定按钮事件
        this.adventureModeBtn.addEventListener('click', () => {
            this.navigateToMode('adventure');
        });

        this.customModeBtn.addEventListener('click', () => {
            this.navigateToMode('custom');
        });

        // 显示闯关模式进度
        this.updateAdventureProgress();

        // 绑定设置按钮
        const backgroundSettingsBtn = document.getElementById('backgroundSettingsBtn');
        if (backgroundSettingsBtn) {
            backgroundSettingsBtn.addEventListener('click', () => {
                console.log('Background button clicked');
                this.showBackgroundModal();
            });
        } else {
            console.error('backgroundSettingsBtn not found');
        }

        const audioSettingsBtn = document.getElementById('audioSettingsBtn');
        if (audioSettingsBtn) {
            audioSettingsBtn.addEventListener('click', () => {
                console.log('Audio button clicked');
                this.showAudioModal();
            });
        } else {
            console.error('audioSettingsBtn not found');
        }
    }

    navigateToMode(mode) {
        // 页面跳转到对应的模式页面
        if (mode === 'adventure') {
            window.location.href = 'adventure.html';
        } else if (mode === 'custom') {
            window.location.href = 'custom.html';
        }
    }

    updateAdventureProgress() {
        // 显示闯关模式的进度信息
        const progress = this.gameState.getProgressSummary();

        if (progress.maxLevel > 0) {
            const progressText = `当前进度: 第${progress.maxLevel}关<br>总分: ${progress.totalScore}分<br>成就: ${progress.achievements}个`;
            this.adventureProgressElement.innerHTML = progressText;
            this.adventureModeBtn.textContent = `继续闯关 (第${this.gameState.currentAdventureLevel}关)`;
        } else {
            this.adventureProgressElement.innerHTML = '挑战不同难度的关卡<br>逐步提升你的技能';
            this.adventureModeBtn.textContent = '开始闯关';
        }
    }

    initBackgroundAnimations() {
        Utils.initBackgroundAnimations();
    }

    // 初始化背景设置弹框
    initBackgroundModal() {
        this.backgroundModal = document.getElementById('backgroundModal');
        if (!this.backgroundModal) {
            console.error('backgroundModal not found');
            return;
        }

        const closeBtn = document.getElementById('backgroundCloseBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideBackgroundModal());
        }

        // 点击背景关闭
        this.backgroundModal.addEventListener('click', (e) => {
            if (e.target === this.backgroundModal) {
                this.hideBackgroundModal();
            }
        });

        // 初始化Tab切换
        const tabs = document.querySelectorAll('.background-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                this.switchBackgroundTab(tabName);
            });
        });

        // 填充背景选项
        this.populateBackgroundOptions();

        // 自定义上传和重置按钮
        const uploadBtn = document.getElementById('uploadBackgroundBtn');
        if (uploadBtn) {
            uploadBtn.addEventListener('click', async () => {
                try {
                    await this.backgroundManager.uploadCustomBackground();
                    this.applyBackgroundToHomePage();
                } catch (error) {
                    alert('上传失败: ' + error.message);
                }
            });
        }

        const resetBtn = document.getElementById('resetBackgroundBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.backgroundManager.resetBackground();
                this.applyBackgroundToHomePage();
            });
        }
    }

    // 填充背景选项
    populateBackgroundOptions() {
        const backgrounds = this.backgroundManager.getPresetBackgrounds();
        const categories = ['game', 'animated', 'classic', 'image'];

        categories.forEach(category => {
            const tabPane = document.getElementById(`${category}Tab`);
            const grid = document.createElement('div');
            grid.className = 'background-grid';

            backgrounds
                .filter(bg => bg.category === category)
                .forEach(bg => {
                    const option = document.createElement('div');
                    option.className = 'background-option';
                    option.style.background = bg.value;

                    const label = document.createElement('div');
                    label.className = 'background-label';
                    label.textContent = bg.name;
                    option.appendChild(label);

                    option.addEventListener('click', () => {
                        this.backgroundManager.applyPresetBackground(bg.value, bg.id);
                        this.applyBackgroundToHomePage();
                    });

                    grid.appendChild(option);
                });

            tabPane.appendChild(grid);
        });
    }

    // 切换Tab
    switchBackgroundTab(tabName) {
        // 更新Tab按钮状态
        document.querySelectorAll('.background-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        // 更新Tab内容
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === `${tabName}Tab`);
        });
    }

    // 应用背景到首页
    applyBackgroundToHomePage() {
        const screen = document.getElementById('modeSelectionScreen');
        const bgInfo = this.backgroundManager.getCurrentBackgroundInfo();

        if (bgInfo.type === 'preset' && bgInfo.value) {
            screen.style.background = bgInfo.value;
            screen.style.backgroundSize = '';
            screen.style.backgroundPosition = '';
            screen.style.backgroundRepeat = '';
        } else if (bgInfo.type === 'custom' && bgInfo.value) {
            screen.style.background = `url(${bgInfo.value})`;
            screen.style.backgroundSize = 'cover';
            screen.style.backgroundPosition = 'center';
            screen.style.backgroundRepeat = 'no-repeat';
        } else {
            screen.style.background = 'linear-gradient(-45deg, #667eea, #764ba2, #f093fb, #f5576c, #4facfe, #00f2fe)';
        }
    }

    // 显示背景设置弹框
    showBackgroundModal() {
        console.log('showBackgroundModal called', this.backgroundModal);
        if (this.backgroundModal) {
            this.backgroundModal.classList.add('show');
        } else {
            console.error('backgroundModal is not initialized');
        }
    }

    // 隐藏背景设置弹框
    hideBackgroundModal() {
        if (this.backgroundModal) {
            this.backgroundModal.classList.remove('show');
        }
    }

    // 初始化音效设置弹框
    initAudioModal() {
        this.audioModal = document.getElementById('audioModal');
        if (!this.audioModal) {
            console.error('audioModal not found');
            return;
        }

        const closeBtn = document.getElementById('audioCloseBtn');
        const toggleBtn = document.getElementById('audioToggleBtn');
        const volumeSlider = document.getElementById('volumeSlider');
        const volumeValue = document.getElementById('volumeValue');

        // 音效类型按钮
        const clickSoundToggle = document.getElementById('clickSoundToggle');
        const matchSoundToggle = document.getElementById('matchSoundToggle');
        const gameSoundToggle = document.getElementById('gameSoundToggle');
        const buttonSoundToggle = document.getElementById('buttonSoundToggle');

        // 初始化音效状态
        this.updateAudioToggleButton();
        this.updateVolumeDisplay();
        this.updateAudioTypeToggles();
        this.initAudioPresets();

        // 关闭按钮
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideAudioModal());
        }

        // 点击背景关闭
        this.audioModal.addEventListener('click', (e) => {
            if (e.target === this.audioModal) {
                this.hideAudioModal();
            }
        });

        // 音效开关按钮
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                this.audioManager.audioEnabled = !this.audioManager.audioEnabled;
                this.updateAudioToggleButton();
                localStorage.setItem('audioEnabled', this.audioManager.audioEnabled);
            });
        }

        // 音量滑块
        if (volumeSlider && volumeValue) {
            volumeSlider.value = this.audioManager.volume * 100;
            volumeValue.textContent = Math.round(this.audioManager.volume * 100) + '%';

            volumeSlider.addEventListener('input', (e) => {
                const volume = parseInt(e.target.value) / 100;
                this.audioManager.volume = volume;
                volumeValue.textContent = e.target.value + '%';
                localStorage.setItem('audioVolume', volume);
            });
        }

        // 音效类型开关
        if (clickSoundToggle) {
            clickSoundToggle.addEventListener('click', () => {
                this.audioManager.clickSoundEnabled = !this.audioManager.clickSoundEnabled;
                this.updateAudioTypeToggles();
                localStorage.setItem('clickSoundEnabled', this.audioManager.clickSoundEnabled);
                this.audioManager.playButtonClickSound();
            });
        }

        if (matchSoundToggle) {
            matchSoundToggle.addEventListener('click', () => {
                this.audioManager.matchSoundEnabled = !this.audioManager.matchSoundEnabled;
                this.updateAudioTypeToggles();
                localStorage.setItem('matchSoundEnabled', this.audioManager.matchSoundEnabled);
                this.audioManager.playButtonClickSound();
            });
        }

        if (gameSoundToggle) {
            gameSoundToggle.addEventListener('click', () => {
                this.audioManager.gameSoundEnabled = !this.audioManager.gameSoundEnabled;
                this.updateAudioTypeToggles();
                localStorage.setItem('gameSoundEnabled', this.audioManager.gameSoundEnabled);
                this.audioManager.playButtonClickSound();
            });
        }

        if (buttonSoundToggle) {
            buttonSoundToggle.addEventListener('click', () => {
                this.audioManager.buttonSoundEnabled = !this.audioManager.buttonSoundEnabled;
                this.updateAudioTypeToggles();
                localStorage.setItem('buttonSoundEnabled', this.audioManager.buttonSoundEnabled);
                // 不播放音效，避免循环
            });
        }
    }

    // 更新音效开关按钮状态
    updateAudioToggleButton() {
        const toggleBtn = document.getElementById('audioToggleBtn');
        if (toggleBtn) {
            if (this.audioManager.audioEnabled) {
                toggleBtn.textContent = '🔊 已开启';
                toggleBtn.classList.remove('disabled');
            } else {
                toggleBtn.textContent = '🔇 已关闭';
                toggleBtn.classList.add('disabled');
            }
        }
    }

    // 更新音量显示
    updateVolumeDisplay() {
        const volumeSlider = document.getElementById('volumeSlider');
        const volumeValue = document.getElementById('volumeValue');
        if (volumeSlider && volumeValue) {
            volumeSlider.value = this.audioManager.volume * 100;
            volumeValue.textContent = Math.round(this.audioManager.volume * 100) + '%';
        }
    }

    // 更新音效类型开关状态
    updateAudioTypeToggles() {
        const clickSoundToggle = document.getElementById('clickSoundToggle');
        const matchSoundToggle = document.getElementById('matchSoundToggle');
        const gameSoundToggle = document.getElementById('gameSoundToggle');
        const buttonSoundToggle = document.getElementById('buttonSoundToggle');

        if (clickSoundToggle) {
            if (this.audioManager.clickSoundEnabled) {
                clickSoundToggle.textContent = '🔊 开启';
                clickSoundToggle.classList.remove('disabled');
            } else {
                clickSoundToggle.textContent = '🔇 关闭';
                clickSoundToggle.classList.add('disabled');
            }
        }

        if (matchSoundToggle) {
            if (this.audioManager.matchSoundEnabled) {
                matchSoundToggle.textContent = '🔊 开启';
                matchSoundToggle.classList.remove('disabled');
            } else {
                matchSoundToggle.textContent = '🔇 关闭';
                matchSoundToggle.classList.add('disabled');
            }
        }

        if (gameSoundToggle) {
            if (this.audioManager.gameSoundEnabled) {
                gameSoundToggle.textContent = '🔊 开启';
                gameSoundToggle.classList.remove('disabled');
            } else {
                gameSoundToggle.textContent = '🔇 关闭';
                gameSoundToggle.classList.add('disabled');
            }
        }

        if (buttonSoundToggle) {
            if (this.audioManager.buttonSoundEnabled) {
                buttonSoundToggle.textContent = '🔊 开启';
                buttonSoundToggle.classList.remove('disabled');
            } else {
                buttonSoundToggle.textContent = '🔇 关闭';
                buttonSoundToggle.classList.add('disabled');
            }
        }
    }

    // 显示音效设置弹框
    showAudioModal() {
        console.log('showAudioModal called', this.audioModal);
        if (this.audioModal) {
            this.audioModal.classList.add('show');
        } else {
            console.error('audioModal is not initialized');
        }
    }

    // 隐藏音效设置弹框
    hideAudioModal() {
        if (this.audioModal) {
            this.audioModal.classList.remove('show');
        }
    }

    // 初始化音效预设选择
    initAudioPresets() {
        const presetGrid = document.getElementById('audioPresetGrid');
        if (!presetGrid) return;

        const presets = this.audioManager.getPresets();
        const currentPreset = this.audioManager.currentPreset;

        presets.forEach(preset => {
            const presetCard = document.createElement('div');
            presetCard.className = 'audio-preset-card';
            if (preset.id === currentPreset) {
                presetCard.classList.add('active');
            }

            const presetName = document.createElement('div');
            presetName.className = 'audio-preset-name';
            presetName.textContent = preset.name;

            const presetDesc = document.createElement('div');
            presetDesc.className = 'audio-preset-desc';
            presetDesc.textContent = preset.description;

            const testBtn = document.createElement('button');
            testBtn.className = 'audio-preset-test-btn';
            testBtn.textContent = '试听';
            testBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                // 临时应用预设以试听
                const originalPreset = this.audioManager.currentPreset;
                this.audioManager.currentPreset = preset.id;
                this.audioManager.playMatchSound();
                this.audioManager.currentPreset = originalPreset;
            });

            presetCard.appendChild(presetName);
            presetCard.appendChild(presetDesc);
            presetCard.appendChild(testBtn);

            presetCard.addEventListener('click', () => {
                // 移除所有active状态
                document.querySelectorAll('.audio-preset-card').forEach(card => {
                    card.classList.remove('active');
                });
                // 添加当前active状态
                presetCard.classList.add('active');

                // 应用预设
                this.audioManager.applyPreset(preset.id);
                // 播放一个音效以反馈
                this.audioManager.playButtonClickSound();
            });

            presetGrid.appendChild(presetCard);
        });
    }
}

// 启动主页
document.addEventListener('DOMContentLoaded', () => {
    new HomePage();
});