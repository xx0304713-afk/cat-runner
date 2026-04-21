// renderer.js - All drawing functions

// Cat animation images cache
const CatImages = {
    leftFoot: null,
    rightFoot: null,
    crouch: null,
    jump: null,
    
    async loadImages() {
        try {
            this.leftFoot = await this.loadImage('js/images/cat/猫左脚.png');
            this.rightFoot = await this.loadImage('js/images/cat/猫右脚.png');
            this.crouch = await this.loadImage('js/images/cat/猫蹲下.png');
            this.jump = await this.loadImage('js/images/cat/猫跳起.png');
            console.log('✓ Cat animation images loaded');
        } catch (e) {
            console.error('Failed to load cat animation images:', e);
        }
    },
    
    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`Failed to load ${src}`));
            img.src = src;
        });
    }
};

// Background images cache
const BackgroundImages = {
    suburban: null,
    city: null,
    rural: null,
    
    async loadImages() {
        try {
            this.suburban = await this.loadImage('js/images/background/郊区背景.png');
            this.city = await this.loadImage('js/images/background/城市背景.png');
            this.rural = await this.loadImage('js/images/background/乡村背景.png');
        } catch (e) {
            console.error('Failed to load background images:', e);
        }
    },
    
    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`Failed to load ${src}`));
            img.src = src;
        });
    }
};

// Icon/obstacle images cache
const IconImages = {
    car: null,
    bicycle: null,
    rock: null,
    bush: null,
    stump: null,
    barrier: null,
    pothole: null,
    fence: null,
    fish: null,
    ball: null,
    npcCat: null,
    pedestrian1: null,
    pedestrian2: null,
    pedestrian3: null,
    pedestrian4: null,
    humanFood: null,
    
    async loadImages() {
        try {
            this.car = await this.loadImage('js/images/icon/车.png');
            this.bicycle = await this.loadImage('js/images/icon/自行车.png');
            this.rock = await this.loadImage('js/images/icon/石头.png');
            this.bush = await this.loadImage('js/images/icon/灌木丛.png');
            this.stump = await this.loadImage('js/images/icon/树桩子.png');
            this.barrier = await this.loadImage('js/images/icon/路障.png');
            this.pothole = await this.loadImage('js/images/icon/地上的洞.png');
            this.fence = await this.loadImage('js/images/icon/栏杆.png');
            this.fish = await this.loadImage('js/images/icon/鱼.png');
            this.ball = await this.loadImage('js/images/icon/毛球.PNG');
            this.npcCat = await this.loadImage('js/images/icon/NPC猫.PNG');
            this.pedestrian1 = await this.loadImage('js/images/icon/行人1.png');
            this.pedestrian2 = await this.loadImage('js/images/icon/行人2.png');
            this.pedestrian3 = await this.loadImage('js/images/icon/行人3.png');
            this.pedestrian4 = await this.loadImage('js/images/icon/行人4.png');
            this.humanFood = await this.loadImage('js/images/icon/人喂食.PNG');
            console.log('✓ Icon images loaded');
        } catch (e) {
            console.error('Failed to load icon images:', e);
        }
    },
    
    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`Failed to load ${src}`));
            img.src = src;
        });
    }
};

