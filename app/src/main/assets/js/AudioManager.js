// 音效管理器
class AudioManager {
    constructor() {
        this.audioEnabled = true;
        this.audioContext = null;
        // 音效类型开关
        this.clickSoundEnabled = true;
        this.matchSoundEnabled = true;
        this.gameSoundEnabled = true;
        this.buttonSoundEnabled = true;
        // 音量控制 (0-1)
        this.volume = 0.5;
        // 当前音效预设
        this.currentPreset = 'default';

        this.loadAudioSettings();
        this.initAudioSystem();
    }

    // 音效预设配置
    static presets = {
        'default': {
            name: '默认音效',
            description: '标准的8bit游戏音效',
            click: { frequency: 800, duration: 0.1, type: 'square', volume: 0.2 },
            match: [
                { frequency: 523.25, duration: 0.15, type: 'sine', volume: 0.25, delay: 0 },
                { frequency: 659.25, duration: 0.15, type: 'sine', volume: 0.25, delay: 50 },
                { frequency: 783.99, duration: 0.12, type: 'sine', volume: 0.2, delay: 100 }
            ],
            error: { frequency: 200, duration: 0.3, type: 'sawtooth', volume: 0.2 },
            button: { frequency: 600, duration: 0.08, type: 'square', volume: 0.15 }
        },
        'gentle': {
            name: '柔和音效',
            description: '温柔舒缓的音效',
            click: { frequency: 600, duration: 0.15, type: 'sine', volume: 0.15 },
            match: [
                { frequency: 440, duration: 0.2, type: 'sine', volume: 0.2, delay: 0 },
                { frequency: 554.37, duration: 0.2, type: 'sine', volume: 0.18, delay: 80 },
                { frequency: 659.25, duration: 0.18, type: 'sine', volume: 0.15, delay: 160 }
            ],
            error: { frequency: 180, duration: 0.25, type: 'sine', volume: 0.15 },
            button: { frequency: 500, duration: 0.1, type: 'sine', volume: 0.12 }
        },
        'energetic': {
            name: '活力音效',
            description: '明快有力的音效',
            click: { frequency: 1000, duration: 0.08, type: 'square', volume: 0.25 },
            match: [
                { frequency: 659.25, duration: 0.12, type: 'square', volume: 0.3, delay: 0 },
                { frequency: 783.99, duration: 0.12, type: 'square', volume: 0.28, delay: 40 },
                { frequency: 987.77, duration: 0.1, type: 'square', volume: 0.25, delay: 80 }
            ],
            error: { frequency: 150, duration: 0.2, type: 'square', volume: 0.25 },
            button: { frequency: 800, duration: 0.06, type: 'square', volume: 0.2 }
        },
        'retro': {
            name: '复古音效',
            description: '经典街机游戏风格',
            click: { frequency: 440, duration: 0.12, type: 'triangle', volume: 0.18 },
            match: [
                { frequency: 329.63, duration: 0.18, type: 'triangle', volume: 0.22, delay: 0 },
                { frequency: 523.25, duration: 0.18, type: 'triangle', volume: 0.2, delay: 60 },
                { frequency: 659.25, duration: 0.15, type: 'triangle', volume: 0.18, delay: 120 }
            ],
            error: { frequency: 110, duration: 0.35, type: 'triangle', volume: 0.18 },
            button: { frequency: 392, duration: 0.1, type: 'triangle', volume: 0.15 }
        },
        'electronic': {
            name: '电子音效',
            description: '现代电子音乐风格',
            click: { frequency: 1200, duration: 0.05, type: 'sawtooth', volume: 0.15 },
            match: [
                { frequency: 880, duration: 0.1, type: 'sawtooth', volume: 0.2, delay: 0 },
                { frequency: 1108.73, duration: 0.1, type: 'sawtooth', volume: 0.18, delay: 35 },
                { frequency: 1318.51, duration: 0.08, type: 'sawtooth', volume: 0.15, delay: 70 }
            ],
            error: { frequency: 220, duration: 0.2, type: 'sawtooth', volume: 0.2 },
            button: { frequency: 1000, duration: 0.05, type: 'sawtooth', volume: 0.12 }
        },
        'minimal': {
            name: '简约音效',
            description: '极简主义设计',
            click: { frequency: 700, duration: 0.06, type: 'sine', volume: 0.12 },
            match: [
                { frequency: 523.25, duration: 0.1, type: 'sine', volume: 0.15, delay: 0 },
                { frequency: 659.25, duration: 0.08, type: 'sine', volume: 0.12, delay: 30 }
            ],
            error: { frequency: 200, duration: 0.15, type: 'sine', volume: 0.12 },
            button: { frequency: 600, duration: 0.05, type: 'sine', volume: 0.1 }
        }
    };

