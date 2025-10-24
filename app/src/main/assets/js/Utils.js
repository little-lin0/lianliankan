// 工具函数
class Utils {
    // 数组洗牌算法
    static shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    // 检测移动设备
    static isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               ('ontouchstart' in window) ||
               (navigator.maxTouchPoints > 0);
    }

    // 显示临时消息
    static showTemporaryMessage(message, duration = 2000) {
        // 创建临时消息元素
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            font-size: 1rem;
            font-weight: bold;
            z-index: 2000;
            animation: fadeInOut ${duration}ms ease-in-out;
        `;
        messageDiv.textContent = message;

        // 添加动画样式
        if (!document.querySelector('#tempMessageStyle')) {
            const style = document.createElement('style');
            style.id = 'tempMessageStyle';
            style.textContent = `
                @keyframes fadeInOut {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                    20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(messageDiv);

        // 自动移除
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, duration);
    }

    // 检查两个格子是否相邻
    static isAdjacentTiles(row1, col1, row2, col2) {
        const rowDiff = Math.abs(row1 - row2);
        const colDiff = Math.abs(col1 - col2);
        return (rowDiff === 0 && colDiff === 1) || (rowDiff === 1 && colDiff === 0);
    }

    // 创建粒子效果
    static createParticleEffect(element, particleCount = 6) {
        const createParticle = (tile) => {
            const rect = tile.getBoundingClientRect();
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                left: ${rect.left + rect.width/2}px;
                top: ${rect.top + rect.height/2}px;
                width: 6px;
                height: 6px;
                background: #ffd700;
                border-radius: 50%;
                pointer-events: none;
                z-index: 1000;
                animation: particleFloat 0.8s ease-out forwards;
            `;

            document.body.appendChild(particle);

            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 800);
        };

        for (let i = 0; i < particleCount; i++) {
            setTimeout(() => {
                createParticle(element);
            }, i * 50);
        }

        // 添加粒子动画样式
        if (!document.querySelector('#particleStyle')) {
            const style = document.createElement('style');
            style.id = 'particleStyle';
            style.textContent = `
                @keyframes particleFloat {
                    0% {
                        transform: translate(0, 0) scale(1);
                        opacity: 1;
                    }
                    100% {
                        transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) scale(0);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // 初始化鼠标轨迹效果
    static initMouseTrail() {
        let mouseTrail = [];
        const maxTrailLength = 5;

        document.addEventListener('mousemove', (e) => {
            // 创建跟随点
            const trail = document.createElement('div');
            trail.style.cssText = `
                position: fixed;
                left: ${e.clientX}px;
                top: ${e.clientY}px;
                width: 4px;
                height: 4px;
                background: rgba(255, 255, 255, 0.8);
                border-radius: 50%;
                pointer-events: none;
                z-index: 999;
                animation: trailFade 0.8s ease-out forwards;
            `;

            document.body.appendChild(trail);
            mouseTrail.push(trail);

            // 限制轨迹长度
            if (mouseTrail.length > maxTrailLength) {
                const oldTrail = mouseTrail.shift();
                if (oldTrail && oldTrail.parentNode) {
                    oldTrail.parentNode.removeChild(oldTrail);
                }
            }

            // 清理轨迹
            setTimeout(() => {
                if (trail && trail.parentNode) {
                    trail.parentNode.removeChild(trail);
                }
            }, 300);
        });

        // 添加轨迹动画样式
        if (!document.querySelector('#trailStyle')) {
            const style = document.createElement('style');
            style.id = 'trailStyle';
            style.textContent = `
                @keyframes trailFade {
                    0% {
                        opacity: 1;
                        transform: scale(1);
                    }
                    100% {
                        opacity: 0;
                        transform: scale(0);
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // 初始化背景粒子动画
    static initBackgroundAnimations() {
        // 创建背景粒子容器
        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'background-particles';
        document.body.appendChild(particlesContainer);

        // 创建粒子
        for (let i = 0; i < 15; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';

            // 随机设置粒子属性
            const size = Math.random() * 6 + 2; // 2-8px
            const animationDuration = Math.random() * 3 + 6; // 6-9s
            const delay = Math.random() * 8; // 0-8s
            const leftPosition = Math.random() * 100; // 0-100%

            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${leftPosition}%`;
            particle.style.animationDuration = `${animationDuration}s`;
            particle.style.animationDelay = `${delay}s`;

            particlesContainer.appendChild(particle);
        }

        // 添加鼠标跟随效果
        Utils.initMouseTrail();
    }

    // 动态计算瓦片尺寸
    static calculateTileSize(rows, cols, isMobile) {
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;

        // 根据设备类型调整预留空间
        let reservedHeight, widthRatio;
        if (isMobile) {
            reservedHeight = screenWidth > screenHeight ? 80 : 120;
            widthRatio = 0.98;
        } else {
            reservedHeight = 150;
            widthRatio = 0.95;
        }

        const availableWidth = screenWidth * widthRatio;
        const availableHeight = Math.max(200, screenHeight - reservedHeight);

        // 考虑游戏板的内边距和间距
        const boardPadding = isMobile ? 16 : 30;
        const gapSize = isMobile ? (screenWidth <= 480 ? 3 : 4) : 6;
        const totalGapWidth = (cols - 1) * gapSize;
        const totalGapHeight = (rows - 1) * gapSize;

        // 计算单个瓦片的最大可用尺寸
        const maxTileWidth = (availableWidth - boardPadding - totalGapWidth) / cols;
        const maxTileHeight = (availableHeight - boardPadding - totalGapHeight) / rows;

        // 取较小值保持正方形
        let tileSize = Math.min(maxTileWidth, maxTileHeight);

        // 设置合理的尺寸范围
        let minTileSize, maxTileSize;
        if (isMobile) {
            minTileSize = 30;
            maxTileSize = screenWidth <= 480 ? 60 : 80;
        } else {
            minTileSize = 40;
            maxTileSize = 120;
        }

        tileSize = Math.max(minTileSize, Math.min(maxTileSize, tileSize));

        // 计算字体大小
        let fontSize;
        if (tileSize <= 40) {
            fontSize = tileSize * 0.4;
        } else if (tileSize <= 60) {
            fontSize = tileSize * 0.45;
        } else if (tileSize <= 80) {
            fontSize = tileSize * 0.5;
        } else {
            fontSize = tileSize * 0.55;
        }

        return {
            tileSize: Math.round(tileSize),
            fontSize: Math.round(fontSize)
        };
    }

    // 应用瓦片尺寸样式
    static applyTileSize(tileSize, fontSize) {
        let styleId = 'dynamic-tile-styles';
        let existingStyle = document.getElementById(styleId);

        if (existingStyle) {
            existingStyle.remove();
        }

        // 计算图标字体大小为格子大小的70%，确保完整显示
        const iconFontSize = Math.round(tileSize * 0.7);

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            .tile {
                width: ${tileSize}px !important;
                height: ${tileSize}px !important;
                min-width: ${tileSize}px !important;
                min-height: ${tileSize}px !important;
            }
            .tile::after {
                font-size: ${iconFontSize}px !important;
            }
        `;

        document.head.appendChild(style);
    }
}