const Renderer = {
    // Helper: rounded rectangle
    roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    },

    // ===== BACKGROUNDS =====
    // Helper: Draw tiled background with scrolling
    drawTiledBg(ctx, bgImage, scrollDistance) {
        const bgHeight = CANVAS_HEIGHT; // Each tile is one screen height
        
        if (bgImage) {
            // Calculate offset based on scroll distance
            // Positive scrollDistance means moving down, so offset should be positive
            const offset = scrollDistance % bgHeight;
            
            // Draw first tile (offset by scroll - moves down as offset increases)
            ctx.drawImage(bgImage, 0, offset, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            // Draw second tile above to fill the gap (seamless loop)
            ctx.drawImage(bgImage, 0, offset - bgHeight, CANVAS_WIDTH, CANVAS_HEIGHT);
        } else {
            // Fallback: solid color
            ctx.fillStyle = '#87CEEB';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }
    },

    drawSuburbanBg(ctx, scrollDistance = 0) {
        if (BackgroundImages.suburban) {
            this.drawTiledBg(ctx, BackgroundImages.suburban, scrollDistance);
        } else {
            // Fallback: Sky gradient
            const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
            grad.addColorStop(0, '#87CEEB');
            grad.addColorStop(0.6, '#B0E0E6');
            grad.addColorStop(1, '#87CEEB');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }
    },

    drawCityBg(ctx, scrollDistance = 0) {
        if (BackgroundImages.city) {
            this.drawTiledBg(ctx, BackgroundImages.city, scrollDistance);
        } else {
            // Fallback: Dark gradient
            const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
            grad.addColorStop(0, '#3A3A5A');
            grad.addColorStop(0.5, '#4A4A6A');
            grad.addColorStop(1, '#5A5A7A');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }
    },

    drawRuralBg(ctx, scrollDistance = 0) {
        if (BackgroundImages.rural) {
            this.drawTiledBg(ctx, BackgroundImages.rural, scrollDistance);
        } else {
            // Fallback: Green gradient
            const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
            grad.addColorStop(0, '#90C695');
            grad.addColorStop(0.5, '#A0D6A5');
            grad.addColorStop(1, '#90C695');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }
    },

    drawClouds(ctx, color, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        const t = performance.now() / 10000;
        for (let i = 0; i < 4; i++) {
            const cx = ((i * 120 + t * 30) % (CANVAS_WIDTH + 100)) - 50;
            const cy = 60 + i * 40;
            ctx.beginPath();
            ctx.arc(cx, cy, 25, 0, Math.PI * 2);
            ctx.arc(cx + 20, cy - 10, 20, 0, Math.PI * 2);
            ctx.arc(cx + 40, cy, 22, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    },

    drawDistantHouses(ctx) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        const houses = [
            { x: 30, w: 40, h: 35 },
            { x: 100, w: 50, h: 45 },
            { x: 200, w: 35, h: 30 },
            { x: 300, w: 45, h: 40 },
        ];
        for (const h of houses) {
            ctx.fillStyle = '#D4A76A';
            ctx.fillRect(h.x, 200 - h.h, h.w, h.h);
            // Roof
            ctx.fillStyle = '#C85A5A';
            ctx.beginPath();
            ctx.moveTo(h.x - 5, 200 - h.h);
            ctx.lineTo(h.x + h.w / 2, 200 - h.h - 20);
            ctx.lineTo(h.x + h.w + 5, 200 - h.h);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    },

    drawCitySkyline(ctx) {
        ctx.save();
        ctx.globalAlpha = 0.25;
        const buildings = [
            { x: 10, w: 35, h: 80 },
            { x: 55, w: 45, h: 120 },
            { x: 110, w: 30, h: 90 },
            { x: 150, w: 50, h: 140 },
            { x: 210, w: 40, h: 100 },
            { x: 260, w: 55, h: 130 },
            { x: 325, w: 35, h: 85 },
            { x: 365, w: 30, h: 110 },
        ];
        for (const b of buildings) {
            ctx.fillStyle = '#6A6A8A';
            ctx.fillRect(b.x, 220 - b.h, b.w, b.h);
            // Windows
            ctx.fillStyle = '#FFD700';
            for (let wy = 220 - b.h + 10; wy < 210; wy += 20) {
                for (let wx = b.x + 5; wx < b.x + b.w - 5; wx += 12) {
                    ctx.fillRect(wx, wy, 6, 8);
                }
            }
        }
        ctx.restore();
    },

    drawDistantTrees(ctx) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        const trees = [40, 120, 200, 280, 350];
        for (const tx of trees) {
            // Trunk
            ctx.fillStyle = '#8B6F47';
            ctx.fillRect(tx - 3, 180, 6, 30);
            // Canopy
            ctx.fillStyle = '#5A9A5A';
            ctx.beginPath();
            ctx.arc(tx, 170, 18, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    },

    // ===== GROUND / ROAD =====
    drawGround(ctx, sceneType) {
        const groundY = CANVAS_HEIGHT * 0.55;
        const colors = SCENE_COLORS[sceneType] || SCENE_COLORS.suburban;
        
        // Ground
        ctx.fillStyle = colors.ground;
        ctx.fillRect(0, groundY, CANVAS_WIDTH, CANVAS_HEIGHT - groundY);
        
        // Road
        ctx.fillStyle = sceneType === 'city' ? '#555555' : '#AA9960';
        ctx.fillRect(CANVAS_WIDTH * 0.1, groundY, CANVAS_WIDTH * 0.8, CANVAS_HEIGHT - groundY);
        
        // Road edges
        ctx.strokeStyle = sceneType === 'city' ? '#666666' : '#BBAA70';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(CANVAS_WIDTH * 0.1, groundY);
        ctx.lineTo(CANVAS_WIDTH * 0.1, CANVAS_HEIGHT);
        ctx.moveTo(CANVAS_WIDTH * 0.9, groundY);
        ctx.lineTo(CANVAS_WIDTH * 0.9, CANVAS_HEIGHT);
        ctx.stroke();
        
        // Lane dividers (dashed)
        ctx.strokeStyle = sceneType === 'city' ? '#AAAAAA' : '#CCBB80';
        ctx.lineWidth = 1;
        ctx.setLineDash([15, 15]);
        ctx.beginPath();
        ctx.moveTo(CANVAS_WIDTH * 0.367, groundY);
        ctx.lineTo(CANVAS_WIDTH * 0.367, CANVAS_HEIGHT);
        ctx.moveTo(CANVAS_WIDTH * 0.633, groundY);
        ctx.lineTo(CANVAS_WIDTH * 0.633, CANVAS_HEIGHT);
        ctx.stroke();
        ctx.setLineDash([]);
    },

    // ===== CAT CHARACTER =====
    drawCat(ctx, x, y, frame, state) {
        ctx.save();
        ctx.translate(x, y);
        
        // Hit effect - red flash
        if (Player.hitEffectTimer > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(performance.now() / 50) * 0.3;
        }
        
        // Invincibility blink
        if (Player.isInvincible && !Player.visible) {
            ctx.restore();
            return;
        }
        
        // Determine which image to draw based on state and frame
        let catImage = null;
        
        if (state === 'jumping') {
            // Jumping state: show jump image
            catImage = CatImages.jump;
        } else if (state === 'crouching') {
            // Crouching state (preparing to jump): show crouch image
            catImage = CatImages.crouch;
        } else {
            // Running state: alternate between left and right foot
            catImage = frame === 0 ? CatImages.leftFoot : CatImages.rightFoot;
        }
        
        // Draw the cat image if loaded
        if (catImage && catImage.complete && catImage.naturalWidth > 0) {
            try {
                // Draw image centered at origin, size approximately 108x108 (1.5x * 1.2x = 1.8x larger)
                ctx.drawImage(catImage, -54, -54, 108, 108);
            } catch (e) {
                console.warn('Error drawing cat image:', e);
                this.drawCatFallback(ctx);
            }
        } else {
            // Fallback to simple drawing if image not loaded
            this.drawCatFallback(ctx);
        }
        
        // Sprint effect (motion lines)
        if (Player.isSprinting && state !== 'jumping') {
            ctx.strokeStyle = 'rgba(255,200,100,0.4)';
            ctx.lineWidth = 2;
            for (let i = 0; i < 4; i++) {
                const ly = -5 + i * 8;
                ctx.beginPath();
                ctx.moveTo(-25, ly);
                ctx.lineTo(-35 - i * 3, ly);
                ctx.stroke();
            }
        }
        
        // Jumping state: speed lines
        if (state === 'jumping') {
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 2;
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.moveTo(-10 + i * 10, 20 + i * 3);
                ctx.lineTo(-10 + i * 10, 30 + i * 3);
                ctx.stroke();
            }
        }
        
        ctx.restore();
    },
    
    // Fallback drawing when images are not loaded
    drawCatFallback(ctx) {
        // Simple cat silhouette
        ctx.fillStyle = '#FFB347';
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 25, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Head
        ctx.beginPath();
        ctx.arc(0, -18, 14, 0, Math.PI * 2);
        ctx.fill();
        
        // Ears
        ctx.beginPath();
        ctx.moveTo(-12, -28);
        ctx.lineTo(-6, -35);
        ctx.lineTo(-2, -26);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(12, -28);
        ctx.lineTo(6, -35);
        ctx.lineTo(2, -26);
        ctx.fill();
    },

    // ===== OBSTACLES =====
    drawObstacle(ctx, obj) {
        const x = obj.x;
        const y = obj.screenY;
        
        switch (obj.subtype) {
            // Suburban obstacles
            case 'barrier_low':
                this.drawBarrierLow(ctx, x, y);
                break;
            case 'bicycle':
                this.drawBicycle(ctx, x, y);
                break;
            case 'pothole':
                this.drawPothole(ctx, x, y);
                break;
            case 'sign':
                this.drawSign(ctx, x, y);
                break;
            // City obstacles
            case 'cone':
                this.drawCone(ctx, x, y);
                break;
            case 'hydrant':
                this.drawHydrant(ctx, x, y);
                break;
            case 'car':
                this.drawCar(ctx, x, y);
                break;
            case 'lamppost':
                this.drawLamppost(ctx, x, y);
                break;
            // Rural obstacles
            case 'bush':
                this.drawBush(ctx, x, y);
                break;
            case 'rock':
                this.drawRock(ctx, x, y);
                break;
            case 'fence':
                this.drawFence(ctx, x, y);
                break;
            case 'stump':
                this.drawStump(ctx, x, y);
                break;
            default:
                // Generic obstacle
                ctx.fillStyle = '#CC4444';
                ctx.fillRect(x - 15, y - 20, 30, 40);
                break;
        }
    },

    // --- Suburban obstacles ---
    drawBarrierLow(ctx, x, y) {
        if (IconImages.barrier && IconImages.barrier.complete && IconImages.barrier.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.barrier, x - 50, y - 67.5, 100, 135);
            ctx.restore();
        } else {
            // Fallback: Orange/white striped barrier
            ctx.fillStyle = '#FF6B35';
            ctx.fillRect(x - 20, y - 5, 40, 8);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(x - 20, y - 5, 10, 8);
            ctx.fillRect(x - 5, y - 5, 10, 8);
            ctx.fillRect(x + 10, y - 5, 10, 8);
            // Posts
            ctx.fillStyle = '#888888';
            ctx.fillRect(x - 18, y - 5, 4, 20);
            ctx.fillRect(x + 14, y - 5, 4, 20);
        }
    },

    drawBicycle(ctx, x, y) {
        if (IconImages.bicycle && IconImages.bicycle.complete && IconImages.bicycle.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.bicycle, x - 187.5, y - 187.5, 375, 375);
            ctx.restore();
        } else {
            // Fallback: drawn bicycle
            ctx.save();
            ctx.translate(x, y);
            // Wheels
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(-10, 5, 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(10, 5, 10, 0, Math.PI * 2);
            ctx.stroke();
            // Frame
            ctx.strokeStyle = '#E74C3C';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-10, 5);
            ctx.lineTo(0, -10);
            ctx.lineTo(10, 5);
            ctx.moveTo(0, -10);
            ctx.lineTo(-5, 5);
            ctx.stroke();
            // Handlebars
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(5, -15);
            ctx.stroke();
            // Seat
            ctx.fillStyle = '#333';
            ctx.fillRect(-3, -14, 8, 3);
            ctx.restore();
        }
    },

    drawPothole(ctx, x, y) {
        if (IconImages.pothole && IconImages.pothole.complete && IconImages.pothole.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.pothole, x - 80, y - 60, 160, 120);
            ctx.restore();
        } else {
            // Fallback: drawn pothole
            ctx.save();
            ctx.fillStyle = '#5A4A3A';
            ctx.beginPath();
            ctx.ellipse(x, y + 5, 18, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#4A3A2A';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
        }
    },

    drawSign(ctx, x, y) {
        // Post
        ctx.fillStyle = '#888888';
        ctx.fillRect(x - 2, y - 30, 4, 50);
        // Sign board
        ctx.fillStyle = '#FFD700';
        this.roundRect(ctx, x - 15, y - 35, 30, 20, 3);
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.stroke();
        // Warning symbol
        ctx.fillStyle = '#333';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠', x, y - 20);
    },

    // --- City obstacles ---
    drawCone(ctx, x, y) {
        // Use barrier image for cone
        if (IconImages.barrier && IconImages.barrier.complete && IconImages.barrier.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.barrier, x - 50, y - 60, 100, 120);
            ctx.restore();
        } else {
            // Fallback: drawn cone
            ctx.fillStyle = '#FF6B35';
            ctx.beginPath();
            ctx.moveTo(x - 12, y + 15);
            ctx.lineTo(x, y - 15);
            ctx.lineTo(x + 12, y + 15);
            ctx.closePath();
            ctx.fill();
            // White stripes
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x - 6, y + 5);
            ctx.lineTo(x + 6, y + 5);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x - 3, y - 5);
            ctx.lineTo(x + 3, y - 5);
            ctx.stroke();
        }
    },

    drawHydrant(ctx, x, y) {
        // Use rock image for hydrant
        if (IconImages.rock && IconImages.rock.complete && IconImages.rock.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.rock, x - 100, y - 80, 200, 160);
            ctx.restore();
        } else {
            // Fallback: drawn hydrant
            ctx.fillStyle = '#FF4444';
            // Base
            ctx.fillRect(x - 8, y, 16, 15);
            // Body
            ctx.fillRect(x - 6, y - 15, 12, 15);
            // Top
            ctx.beginPath();
            ctx.arc(x, y - 15, 6, 0, Math.PI * 2);
            ctx.fill();
            // Side nubs
            ctx.fillRect(x - 10, y - 8, 4, 4);
            ctx.fillRect(x + 6, y - 8, 4, 4);
        }
    },

    drawCar(ctx, x, y) {
        if (IconImages.car && IconImages.car.complete && IconImages.car.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.car, x - 60, y - 68, 120, 136);
            ctx.restore();
        } else {
            // Fallback: drawn car
            ctx.save();
            ctx.translate(x, y);
            // Body
            ctx.fillStyle = '#4A90D9';
            this.roundRect(ctx, -25, -10, 50, 25, 5);
            ctx.fill();
            // Top
            ctx.fillStyle = '#3A80C9';
            this.roundRect(ctx, -15, -25, 30, 18, 4);
            ctx.fill();
            // Windows
            ctx.fillStyle = '#87CEEB';
            ctx.fillRect(-12, -23, 11, 12);
            ctx.fillRect(1, -23, 11, 12);
            // Wheels
            ctx.fillStyle = '#333';
            ctx.beginPath();
            ctx.arc(-15, 15, 6, 0, Math.PI * 2);
            ctx.arc(15, 15, 6, 0, Math.PI * 2);
            ctx.fill();
            // Headlights
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(-25, -5, 4, 6);
            ctx.fillRect(21, -5, 4, 6);
            ctx.restore();
        }
    },

    drawLamppost(ctx, x, y) {
        // Use car image for lamppost
        if (IconImages.car && IconImages.car.complete && IconImages.car.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.car, x - 60, y - 90, 120, 180);
            ctx.restore();
        } else {
            // Fallback: drawn lamppost
            // Post
            ctx.fillStyle = '#555555';
            ctx.fillRect(x - 3, y - 50, 6, 60);
            // Lamp
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(x, y - 52, 8, 0, Math.PI * 2);
            ctx.fill();
            // Light glow
            ctx.fillStyle = 'rgba(255, 215, 0, 0.15)';
            ctx.beginPath();
            ctx.arc(x, y - 52, 20, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    // --- Rural obstacles ---
    drawBush(ctx, x, y) {
        if (IconImages.bush && IconImages.bush.complete && IconImages.bush.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.bush, x - 120, y - 160, 240, 320);
            ctx.restore();
        } else {
            // Fallback: drawn bush
            ctx.fillStyle = '#4A8A4A';
            ctx.beginPath();
            ctx.arc(x, y, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x - 8, y + 3, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 8, y + 3, 10, 0, Math.PI * 2);
            ctx.fill();
            // Berries
            ctx.fillStyle = '#FF6B6B';
            ctx.beginPath();
            ctx.arc(x - 5, y - 5, 2, 0, Math.PI * 2);
            ctx.arc(x + 7, y - 3, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    drawRock(ctx, x, y) {
        if (IconImages.rock && IconImages.rock.complete && IconImages.rock.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.rock, x - 100, y - 80, 200, 160);
            ctx.restore();
        } else {
            // Fallback: drawn rock
            ctx.fillStyle = '#888888';
            ctx.beginPath();
            ctx.moveTo(x - 20, y + 10);
            ctx.lineTo(x - 15, y - 10);
            ctx.lineTo(x, y - 15);
            ctx.lineTo(x + 15, y - 8);
            ctx.lineTo(x + 20, y + 10);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#666666';
            ctx.lineWidth = 1;
            ctx.stroke();
            // Highlight
            ctx.fillStyle = 'rgba(255,255,255,0.2)';
            ctx.beginPath();
            ctx.arc(x - 5, y - 8, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    drawFence(ctx, x, y) {
        if (IconImages.fence && IconImages.fence.complete && IconImages.fence.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.fence, x - 50, y - 136, 100, 272);
            ctx.restore();
        } else {
            // Fallback: drawn fence
            ctx.fillStyle = '#8B6F47';
            // Horizontal bars
            ctx.fillRect(x - 20, y - 5, 40, 3);
            ctx.fillRect(x - 20, y + 5, 40, 3);
            // Vertical posts
            ctx.fillRect(x - 18, y - 10, 4, 25);
            ctx.fillRect(x - 2, y - 10, 4, 25);
            ctx.fillRect(x + 14, y - 10, 4, 25);
        }
    },

    drawStump(ctx, x, y) {
        if (IconImages.stump && IconImages.stump.complete && IconImages.stump.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.stump, x - 50, y - 40, 100, 80);
            ctx.restore();
        } else {
            // Fallback: drawn stump
            ctx.fillStyle = '#8B6F47';
            // Main stump
            ctx.beginPath();
            ctx.ellipse(x, y, 15, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            // Top ring
            ctx.fillStyle = '#A08060';
            ctx.beginPath();
            ctx.ellipse(x, y - 3, 12, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            // Inner ring
            ctx.strokeStyle = '#8B6F47';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(x, y - 3, 6, 4, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
    },

    // ===== SUDDEN OBSTACLES =====
    drawSuddenObstacle(ctx, obj) {
        const x = obj.x;
        const y = obj.screenY;
        
        switch (obj.subtype) {
            case 'dog':
                this.drawWildDog(ctx, x, y);
                break;
            case 'falling':
                this.drawFallingObject(ctx, x, y);
                break;
            default:
                ctx.fillStyle = '#FF4444';
                ctx.fillRect(x - 15, y - 15, 30, 30);
                break;
        }
    },

    drawWildDog(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(2, 2);
        // Body
        ctx.fillStyle = '#8B6914';
        this.roundRect(ctx, -18, -8, 36, 20, 6);
        ctx.fill();
        // Head
        ctx.beginPath();
        ctx.arc(18, -5, 10, 0, Math.PI * 2);
        ctx.fill();
        // Snout
        ctx.fillStyle = '#A07828';
        ctx.beginPath();
        ctx.ellipse(26, -2, 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Eyes (angry)
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(20, -8, 2, 0, Math.PI * 2);
        ctx.fill();
        // Ears
        ctx.fillStyle = '#8B6914';
        ctx.beginPath();
        ctx.moveTo(14, -12);
        ctx.lineTo(10, -20);
        ctx.lineTo(18, -14);
        ctx.fill();
        // Legs
        ctx.fillRect(-14, 10, 5, 10);
        ctx.fillRect(-4, 10, 5, 10);
        ctx.fillRect(6, 10, 5, 10);
        ctx.fillRect(14, 10, 5, 10);
        // Tail
        ctx.strokeStyle = '#8B6914';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-18, -5);
        ctx.quadraticCurveTo(-25, -15, -22, -20);
        ctx.stroke();
        ctx.restore();
    },

    drawFallingObject(ctx, x, y) {
        // Flower pot or similar falling object
        ctx.save();
        ctx.translate(x, y);
        // Pot
        ctx.fillStyle = '#CC6633';
        ctx.beginPath();
        ctx.moveTo(-12, -10);
        ctx.lineTo(-8, 10);
        ctx.lineTo(8, 10);
        ctx.lineTo(12, -10);
        ctx.closePath();
        ctx.fill();
        // Rim
        ctx.fillStyle = '#DD7744';
        ctx.fillRect(-14, -12, 28, 4);
        // Plant
        ctx.fillStyle = '#4A8A4A';
        ctx.beginPath();
        ctx.arc(0, -18, 10, 0, Math.PI * 2);
        ctx.fill();
        // Motion lines
        ctx.strokeStyle = 'rgba(255,100,100,0.5)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-8 + i * 8, -25 - i * 5);
            ctx.lineTo(-8 + i * 8, -35 - i * 5);
            ctx.stroke();
        }
        ctx.restore();
    },

    // ===== COLLECTIBLES =====
    drawCollectible(ctx, obj) {
        if (obj.collected) return;
        const x = obj.x;
        const y = obj.screenY + Math.sin(obj.bobOffset) * 4;
        
        if (IconImages.fish && IconImages.fish.complete && IconImages.fish.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.fish, x - 162, y - 162, 324, 324);
            ctx.restore();
        } else {
            // Fallback: drawn fish
            ctx.save();
            ctx.translate(x, y);
            
            // Glow
            ctx.fillStyle = 'rgba(255, 215, 0, 0.2)';
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
            
            // Fish body
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Fish tail
            ctx.beginPath();
            ctx.moveTo(-8, 0);
            ctx.lineTo(-14, -5);
            ctx.lineTo(-14, 5);
            ctx.closePath();
            ctx.fill();
            
            // Fish eye
            ctx.fillStyle = '#333';
            ctx.beginPath();
            ctx.arc(5, -1, 1.5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    },

    // ===== CURIOUS ITEMS =====
    drawCuriousItem(ctx, obj) {
        if (obj.collected) return;
        const x = obj.x;
        const y = obj.screenY + Math.sin(obj.glowPhase) * 5;
        
        // Glow effect
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 200, ${0.15 + Math.sin(obj.glowPhase * 2) * 0.1})`;
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fill();
        
        // Use ball image for curious items
        if (IconImages.ball && IconImages.ball.complete && IconImages.ball.naturalWidth > 0) {
            ctx.drawImage(IconImages.ball, x - 91.8, y - 229.5, 183.6, 459);
        } else {
            // Fallback: drawn curious items
            switch (obj.id) {
                case 'butterfly':
                    this.drawButterfly(ctx, x, y);
                    break;
                case 'box':
                    this.drawBox(ctx, x, y);
                    break;
                case 'windmill':
                    this.drawWindmill(ctx, x, y);
                    break;
                case 'bell':
                    this.drawBell(ctx, x, y);
                    break;
                case 'feather':
                    this.drawFeather(ctx, x, y);
                    break;
                default:
                    ctx.fillStyle = '#FFD700';
                    ctx.font = '20px serif';
                    ctx.textAlign = 'center';
                    ctx.fillText('✨', x, y + 5);
                    break;
            }
        }
        ctx.restore();
    },

    drawButterfly(ctx, x, y) {
        const t = performance.now() / 200;
        const wingAngle = Math.sin(t) * 0.3;
        
        ctx.save();
        ctx.translate(x, y);
        
        // Wings
        ctx.fillStyle = '#FF69B4';
        ctx.save();
        ctx.scale(1, 1 + wingAngle);
        ctx.beginPath();
        ctx.ellipse(-6, -3, 8, 5, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(6, -3, 8, 5, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Lower wings
        ctx.fillStyle = '#FFB6C1';
        ctx.save();
        ctx.scale(1, 1 + wingAngle * 0.5);
        ctx.beginPath();
        ctx.ellipse(-5, 3, 5, 4, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(5, 3, 5, 4, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Body
        ctx.fillStyle = '#333';
        ctx.fillRect(-1, -6, 2, 12);
        
        // Antennae
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(-4, -12, -6, -14);
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(4, -12, 6, -14);
        ctx.stroke();
        
        ctx.restore();
    },

    drawBox(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);
        // Box body
        ctx.fillStyle = '#D4A76A';
        ctx.fillRect(-12, -5, 24, 18);
        // Box top (slightly open)
        ctx.fillStyle = '#C4975A';
        ctx.save();
        ctx.transform(1, -0.1, 0, 1, 0, 0);
        ctx.fillRect(-13, -10, 26, 6);
        ctx.restore();
        // Flap
        ctx.fillStyle = '#B4874A';
        ctx.beginPath();
        ctx.moveTo(-13, -10);
        ctx.lineTo(-8, -16);
        ctx.lineTo(5, -14);
        ctx.lineTo(0, -10);
        ctx.closePath();
        ctx.fill();
        // Question mark
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', 0, 8);
        ctx.restore();
    },

    drawWindmill(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);
        const t = performance.now() / 500;
        
        // Pole
        ctx.fillStyle = '#8B6F47';
        ctx.fillRect(-2, 0, 4, 20);
        
        // Blades
        ctx.fillStyle = '#FF6B6B';
        for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.rotate(t + i * Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-3, -12);
            ctx.lineTo(3, -12);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        
        // Center
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    },

    drawBell(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);
        const t = performance.now() / 300;
        const swing = Math.sin(t) * 0.15;
        
        ctx.rotate(swing);
        
        // Bell body
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.moveTo(-8, -5);
        ctx.quadraticCurveTo(-10, 8, -12, 10);
        ctx.lineTo(12, 10);
        ctx.quadraticCurveTo(10, 8, 8, -5);
        ctx.closePath();
        ctx.fill();
        
        // Handle
        ctx.strokeStyle = '#DAA520';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -7, 4, Math.PI, 0);
        ctx.stroke();
        
        // Clapper
        ctx.fillStyle = '#DAA520';
        ctx.beginPath();
        ctx.arc(0, 10, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Shine
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(-3, 0, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    },

    drawFeather(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);
        const t = performance.now() / 400;
        const sway = Math.sin(t) * 5;
        
        ctx.rotate(sway * 0.02);
        
        // Feather shaft
        ctx.strokeStyle = '#8B6F47';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.quadraticCurveTo(sway, 0, 0, -12);
        ctx.stroke();
        
        // Feather barbs
        ctx.fillStyle = '#E8E8E8';
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.quadraticCurveTo(10, -8, 8, 0);
        ctx.quadraticCurveTo(6, 4, 0, 6);
        ctx.quadraticCurveTo(-6, 4, -8, 0);
        ctx.quadraticCurveTo(-10, -8, 0, -12);
        ctx.fill();
        
        // Inner detail
        ctx.fillStyle = '#D0D0D0';
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.quadraticCurveTo(5, -5, 4, 0);
        ctx.quadraticCurveTo(3, 3, 0, 4);
        ctx.quadraticCurveTo(-3, 3, -4, 0);
        ctx.quadraticCurveTo(-5, -5, 0, -8);
        ctx.fill();
        
        ctx.restore();
    },

    // ===== NPCs =====
    drawNPC(ctx, obj) {
        if (obj.collided && obj.passed) return;
        const x = obj.x;
        const y = obj.screenY;
        
        // Use pedestrian images for human NPCs
        if (obj.subtype === 'human') {
            const pedestrianImages = [IconImages.pedestrian1, IconImages.pedestrian2, IconImages.pedestrian3, IconImages.pedestrian4];
            const pedIndex = obj.id ? obj.id.charCodeAt(0) % 4 : 0;
            const pedImage = pedestrianImages[pedIndex];
            
            if (pedImage && pedImage.complete && pedImage.naturalWidth > 0) {
                ctx.save();
                ctx.drawImage(pedImage, x - 288, y - 432, 576, 864);
                ctx.restore();
                return;
            }
        }
        
        switch (obj.subtype) {
            case 'cat':
                this.drawNPCCat(ctx, x, y, obj.animPhase);
                break;
            case 'human':
                this.drawNPCHuman(ctx, x, y, obj.animPhase);
                break;
            case 'dog':
                this.drawNPCDog(ctx, x, y, obj.animPhase);
                break;
            case 'goat':
                this.drawNPCGoat(ctx, x, y, obj.animPhase);
                break;
        }
    },

    drawNPCCat(ctx, x, y, phase) {
        // Use NPC cat image
        if (IconImages.npcCat && IconImages.npcCat.complete && IconImages.npcCat.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.npcCat, x - 48, y - 57.6, 96, 115.2);
            ctx.restore();
        } else {
            // Fallback: drawn cat
            ctx.save();
            ctx.translate(x, y);
            
            // Sitting cat body
            ctx.fillStyle = '#FFA07A';
            this.roundRect(ctx, -12, -5, 24, 18, 6);
            ctx.fill();
            
            // Head
            ctx.beginPath();
            ctx.arc(0, -15, 12, 0, Math.PI * 2);
            ctx.fill();
            
            // Ears
            ctx.beginPath();
            ctx.moveTo(-9, -24);
            ctx.lineTo(-5, -30);
            ctx.lineTo(-1, -22);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(9, -24);
            ctx.lineTo(5, -30);
            ctx.lineTo(1, -22);
            ctx.fill();
            
            // Eyes (happy, closed)
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(-4, -16, 3, Math.PI, 0);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(4, -16, 3, Math.PI, 0);
            ctx.stroke();
            
            // Nose
            ctx.fillStyle = '#FF9999';
            ctx.beginPath();
            ctx.moveTo(-1, -12);
            ctx.lineTo(1, -12);
            ctx.lineTo(0, -10.5);
            ctx.closePath();
            ctx.fill();
            
            // Mouth (smile)
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-3, -9);
            ctx.quadraticCurveTo(0, -7, 3, -9);
            ctx.stroke();
            
            // Tail (curled)
            ctx.strokeStyle = '#FFA07A';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(10, 8);
            ctx.bezierCurveTo(18, 5, 15, -5, 10, -8);
            ctx.stroke();
            
            // Floating heart
            const heartY = -35 + Math.sin(phase) * 3;
            ctx.fillStyle = '#FF69B4';
            ctx.font = '14px serif';
            ctx.textAlign = 'center';
            ctx.fillText('♥', 0, heartY);
            
            ctx.restore();
        }
    },

    drawNPCHuman(ctx, x, y, phase) {
        ctx.save();
        ctx.translate(x, y);
        
        // Body (crouching)
        ctx.fillStyle = '#5B9BD5';
        this.roundRect(ctx, -10, -5, 20, 20, 4);
        ctx.fill();
        
        // Head
        ctx.fillStyle = '#FFDAB9';
        ctx.beginPath();
        ctx.arc(0, -15, 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Hair
        ctx.fillStyle = '#5A3A1A';
        ctx.beginPath();
        ctx.arc(0, -18, 10, Math.PI, 0);
        ctx.fill();
        
        // Eyes (happy)
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(-3, -15, 1.5, 0, Math.PI * 2);
        ctx.arc(3, -15, 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Smile
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, -12, 4, 0.1, Math.PI - 0.1);
        ctx.stroke();
        
        // Hand reaching out
        ctx.fillStyle = '#FFDAB9';
        const handX = 12 + Math.sin(phase) * 3;
        ctx.beginPath();
        ctx.arc(handX, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Floating heart
        ctx.fillStyle = '#FF69B4';
        ctx.font = '12px serif';
        ctx.textAlign = 'center';
        ctx.fillText('♥', 0, -30 + Math.sin(phase) * 3);
        
        ctx.restore();
    },

    drawNPCDog(ctx, x, y, phase) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1.5, 1.5);
        
        // Body
        ctx.fillStyle = '#D4A76A';
        this.roundRect(ctx, -15, -5, 30, 18, 6);
        ctx.fill();
        
        // Head
        ctx.beginPath();
        ctx.arc(12, -8, 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Ears (floppy)
        ctx.fillStyle = '#C4975A';
        ctx.beginPath();
        ctx.ellipse(6, -10, 5, 8, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(18, -10, 5, 8, 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(10, -10, 2, 0, Math.PI * 2);
        ctx.arc(15, -10, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Nose
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(18, -7, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Tongue
        ctx.fillStyle = '#FF9999';
        ctx.beginPath();
        ctx.ellipse(17, -3, 2, 3 + Math.sin(phase) * 1, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Tail (wagging)
        ctx.strokeStyle = '#D4A76A';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        const tailWag = Math.sin(phase * 3) * 8;
        ctx.beginPath();
        ctx.moveTo(-15, -2);
        ctx.quadraticCurveTo(-22, -10 + tailWag, -18, -15 + tailWag);
        ctx.stroke();
        
        // Legs
        ctx.fillStyle = '#D4A76A';
        ctx.fillRect(-10, 11, 5, 8);
        ctx.fillRect(0, 11, 5, 8);
        ctx.fillRect(8, 11, 5, 8);
        
        ctx.restore();
    },

    drawNPCGoat(ctx, x, y, phase) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1.8, 1.8);
        
        // Body
        ctx.fillStyle = '#E8E8E8';
        this.roundRect(ctx, -15, -5, 30, 18, 6);
        ctx.fill();
        
        // Head
        ctx.beginPath();
        ctx.arc(12, -10, 9, 0, Math.PI * 2);
        ctx.fill();
        
        // Horns
        ctx.strokeStyle = '#8B6F47';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, -18);
        ctx.quadraticCurveTo(5, -25, 10, -28);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(16, -18);
        ctx.quadraticCurveTo(19, -25, 14, -28);
        ctx.stroke();
        
        // Eyes
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(10, -11, 1.5, 0, Math.PI * 2);
        ctx.arc(15, -11, 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Beard
        ctx.fillStyle = '#CCC';
        ctx.beginPath();
        ctx.moveTo(14, -5);
        ctx.lineTo(16, 3);
        ctx.lineTo(12, 3);
        ctx.closePath();
        ctx.fill();
        
        // Legs
        ctx.fillStyle = '#E8E8E8';
        ctx.fillRect(-10, 11, 5, 10);
        ctx.fillRect(0, 11, 5, 10);
        ctx.fillRect(8, 11, 5, 10);
        
        // Hooves
        ctx.fillStyle = '#8B6F47';
        ctx.fillRect(-10, 19, 5, 3);
        ctx.fillRect(0, 19, 5, 3);
        ctx.fillRect(8, 19, 5, 3);
        
        ctx.restore();
    },

    // ===== FOOD CHOICES =====
    drawFood(ctx, obj) {
        if (obj.collected) return;
        const x = obj.x;
        const y = obj.screenY;
        
        if (obj.foodType === 'human') {
            this.drawHumanFood(ctx, x, y, obj.side);
        } else {
            this.drawWildFood(ctx, x, y, obj.side);
        }
    },

    drawHumanFood(ctx, x, y, side) {
        // Use human food image
        if (IconImages.humanFood && IconImages.humanFood.complete && IconImages.humanFood.naturalWidth > 0) {
            ctx.save();
            ctx.drawImage(IconImages.humanFood, x - 50, y - 50, 100, 100);
            ctx.restore();
        } else {
            // Fallback: drawn human food
            ctx.save();
            ctx.translate(x, y);
            
            // Bowl/hand
            ctx.fillStyle = '#FFDAB9';
            ctx.beginPath();
            ctx.ellipse(0, 8, 12, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Fish in bowl
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.ellipse(0, 2, 8, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            // Fish tail
            ctx.beginPath();
            ctx.moveTo(-6, 2);
            ctx.lineTo(-11, -2);
            ctx.lineTo(-11, 6);
            ctx.closePath();
            ctx.fill();
            
            // Steam/aroma lines
            ctx.strokeStyle = 'rgba(255,200,100,0.5)';
            ctx.lineWidth = 1;
            const t = performance.now() / 300;
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.moveTo(-4 + i * 4, -5);
                ctx.quadraticCurveTo(-2 + i * 4 + Math.sin(t + i) * 2, -12, -4 + i * 4, -18);
                ctx.stroke();
            }
            
            ctx.restore();
        }
    },

    drawWildFood(ctx, x, y, side) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(3, 3);
        
        // Fish bone
        ctx.strokeStyle = '#DDDDDD';
        ctx.lineWidth = 2;
        // Spine
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(8, 0);
        ctx.stroke();
        // Ribs
        for (let i = -6; i <= 6; i += 3) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i - 1, -5);
            ctx.moveTo(i, 0);
            ctx.lineTo(i + 1, 5);
            ctx.stroke();
        }
        // Head
        ctx.beginPath();
        ctx.arc(-10, 0, 4, 0, Math.PI * 2);
        ctx.stroke();
        // Tail
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(12, -4);
        ctx.moveTo(8, 0);
        ctx.lineTo(12, 4);
        ctx.stroke();
        
        ctx.restore();
    },

    // ===== FORK ROAD =====
    drawForkRoad(ctx, forkProgress) {
        // forkProgress: 0 to 1 (how far into the fork)
        if (forkProgress <= 0) return;
        
        const p = Math.min(forkProgress, 1);
        const groundY = CANVAS_HEIGHT * 0.55;
        
        // Left path (city)
        ctx.save();
        ctx.globalAlpha = p;
        
        // City hint - larger and darker for better contrast
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.strokeText('热闹的街道 →', CANVAS_WIDTH * 0.25, groundY + 16);
        ctx.fillText('热闹的街道 →', CANVAS_WIDTH * 0.25, groundY + 16);
        
        // City buildings silhouette - darker and more opaque
        ctx.fillStyle = '#3A3A5A';
        ctx.fillRect(20, groundY - 80, 30, 60);
        ctx.fillRect(60, groundY - 100, 25, 80);
        ctx.fillRect(95, groundY - 70, 20, 50);
        
        // Add building windows for more detail
        ctx.fillStyle = '#FFD700';
        for (let bx = 20; bx < 50; bx += 8) {
            for (let by = groundY - 70; by < groundY - 20; by += 12) {
                ctx.fillRect(bx, by, 4, 4);
            }
        }
        for (let bx = 60; bx < 85; bx += 8) {
            for (let by = groundY - 90; by < groundY - 20; by += 12) {
                ctx.fillRect(bx, by, 4, 4);
            }
        }
        
        ctx.restore();
        
        // Right path (rural)
        ctx.save();
        ctx.globalAlpha = p;
        
        // Rural hint - larger and darker for better contrast
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.strokeText('← 安静的小路', CANVAS_WIDTH * 0.75, groundY + 16);
        ctx.fillText('← 安静的小路', CANVAS_WIDTH * 0.75, groundY + 16);
        
        // Trees silhouette - darker and more opaque
        ctx.fillStyle = '#4A7A4A';
        for (let i = 0; i < 3; i++) {
            const tx = 260 + i * 40;
            // Tree canopy
            ctx.beginPath();
            ctx.arc(tx, groundY - 60, 20, 0, Math.PI * 2);
            ctx.fill();
            // Tree trunk
            ctx.fillRect(tx - 3, groundY - 45, 6, 35);
        }
        
        // Add grass tufts for more detail
        ctx.fillStyle = '#5A8A5A';
        for (let i = 0; i < 5; i++) {
            const gx = 240 + i * 20;
            ctx.beginPath();
            ctx.moveTo(gx, groundY - 5);
            ctx.lineTo(gx - 3, groundY - 12);
            ctx.lineTo(gx + 3, groundY - 12);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
        
        // Road splitting visual
        if (p > 0.3) {
            const splitP = (p - 0.3) / 0.7;
            ctx.save();
            ctx.strokeStyle = '#AA9960';
            ctx.lineWidth = 2;
            // Left fork
            ctx.beginPath();
            ctx.moveTo(CANVAS_WIDTH * 0.5, groundY);
            ctx.quadraticCurveTo(CANVAS_WIDTH * 0.35, groundY + 100 * splitP, CANVAS_WIDTH * 0.25, groundY + 200 * splitP);
            ctx.stroke();
            // Right fork
            ctx.beginPath();
            ctx.moveTo(CANVAS_WIDTH * 0.5, groundY);
            ctx.quadraticCurveTo(CANVAS_WIDTH * 0.65, groundY + 100 * splitP, CANVAS_WIDTH * 0.75, groundY + 200 * splitP);
            ctx.stroke();
            ctx.restore();
        }
    },

    // ===== HUD =====
    // Draw a heart shape using canvas paths (avoids emoji color override on some platforms)
    drawHeart(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        // Heart shape: two arcs + a V at the bottom
        const s = size / 2;
        ctx.moveTo(cx, cy + s * 0.9);
        ctx.bezierCurveTo(cx - s * 1.5, cy, cx - s * 1.5, cy - s, cx, cy - s * 0.4);
        ctx.bezierCurveTo(cx + s * 1.5, cy - s, cx + s * 1.5, cy, cx, cy + s * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    },

    drawHUD(ctx) {
        // Hearts — drawn as canvas paths so fillStyle is always respected
        for (let i = 0; i < INITIAL_LIVES; i++) {
            const hx = 20 + i * 28;
            const hy = 14;
            const color = (i < Player.lives) ? '#FF4444' : '#555555';
            this.drawHeart(ctx, hx, hy, 18, color);
        }
        
        // Fish count
        ctx.fillStyle = '#FFD700';
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('🐟 ×' + BehaviorCollector.globalStats.collectiblesGathered, CANVAS_WIDTH - 15, 25);
        ctx.textAlign = 'left';
    },

    // ===== WARNING FLASH =====
    drawWarningFlash(ctx) {
        if (!ObstacleManager.warningFlashActive) return;
        
        const alpha = 0.3 * (1 - ObstacleManager.warningFlashTimer / 300);
        ctx.save();
        ctx.fillStyle = `rgba(255, 0, 0, ${alpha})`;
        
        // Red border flash
        ctx.fillRect(0, 0, 8, CANVAS_HEIGHT);
        ctx.fillRect(CANVAS_WIDTH - 8, 0, 8, CANVAS_HEIGHT);
        ctx.fillRect(0, 0, CANVAS_WIDTH, 8);
        ctx.fillRect(0, CANVAS_HEIGHT - 8, CANVAS_WIDTH, 8);
        
        ctx.restore();
    },

    // ===== HIT EFFECT =====
    drawHitEffects(ctx) {
        for (const effect of ObstacleManager.hitEffects) {
            const alpha = effect.timer / 300;
            ctx.save();
            ctx.globalAlpha = alpha;
            
            // Star burst
            ctx.strokeStyle = '#FF4444';
            ctx.lineWidth = 2;
            const cx = effect.x;
            const cy = effect.y;
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                const r1 = 10;
                const r2 = 20 * alpha;
                ctx.beginPath();
                ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
                ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
                ctx.stroke();
            }
            
            ctx.restore();
        }
    },

    // ===== COLLECT ANIMATIONS =====
    drawCollectAnimations(ctx) {
        for (const anim of ObstacleManager.collectAnimations) {
            ctx.save();
            ctx.globalAlpha = anim.timer / 500;
            ctx.translate(anim.x, anim.y);
            ctx.scale(anim.scale, anim.scale);
            
            // Fish flying to counter
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.ellipse(0, 0, 8, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-6, 0);
            ctx.lineTo(-10, -4);
            ctx.lineTo(-10, 4);
            ctx.closePath();
            ctx.fill();
            
            ctx.restore();
        }
    },

    // ===== FRIENDLY ANIMATIONS =====
    drawFriendlyAnimations(ctx) {
        for (const anim of ObstacleManager.friendlyAnimations) {
            ctx.save();
            const progress = 1 - anim.timer / 1000;
            ctx.globalAlpha = 1 - progress;
            
            // Hearts floating up
            ctx.fillStyle = '#FF69B4';
            ctx.font = '16px serif';
            ctx.textAlign = 'center';
            for (let i = 0; i < 3; i++) {
                const hx = anim.x + (i - 1) * 15;
                const hy = anim.y - progress * 30 + i * 5;
                ctx.fillText('♥', hx, hy);
            }
            
            ctx.restore();
        }
    },

    // ===== TITLE SCREEN =====
    drawTitleScreen(ctx) {
        // Background
        const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        grad.addColorStop(0, '#FFE4B5');
        grad.addColorStop(0.5, '#FFDAB9');
        grad.addColorStop(1, '#FFE4B5');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // Decorative elements
        ctx.fillStyle = 'rgba(255, 200, 100, 0.3)';
        for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.arc(50 + i * 65, 100 + Math.sin(performance.now() / 1000 + i) * 20, 20, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Cat sitting in center
        this.drawCat(ctx, CANVAS_WIDTH / 2, 350, 0, 'idle');
        
        // Title
        ctx.fillStyle = '#8B6F47';
        ctx.font = 'bold 42px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('猫格跑酷', CANVAS_WIDTH / 2, 200);
        
        // Subtitle
        ctx.fillStyle = '#A08060';
        ctx.font = '18px sans-serif';
        ctx.fillText('来发现你的猫咪性格吧', CANVAS_WIDTH / 2, 240);
        
        // Start prompt (blinking)
        const blink = Math.sin(performance.now() / 500) > 0;
        if (blink) {
            ctx.fillStyle = '#8B6F47';
            ctx.font = '16px sans-serif';
            ctx.fillText('点击任意位置开始', CANVAS_WIDTH / 2, 500);
        }
        
        // Paw prints decoration
        ctx.fillStyle = 'rgba(139, 111, 71, 0.15)';
        ctx.font = '24px serif';
        const t = performance.now() / 2000;
        for (let i = 0; i < 5; i++) {
            const px = 30 + i * 80;
            const py = 600 + Math.sin(t + i * 0.5) * 10;
            ctx.fillText('🐾', px, py);
        }
    },

    // ===== TUTORIAL =====
    drawTutorial(ctx, tutorialStep) {
        // Semi-transparent overlay for instructions
        ctx.save();
        
        switch (tutorialStep) {
            case 0:
                // Left/right arrows
                ctx.globalAlpha = 0.6;
                ctx.fillStyle = '#FFFFFF';
                // Left arrow
                ctx.beginPath();
                ctx.moveTo(CANVAS_WIDTH * 0.15, CANVAS_HEIGHT * 0.5);
                ctx.lineTo(CANVAS_WIDTH * 0.22, CANVAS_HEIGHT * 0.45);
                ctx.lineTo(CANVAS_WIDTH * 0.22, CANVAS_HEIGHT * 0.55);
                ctx.closePath();
                ctx.fill();
                // Right arrow
                ctx.beginPath();
                ctx.moveTo(CANVAS_WIDTH * 0.85, CANVAS_HEIGHT * 0.5);
                ctx.lineTo(CANVAS_WIDTH * 0.78, CANVAS_HEIGHT * 0.45);
                ctx.lineTo(CANVAS_WIDTH * 0.78, CANVAS_HEIGHT * 0.55);
                ctx.closePath();
                ctx.fill();
                
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 16px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('点按左右移动', CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.42);
                break;
                
            case 1:
                // Up swipe arrow
                ctx.globalAlpha = 0.6;
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.moveTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.35);
                ctx.lineTo(CANVAS_WIDTH / 2 - 15, CANVAS_HEIGHT * 0.42);
                ctx.lineTo(CANVAS_WIDTH / 2 + 15, CANVAS_HEIGHT * 0.42);
                ctx.closePath();
                ctx.fill();
                
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 16px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('上滑跳跃', CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.5);
                break;
                
            case 2:
                ctx.globalAlpha = 0.8;
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 16px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('长按加速冲刺', CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.4);
                break;
        }
        
        ctx.restore();
    },

    // ===== ENDING ANIMATIONS =====
    // Image cache for ending images
    _endingImages: {},
    
    drawEndingAnimation(ctx, ending, imageIndex) {
        // imageIndex: 0-3 for images 1-4
        ctx.save();
        
        // Map ending type to image prefix
        let endingPrefix = '1'; // default to home
        if (ending === 'adopted') {
            endingPrefix = '2';
        } else if (ending === 'wanderer') {
            endingPrefix = '3';
        }
        
        // Clamp imageIndex to 0-3
        imageIndex = Math.max(0, Math.min(3, imageIndex));
        
        // Load and draw the image
        const imagePath = `js/images/end/${endingPrefix}.${imageIndex + 1}.png`;
        this.drawEndingImage(ctx, imagePath);
        
        ctx.restore();
    },
    
    drawEndingImage(ctx, imagePath) {
        // Load image if not cached
        if (!this._endingImages[imagePath]) {
            this._endingImages[imagePath] = {
                img: new Image(),
                loaded: false
            };
            this._endingImages[imagePath].img.onload = () => {
                this._endingImages[imagePath].loaded = true;
            };
            this._endingImages[imagePath].img.src = imagePath;
        }
        
        const imageData = this._endingImages[imagePath];
        if (imageData.loaded) {
            // Draw image to fill canvas
            ctx.drawImage(imageData.img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        } else {
            // Fallback: draw a loading screen
            ctx.fillStyle = '#F5DEB3';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            ctx.fillStyle = '#8B6F47';
            ctx.font = '20px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('加载中...', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        }
    },

    // ===== RESULT CARD =====
    // scrollY: how many pixels the card content has been scrolled down (0 = top)
    drawResultCard(ctx, result, scrollY) {
        if (scrollY === undefined) scrollY = 0;

        // Background
        const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        grad.addColorStop(0, '#FFF8F0');
        grad.addColorStop(1, '#FFE4B5');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // Card frame dimensions
        const cardX = 30;
        const cardY = 40;
        const cardW = CANVAS_WIDTH - 60;
        const cardH = CANVAS_HEIGHT - 80;
        
        // Card shadow
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        this.roundRect(ctx, cardX + 3, cardY + 3, cardW, cardH, 16);
        ctx.fill();
        
        // Card background
        ctx.fillStyle = '#FFFFFF';
        this.roundRect(ctx, cardX, cardY, cardW, cardH, 16);
        ctx.fill();
        
        // Card border
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        this.roundRect(ctx, cardX, cardY, cardW, cardH, 16);
        ctx.stroke();

        // Clip to card area so scrolled content doesn't bleed outside
        ctx.save();
        this.roundRect(ctx, cardX, cardY, cardW, cardH, 16);
        ctx.clip();

        // All content is drawn offset by -scrollY
        let yPos = cardY + 80 - scrollY;
        
        // Cat breed drawing (image is 120px tall, centered at yPos)
        this.drawCatBreedIcon(ctx, CANVAS_WIDTH / 2, yPos, result.breedCode);
        yPos += 80;
        
        // Sparkles
        ctx.fillStyle = '#FFD700';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨ 你的猫格是 ✨', CANVAS_WIDTH / 2, yPos);
        yPos += 30;
        
        // Breed name
        ctx.fillStyle = '#8B6F47';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(result.breedInfo.name, CANVAS_WIDTH / 2, yPos);
        yPos += 35;
        
        // Tagline
        ctx.fillStyle = '#A08060';
        ctx.font = '13px sans-serif';
        // Word wrap tagline
        this.drawWrappedText(ctx, result.breedInfo.tagline, CANVAS_WIDTH / 2, yPos, cardW - 40, 18);
        yPos += 40;
        
        // Dimension bars
        const dimensions = ['d1', 'd2', 'd3', 'd4'];
        for (const dim of dimensions) {
            const info = DIMENSION_INFO[dim];
            const score = result.scores[dim];
            
            // Label
            ctx.fillStyle = '#666';
            ctx.font = '13px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(info.name, cardX + 20, yPos);
            
            // Bar background
            const barX = cardX + 70;
            const barW = cardW - 120;
            const barH = 14;
            ctx.fillStyle = '#EEEEEE';
            this.roundRect(ctx, barX, yPos - 10, barW, barH, 7);
            ctx.fill();
            
            // Bar fill (gradient)
            const fillW = barW * score / 100;
            if (fillW > 0) {
                const barGrad = ctx.createLinearGradient(barX, 0, barX + fillW, 0);
                barGrad.addColorStop(0, info.gradient[0]);
                barGrad.addColorStop(1, info.gradient[1]);
                ctx.fillStyle = barGrad;
                this.roundRect(ctx, barX, yPos - 10, Math.max(fillW, 7), barH, 7);
                ctx.fill();
            }
            
            // Score number
            ctx.fillStyle = '#333';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(Math.round(score), cardX + cardW - 15, yPos);
            
            yPos += 30;
        }
        
        yPos += 10;
        
        // Tags
        ctx.fillStyle = '#8B6F47';
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('性格标签：', cardX + 20, yPos);
        yPos += 22;
        
        // Tag pills
        ctx.textAlign = 'center';
        let tagX = cardX + 20;
        for (const tag of result.tags) {
            const tagW = ctx.measureText(tag).width + 16;
            if (tagX + tagW > cardX + cardW - 10) {
                tagX = cardX + 20;
                yPos += 26;
            }
            ctx.fillStyle = '#FFF0E0';
            this.roundRect(ctx, tagX, yPos - 14, tagW, 22, 11);
            ctx.fill();
            ctx.fillStyle = '#8B6F47';
            ctx.font = '11px sans-serif';
            ctx.fillText(tag, tagX + tagW / 2, yPos + 1);
            tagX += tagW + 8;
        }
        
        yPos += 40;
        
        // Description (long text — measure actual height)
        ctx.fillStyle = '#666';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        const descLineHeight = 17;
        const descLines = this.measureWrappedLines(ctx, result.description, cardW - 40);
        this.drawWrappedText(ctx, result.description, CANVAS_WIDTH / 2, yPos, cardW - 40, descLineHeight);
        yPos += descLines * descLineHeight + 20;
        
        // Restart button
        const btnW = 160;
        const btnH = 44;
        const btnX = CANVAS_WIDTH / 2 - btnW / 2;
        const btnY = yPos;
        
        ctx.fillStyle = '#FFB347';
        this.roundRect(ctx, btnX, btnY, btnW, btnH, 22);
        ctx.fill();
        
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('再测一次 🔄', CANVAS_WIDTH / 2, btnY + 28);
        
        // Store button bounds for click detection (adjusted for scroll)
        this._restartBtn = { x: btnX, y: btnY, w: btnW, h: btnH };

        // Store total content height for scroll clamping
        // contentHeight = distance from top of content to bottom of button + padding
        const contentBottom = btnY + btnH + 20 + scrollY; // un-scroll to get real content height
        this._resultContentHeight = contentBottom - (cardY + 40); // relative to content start

        // End clip region
        ctx.restore();

        // Scroll indicator: show down-arrow hint if content overflows
        const cardBottom = cardY + cardH;
        const maxScroll = Math.max(0, this._resultContentHeight - cardH + 40);
        if (maxScroll > 0 && scrollY < maxScroll) {
            const arrowAlpha = 0.5 + 0.3 * Math.sin(performance.now() / 400);
            ctx.save();
            ctx.globalAlpha = arrowAlpha;
            ctx.fillStyle = '#8B6F47';
            ctx.font = '20px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('▼', CANVAS_WIDTH / 2, cardBottom - 8);
            ctx.restore();
        }
    },

    // ===== CAT BREED IMAGE CACHE =====
    // Stores { img: HTMLImageElement, loaded: boolean } per breed code
    _catImages: {},

    // Breed code → image filename mapping
    _breedImageMap: {
        'SAVC': '橘猫',
        'SAVR': '暹罗猫',
        'SALC': '布偶猫',
        'SALR': '卷毛德文猫',
        'SIVC': '银渐层',
        'SIVR': '缅因猫',
        'SILC': '波斯猫',
        'SILR': '俄罗斯蓝猫',
        'AAVC': '黑猫',
        'AAVR': '阿比西尼亚猫',
        'AALC': '美短',
        'AALR': '孟买猫',
        'AIVC': '狸花猫',
        'AIVR': '豹猫',
        'AILC': '挪威森林猫',
        'AILR': '奶牛猫',
    },

    // Preload all 16 cat breed images
    preloadCatImages() {
        for (const [code, name] of Object.entries(this._breedImageMap)) {
            const entry = { img: new Image(), loaded: false };
            const encodedPath = 'js/images/16cats/' + encodeURIComponent(name) + '.png';
            const rawPath = 'js/images/16cats/' + name + '.png';
            
            entry.img.onload = () => {
                entry.loaded = true;
                console.log('✓ Loaded cat image:', name, 'from:', encodedPath);
            };
            entry.img.onerror = () => {
                console.warn('✗ Failed to load from encoded path:', encodedPath, '- trying raw path:', rawPath);
                // Retry with raw (non-encoded) path in case server handles Chinese filenames natively
                const fallbackImg = new Image();
                fallbackImg.onload = () => {
                    entry.img = fallbackImg;
                    entry.loaded = true;
                    console.log('✓ Loaded cat image (raw path):', name, 'from:', rawPath);
                };
                fallbackImg.onerror = () => {
                    console.error('✗ Failed to load cat image (both paths):', name, 'encoded:', encodedPath, 'raw:', rawPath);
                };
                fallbackImg.src = rawPath;
            };
            
            // Set src AFTER defining callbacks to ensure they're called
            entry.img.src = encodedPath;
            
            // Also check if image is already cached/loaded (for cached images)
            if (entry.img.complete && entry.img.naturalWidth > 0) {
                entry.loaded = true;
                console.log('✓ Cat image already cached:', name);
            }
            
            this._catImages[code] = entry;
        }
    },

    drawCatBreedIcon(ctx, x, y, breedCode) {
        const entry = this._catImages[breedCode];
        const drawSize = 120; // display size in pixels (square)

        // Check if image is loaded: use both loaded flag and img.complete for robustness
        const isLoaded = entry && entry.loaded && entry.img && entry.img.complete && entry.img.naturalWidth > 0;

        if (isLoaded) {
            ctx.save();
            try {
                // Draw image centered at (x, y)
                ctx.drawImage(entry.img, x - drawSize / 2, y - drawSize / 2, drawSize, drawSize);
            } catch (e) {
                console.warn('Error drawing cat image for breed', breedCode, ':', e);
                // Fall through to placeholder
            }
            ctx.restore();
        } else {
            // Fallback: placeholder while image loads (or on error)
            if (!entry) {
                console.warn('No image entry for breed code:', breedCode);
            } else if (!entry.loaded) {
                console.warn('Image not marked as loaded for breed code:', breedCode);
            }
            
            ctx.save();
            ctx.fillStyle = '#FFE4B5';
            ctx.beginPath();
            ctx.arc(x, y, drawSize / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#8B6F47';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🐱', x, y);
            ctx.textBaseline = 'alphabetic';
            ctx.restore();
        }
    },

    // Helper: word wrap text
    drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
        const chars = text.split('');
        let line = '';
        let currentY = y;
        
        for (let i = 0; i < chars.length; i++) {
            const testLine = line + chars[i];
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && line.length > 0) {
                ctx.fillText(line, x, currentY);
                line = chars[i];
                currentY += lineHeight;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line, x, currentY);
    },

    // Helper: count how many lines drawWrappedText would produce (for height calculation)
    measureWrappedLines(ctx, text, maxWidth) {
        const chars = text.split('');
        let line = '';
        let lineCount = 1;
        for (let i = 0; i < chars.length; i++) {
            const testLine = line + chars[i];
            if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
                line = chars[i];
                lineCount++;
            } else {
                line = testLine;
            }
        }
        return lineCount;
    },

    // Check if restart button was clicked
    isRestartButtonClicked(gameX, gameY) {
        if (!this._restartBtn) return false;
        const btn = this._restartBtn;
        return gameX >= btn.x && gameX <= btn.x + btn.w &&
               gameY >= btn.y && gameY <= btn.y + btn.h;
    },

    _restartBtn: null,

    // ===== GAME OVER SCREEN =====
    drawGameOver(ctx, elapsed) {
        const cx = CANVAS_WIDTH / 2;
        const cy = CANVAS_HEIGHT / 2;

        // Fade-in progress (0→1 over 600ms)
        const fadeIn = Math.min(elapsed / 600, 1);

        // Dark background with slight red tint
        const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        bgGrad.addColorStop(0, '#1A0A0A');
        bgGrad.addColorStop(0.5, '#2D1010');
        bgGrad.addColorStop(1, '#1A0A0A');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.save();
        ctx.globalAlpha = fadeIn;

        // Subtle particle-like dots in background
        const t = elapsed / 1000;
        ctx.fillStyle = 'rgba(255, 80, 80, 0.08)';
        for (let i = 0; i < 20; i++) {
            const px = ((i * 73 + t * 15) % CANVAS_WIDTH);
            const py = ((i * 97 + t * 8) % CANVAS_HEIGHT);
            ctx.beginPath();
            ctx.arc(px, py, 2 + (i % 3), 0, Math.PI * 2);
            ctx.fill();
        }

        // Broken heart icon (drawn with canvas arcs)
        const heartY = cy - 180;
        const heartSize = 38;
        ctx.save();
        ctx.translate(cx, heartY);

        // Left half of heart (slightly tilted)
        ctx.save();
        ctx.rotate(-0.08);
        ctx.fillStyle = '#CC2222';
        ctx.beginPath();
        ctx.moveTo(0, heartSize * 0.3);
        ctx.bezierCurveTo(-heartSize * 1.0, -heartSize * 0.3, -heartSize * 1.0, -heartSize * 0.9, 0, -heartSize * 0.3);
        ctx.fill();
        ctx.restore();

        // Right half of heart (slightly tilted other way)
        ctx.save();
        ctx.rotate(0.08);
        ctx.fillStyle = '#AA1111';
        ctx.beginPath();
        ctx.moveTo(0, heartSize * 0.3);
        ctx.bezierCurveTo(heartSize * 1.0, -heartSize * 0.3, heartSize * 1.0, -heartSize * 0.9, 0, -heartSize * 0.3);
        ctx.fill();
        ctx.restore();

        // Crack line down the middle
        ctx.strokeStyle = '#1A0A0A';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -heartSize * 0.9);
        ctx.lineTo(6, -heartSize * 0.3);
        ctx.lineTo(-4, heartSize * 0.1);
        ctx.lineTo(2, heartSize * 0.35);
        ctx.stroke();

        ctx.restore(); // heart

        // "你失败了" — large title
        const titlePulse = 1 + Math.sin(t * 2.5) * 0.03;
        ctx.save();
        ctx.translate(cx, cy - 80);
        ctx.scale(titlePulse, titlePulse);
        ctx.font = 'bold 52px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillText('你失败了', 3, 3);
        // Main text with gradient
        const titleGrad = ctx.createLinearGradient(-100, -30, 100, 30);
        titleGrad.addColorStop(0, '#FF6B6B');
        titleGrad.addColorStop(0.5, '#FF3333');
        titleGrad.addColorStop(1, '#FF6B6B');
        ctx.fillStyle = titleGrad;
        ctx.fillText('你失败了', 0, 0);
        ctx.restore();

        // Divider line
        ctx.strokeStyle = 'rgba(255, 80, 80, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - 100, cy - 40);
        ctx.lineTo(cx + 100, cy - 40);
        ctx.stroke();

        // Subtitle message
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillText('还是别当猫了，做个人吧', cx + 2, cy + 2);
        ctx.fillStyle = '#F0C0C0';
        ctx.fillText('还是别当猫了，做个人吧', cx, cy);

        // Tap to restart prompt (blink after 800ms)
        if (elapsed > 800) {
            const blinkAlpha = 0.5 + 0.5 * Math.sin(t * 3.5);
            ctx.globalAlpha = fadeIn * blinkAlpha;
            ctx.font = '18px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#FFAAAA';
            ctx.fillText('点击屏幕重新开始', cx, cy + 80);
        }

        // Small sad cat face at bottom
        ctx.globalAlpha = fadeIn * 0.6;
        ctx.save();
        ctx.translate(cx, cy + 160);
        // Head
        ctx.fillStyle = '#888888';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        // Ears
        ctx.beginPath();
        ctx.moveTo(-18, -14);
        ctx.lineTo(-24, -30);
        ctx.lineTo(-8, -20);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(18, -14);
        ctx.lineTo(24, -30);
        ctx.lineTo(8, -20);
        ctx.closePath();
        ctx.fill();
        // Sad eyes (downward arcs)
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-8, -4, 5, Math.PI * 0.1, Math.PI * 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(8, -4, 5, Math.PI * 0.1, Math.PI * 0.9);
        ctx.stroke();
        // Sad mouth
        ctx.beginPath();
        ctx.arc(0, 12, 7, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        // Tear drop
        ctx.fillStyle = '#88CCFF';
        ctx.beginPath();
        ctx.arc(-8, 6, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.restore(); // fadeIn globalAlpha
    }
};