    loadAudioSettings() {
        // 从localStorage加载音效设置
        const savedSetting = localStorage.getItem('audioEnabled');
        if (savedSetting !== null) {
            this.audioEnabled = savedSetting === 'true';
        }

        // 加载音效类型开关
        const clickSound = localStorage.getItem('clickSoundEnabled');
        if (clickSound !== null) {
            this.clickSoundEnabled = clickSound === 'true';
        }

        const matchSound = localStorage.getItem('matchSoundEnabled');
        if (matchSound !== null) {
            this.matchSoundEnabled = matchSound === 'true';
        }

        const gameSound = localStorage.getItem('gameSoundEnabled');
        if (gameSound !== null) {
            this.gameSoundEnabled = gameSound === 'true';
        }

        const buttonSound = localStorage.getItem('buttonSoundEnabled');
        if (buttonSound !== null) {
            this.buttonSoundEnabled = buttonSound === 'true';
        }

        // 加载音量
        const savedVolume = localStorage.getItem('audioVolume');
        if (savedVolume !== null) {
            this.volume = parseFloat(savedVolume);
        }

        // 加载音效预设
        const savedPreset = localStorage.getItem('audioPreset');
        if (savedPreset !== null && AudioManager.presets[savedPreset]) {
            this.currentPreset = savedPreset;
        }
    }

    // 获取所有预设列表
    getPresets() {
        return Object.keys(AudioManager.presets).map(key => ({
            id: key,
            ...AudioManager.presets[key]
        }));
    }

    // 应用音效预设
    applyPreset(presetId) {
        if (AudioManager.presets[presetId]) {
            this.currentPreset = presetId;
            localStorage.setItem('audioPreset', presetId);
        }
    }

    // 获取当前预设配置
    getCurrentPresetConfig() {
        return AudioManager.presets[this.currentPreset] || AudioManager.presets['default'];
    }

    initAudioSystem() {
        // 尝试初始化音频上下文
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Audio context not supported');
            this.audioEnabled = false;
        }
    }

    addAudioToggle(parentElement) {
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

        parentElement.appendChild(audioToggle);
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

            // 应用全局音量控制
            const adjustedVolume = volume * this.volume;
            gainNode.gain.setValueAtTime(adjustedVolume, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            // 静音处理
        }
    }

    playClickSound() {
        if (!this.clickSoundEnabled) return;
        const preset = this.getCurrentPresetConfig();
        const config = preset.click;
        this.playTone(config.frequency, config.duration, config.type, config.volume);
    }

    playMatchSound() {
        if (!this.matchSoundEnabled) return;
        const preset = this.getCurrentPresetConfig();
        const matchConfig = preset.match;

        // 播放匹配音效序列
        matchConfig.forEach(config => {
            setTimeout(() =>
                this.playTone(config.frequency, config.duration, config.type, config.volume),
                config.delay
            );
        });
    }

    playErrorSound() {
        if (!this.clickSoundEnabled) return;
        const preset = this.getCurrentPresetConfig();
        const config = preset.error;
        this.playTone(config.frequency, config.duration, config.type, config.volume);
    }

    playGameStartSound() {
        if (!this.gameSoundEnabled) return;
        // 游戏开始音效 - 上升的音阶
        const notes = [261.63, 293.66, 329.63, 349.23, 392.00]; // C D E F G
        notes.forEach((freq, index) => {
            setTimeout(() => this.playTone(freq, 0.15, 'sine', 0.25), index * 100);
        });
    }

    playLevelCompleteSound() {
        if (!this.gameSoundEnabled) return;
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
        if (!this.buttonSoundEnabled) return;
        const preset = this.getCurrentPresetConfig();
        const config = preset.button;
        this.playTone(config.frequency, config.duration, config.type, config.volume);
    }

    playHintSound() {
        if (!this.buttonSoundEnabled) return;
        // 提示音效 - 神秘的音调
        this.playTone(880, 0.15, 'triangle', 0.2);
        setTimeout(() => this.playTone(1108.73, 0.15, 'triangle', 0.15), 150);
    }

    playShuffleSound() {
        if (!this.buttonSoundEnabled) return;
        // 洗牌音效 - 快速的音符序列
        for (let i = 0; i < 8; i++) {
            const freq = 400 + Math.random() * 400;
            setTimeout(() => this.playTone(freq, 0.05, 'sawtooth', 0.1), i * 30);
        }
    }
}