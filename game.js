// --- Canvas Arcade Game Engine ---

const GameEngine = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    laneWidth: 0,
    
    isPlaying: false,
    isPaused: false,
    animationId: null,
    frameCount: 0,
    
    // Gameplay variables
    score: 0,
    lives: 3,
    baseSpeed: 4,
    speedMultiplier: 1,
    level: 1,
    mode: 'campaign', // 'campaign' or 'endless'
    
    // Entities
    player: {
        lane: 1,
        x: 0, // current animated X
        y: 0,
        width: 70,
        height: 90,
        tilt: 0,
        liquidLevel: 0.6,
        liquidColor: '#00f2fe'
    },
    
    items: [],
    particles: [],
    obstacles: [],
    
    // Game level definitions (from chemistry.js)
    currentMission: null,
    
    // Active power-ups states
    powerups: {
        shield: { active: false, timer: 0 },
        slow: { active: false, timer: 0 },
        double: { active: false, timer: 0 }
    },
    
    // Handlers
    onScoreChange: null,
    onLivesChange: null,
    onLevelChange: null,
    onGameOver: null,
    onWin: null,

    init(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        
        // Input bindings
        this.canvas.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Window resize binding
        window.addEventListener('resize', () => this.resize());
    },

    resize() {
        if (!this.canvas) return;
        const container = this.canvas.parentElement;
        this.width = container.clientWidth;
        this.height = container.clientHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.laneWidth = this.width / 3;
        
        this.player.y = this.height - 150;
        this.player.x = this.getLaneCenterX(this.player.lane);
    },

    getLaneCenterX(lane) {
        return (lane * this.laneWidth) + (this.laneWidth / 2);
    },

    handlePointerDown(e) {
        if (!this.isPlaying || this.isPaused) return;
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        
        if (x < this.laneWidth) {
            this.setPlayerLane(0);
        } else if (x < this.laneWidth * 2) {
            this.setPlayerLane(1);
        } else {
            this.setPlayerLane(2);
        }
    },

    handleKeyDown(e) {
        if (!this.isPlaying || this.isPaused) return;
        if ((e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') && this.player.lane > 0) {
            this.setPlayerLane(this.player.lane - 1);
        }
        if ((e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') && this.player.lane < 2) {
            this.setPlayerLane(this.player.lane + 1);
        }
    },

    setPlayerLane(newLane) {
        if (newLane === this.player.lane) return;
        
        // Create quick side slosh effect
        const diff = newLane - this.player.lane;
        this.player.tilt = -diff * 0.25;
        this.player.lane = newLane;
        
        AudioEngine.playSFX('click');
    },

    difficulty: 'medium', // 'easy', 'medium', or 'hard'

    start(mode = 'campaign') {
        this.resize(); // Recalculate dimensions once screen container is active and visible
        this.isPlaying = true;
        this.isPaused = false;
        this.mode = mode;
        this.score = 0;
        
        // Adjust starting lives and speed based on difficulty
        if (this.difficulty === 'easy') {
            this.lives = 5;
            this.speedMultiplier = 0.75;
        } else if (this.difficulty === 'hard') {
            this.lives = 2;
            this.speedMultiplier = 1.35;
        } else {
            this.lives = 3;
            this.speedMultiplier = 1.0;
        }
        
        this.level = 1;
        this.frameCount = 0;
        this.items = [];
        this.particles = [];
        this.obstacles = [];
        
        // Reset powerups
        this.powerups.shield.active = false;
        this.powerups.shield.timer = 0;
        this.powerups.slow.active = false;
        this.powerups.slow.timer = 0;
        this.powerups.double.active = false;
        this.powerups.double.timer = 0;
        
        // Set up first mission
        this.updateMission();
        
        // Reset player pos
        this.player.lane = 1;
        this.player.x = this.getLaneCenterX(1);
        this.player.tilt = 0;
        
        // Trigger UI updates
        if (this.onScoreChange) this.onScoreChange(this.score);
        if (this.onLivesChange) this.onLivesChange(this.lives);
        if (this.onLevelChange) this.onLevelChange(this.level, this.currentMission);
        
        // Start loops
        this.loop();
    },

    pause() {
        this.isPaused = true;
    },

    resume() {
        this.isPaused = false;
        this.loop();
    },

    stop() {
        this.isPlaying = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    },

    updateMission() {
        if (this.mode === 'campaign') {
            const levelData = CampaignLevels[this.level - 1];
            if (levelData) {
                this.currentMission = {
                    target: levelData.target,
                    text: levelData.text,
                    title: levelData.title,
                    speed: levelData.speed,
                    targetScore: levelData.targetScore
                };
                // Set color scheme based on level
                if (levelData.target === 'solvent') this.player.liquidColor = '#00f2fe';
                else if (levelData.target === 'solute') this.player.liquidColor = '#ffb703';
                else if (levelData.target === 'factor') this.player.liquidColor = '#f35588';
                else if (levelData.target === 'solution') this.player.liquidColor = '#00f5a0';
            }
        } else {
            // Endless mode: Randomize target every 40 points
            const missionOptions = [
                { target: "solvent", text: "เก็บ 'ตัวทำละลาย' (Solvent)" },
                { target: "solute", text: "เก็บ 'ตัวละลาย' (Solute)" },
                { target: "factor", text: "เก็บ 'ปัจจัยเร่งการละลาย'" },
                { target: "solution", text: "เก็บ 'สารละลายเนื้อเดียว'" }
            ];
            const randIdx = Math.floor(Math.random() * missionOptions.length);
            this.currentMission = missionOptions[randIdx];
            this.currentMission.title = "ตะลุยแดนไร้สิ้นสุด";
            this.currentMission.speed = 4 + (this.score / 100);
            this.currentMission.targetScore = Infinity;
            
            // Adjust player color
            const target = this.currentMission.target;
            if (target === 'solvent') this.player.liquidColor = '#00f2fe';
            else if (target === 'solute') this.player.liquidColor = '#ffb703';
            else if (target === 'factor') this.player.liquidColor = '#f35588';
            else if (target === 'solution') this.player.liquidColor = '#00f5a0';
        }
    },

    spawnItem() {
        const speed = this.currentMission.speed * this.speedMultiplier;
        
        // Spawn interval: scales with game speed
        const interval = Math.max(70, Math.floor(280 / speed));
        
        if (this.frameCount % interval === 0) {
            // Choose lane with correct answer
            const correctLane = Math.floor(Math.random() * 3);
            
            // Filter chemistry database
            const correctDataList = ChemicalDB.knowledgeBase.filter(k => k.type === this.currentMission.target);
            const wrongDataList = ChemicalDB.knowledgeBase.filter(k => k.type !== this.currentMission.target);
            
            // Occasionally spawn a power-up or an obstacle instead of normal items
            let spawnSpecialChance = 0.18;
            let powerupRatio = 0.55;
            if (this.difficulty === 'easy') {
                spawnSpecialChance = 0.12;
                powerupRatio = 0.75;
            } else if (this.difficulty === 'hard') {
                spawnSpecialChance = 0.26;
                powerupRatio = 0.35;
            }
            
            const spawnSpecial = Math.random() < spawnSpecialChance;
            
            for (let i = 0; i < 3; i++) {
                if (spawnSpecial && Math.random() < 0.35 && i !== correctLane) {
                    // Spawn a Powerup or an Obstacle
                    const isPowerup = Math.random() < powerupRatio;
                    if (isPowerup) {
                        const types = ['shield', 'slow', 'double'];
                        const powerupType = types[Math.floor(Math.random() * types.length)];
                        
                        let label, color;
                        if (powerupType === 'shield') { label = "🛡️ บาเรีย"; color = "#00f2fe"; }
                        else if (powerupType === 'slow') { label = "❄️ แช่แข็ง"; color = "#9d4edd"; }
                        else if (powerupType === 'double') { label = "✨ คูณสอง"; color = "#ffb703"; }

                        this.items.push({
                            lane: i,
                            y: -80,
                            width: this.laneWidth * 0.8,
                            height: 48,
                            isPowerup: true,
                            powerupType: powerupType,
                            label: label,
                            color: color,
                            active: true
                        });
                    } else {
                        // Obstacle (Liquid Spill/Toxic waste)
                        this.items.push({
                            lane: i,
                            y: -80,
                            width: this.laneWidth * 0.7,
                            height: 52,
                            isObstacle: true,
                            label: "⚠️ สารปนเปื้อน",
                            color: "#f35588",
                            active: true
                        });
                    }
                } else {
                    // Normal Chemistry Item
                    let itemData;
                    if (i === correctLane) {
                        itemData = correctDataList[Math.floor(Math.random() * correctDataList.length)];
                    } else {
                        itemData = wrongDataList[Math.floor(Math.random() * wrongDataList.length)];
                    }

                    this.items.push({
                        lane: i,
                        y: -80,
                        width: this.laneWidth * 0.82,
                        height: 54,
                        isPowerup: false,
                        isObstacle: false,
                        data: itemData,
                        active: true
                    });
                }
            }
        }
    },

    createSplashParticles(x, y, color, count = 12) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 6;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5, // slightly upward blast
                size: 2 + Math.random() * 4,
                color: color,
                alpha: 1,
                decay: 0.02 + Math.random() * 0.03
            });
        }
    },

    createBubblesFromPlayer() {
        if (this.frameCount % 5 === 0) {
            const px = this.player.x + (Math.random() - 0.5) * (this.player.width - 25);
            const py = this.player.y + 20 + Math.random() * (this.player.height - 40);
            this.particles.push({
                x: px,
                y: py,
                vx: (Math.random() - 0.5) * 0.8,
                vy: -1 - Math.random() * 1.8,
                size: 1 + Math.random() * 3,
                color: this.player.liquidColor,
                alpha: 0.6,
                decay: 0.015
            });
        }
    },

    updateEntities() {
        const speed = this.currentMission.speed * this.speedMultiplier;
        
        // 1. Spawning
        this.spawnItem();
        
        // 2. Smoothly animate player X position to center of lane
        const targetX = this.getLaneCenterX(this.player.lane);
        this.player.x += (targetX - this.player.x) * 0.22;
        
        // Smoothly decay player tilt back to 0
        this.player.tilt += (0 - this.player.tilt) * 0.12;

        // 3. Update active power-ups
        Object.keys(this.powerups).forEach(key => {
            const pw = this.powerups[key];
            if (pw.active) {
                pw.timer -= 1000 / 60; // Subtract milliseconds (approx 60fps)
                
                // Show floating badge updates in app
                const badge = document.getElementById(`powerup-${key}`);
                if (badge) {
                    const sec = Math.ceil(pw.timer / 1000);
                    badge.querySelector('.time-left').innerText = `${sec}s`;
                }

                if (pw.timer <= 0) {
                    pw.active = false;
                    // Remove badge from DOM
                    const badgeEl = document.getElementById(`powerup-${key}`);
                    if (badgeEl) badgeEl.remove();
                    
                    // Restore state
                    if (key === 'slow') {
                        this.speedMultiplier = 1;
                        document.getElementById('gameCanvas').style.filter = 'none';
                    }
                }
            }
        });

        // 4. Update items
        this.items.forEach(item => {
            if (!item.active) return;
            
            // Adjust speed if slow power-up is active
            const currentSpeed = this.powerups.slow.active ? speed * 0.55 : speed;
            item.y += currentSpeed;
            
            // Check collision with player beaker
            const playerLeft = this.player.x - this.player.width / 2;
            const playerRight = this.player.x + this.player.width / 2;
            const playerTop = this.player.y;
            const playerBottom = this.player.y + this.player.height;
            
            const itemLeft = this.getLaneCenterX(item.lane) - item.width / 2;
            const itemRight = this.getLaneCenterX(item.lane) + item.width / 2;
            const itemTop = item.y;
            const itemBottom = item.y + item.height;
            
            // AABB Collision overlap check
            if (itemLeft < playerRight && itemRight > playerLeft &&
                itemTop < playerBottom && itemBottom > playerTop) {
                
                item.active = false;
                this.handleCollision(item);
            }
        });

        // Clean up out of bounds items
        this.items = this.items.filter(item => item.y < this.height && item.active);

        // 5. Update particles
        this.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
        });
        
        this.particles = this.particles.filter(p => p.alpha > 0);
        
        // Spawn ambient bubbles from player beaker liquid
        this.createBubblesFromPlayer();
    },

    handleCollision(item) {
        const cx = this.getLaneCenterX(item.lane);
        
        if (item.isPowerup) {
            // Gather Powerup
            AudioEngine.playSFX('shield');
            this.createSplashParticles(cx, this.player.y, item.color, 16);
            this.activatePowerup(item.powerupType);
            return;
        }

        if (item.isObstacle) {
            // Collision with Obstacle
            this.triggerDamage("ชนสารปนเปื้อน!");
            this.createSplashParticles(cx, this.player.y, "#f35588", 20);
            return;
        }

        // Normal chemical item collision check
        if (item.data.type === this.currentMission.target) {
            // Correct Target!
            let scoreInc = 10;
            if (this.powerups.double.active) {
                scoreInc = 20;
            }
            
            this.score += scoreInc;
            if (this.onScoreChange) this.onScoreChange(this.score);
            
            AudioEngine.playSFX('correct');
            AudioEngine.speak(item.data.speech);
            
            this.createSplashParticles(cx, this.player.y, this.player.liquidColor, 15);
            
            // Check campaign level complete
            if (this.mode === 'campaign' && this.score >= this.currentMission.targetScore) {
                this.levelUp();
            } else if (this.mode === 'endless' && this.score % 50 === 0) {
                // Change mission in endless mode
                this.updateMission();
                if (this.onLevelChange) this.onLevelChange(this.level, this.currentMission);
            }
        } else {
            // Wrong chemistry target collision!
            this.triggerDamage(`เก็บผิด! ${item.data.label} ไม่ใช่เป้าหมาย`);
            this.createSplashParticles(cx, this.player.y, '#ef4444', 18);
        }
    },

    activatePowerup(type) {
        // Toggle active state
        this.powerups[type].active = true;
        this.powerups[type].timer = type === 'slow' ? 8000 : 10000; // 8s or 10s duration
        
        // Apply time slow logic
        if (type === 'slow') {
            this.speedMultiplier = 0.55;
            // Add blue matrix screen tint
            document.getElementById('gameCanvas').style.filter = 'hue-rotate(60deg) saturate(1.2)';
            AudioEngine.playSFX('slow');
        }

        // Add float power-up badge in UI
        let container = document.querySelector('.powerup-indicators');
        if (!container) return;

        // Check if badge exists
        let badge = document.getElementById(`powerup-${type}`);
        if (!badge) {
            badge = document.createElement('div');
            badge.id = `powerup-${type}`;
            badge.className = `powerup-badge`;
            
            let icon = '';
            if (type === 'shield') { icon = '🛡️'; badge.style.borderColor = 'var(--neon-cyan)'; }
            else if (type === 'slow') { icon = '❄️'; badge.style.borderColor = 'var(--neon-purple)'; }
            else if (type === 'double') { icon = '✨'; badge.style.borderColor = 'var(--neon-yellow)'; }

            badge.innerHTML = `<span>${icon}</span> <span class="time-left">10s</span>`;
            container.appendChild(badge);
        }
    },

    triggerDamage(reason) {
        // Check if shield power-up is active
        if (this.powerups.shield.active) {
            this.powerups.shield.active = false;
            const shieldEl = document.getElementById('powerup-shield');
            if (shieldEl) shieldEl.remove();
            AudioEngine.playSFX('shield'); // bubble pop sound
            return;
        }

        // Otherwise decrease health
        this.lives--;
        if (this.onLivesChange) this.onLivesChange(this.lives);
        
        // Play wrong buzzer
        AudioEngine.playSFX('wrong');
        
        // Shake screen layout
        const container = document.getElementById('gameContainer');
        if (container) {
            container.classList.add('shake');
            setTimeout(() => container.classList.remove('shake'), 400);
        }
        
        // Red flash indicator
        const flash = document.getElementById('damageFlash');
        if (flash) {
            flash.classList.add('flash-trigger');
            setTimeout(() => flash.classList.remove('flash-trigger'), 350);
        }

        if (this.lives <= 0) {
            this.gameOver();
        }
    },

    levelUp() {
        this.level++;
        AudioEngine.playSFX('levelup');
        
        if (this.level > CampaignLevels.length) {
            // Victory win condition
            this.winCampaign();
        } else {
            // Animate text announce
            const announce = document.getElementById('levelAnnounce');
            if (announce) {
                announce.innerText = `LEVEL UP! \n${CampaignLevels[this.level-1].title}`;
                announce.classList.add('show');
                this.isPaused = true;
                
                setTimeout(() => {
                    announce.classList.remove('show');
                    this.isPaused = false;
                    this.updateMission();
                    if (this.onLevelChange) this.onLevelChange(this.level, this.currentMission);
                    this.loop();
                }, 2000);
            }
        }
    },

    gameOver() {
        this.stop();
        AudioEngine.playSFX('gameover');
        if (this.onGameOver) this.onGameOver(this.score);
    },

    winCampaign() {
        this.stop();
        AudioEngine.playSFX('levelup');
        if (this.onWin) this.onWin(this.score);
    },

    // --- Canvas Rendering Pipeline ---
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // 1. Draw sci-fi road and lane lines with perspective effect
        this.drawSciFiConveyor();
        
        // 2. Draw active items/capsules
        this.items.forEach(item => this.drawItem(item));
        
        // 3. Draw particles (sparks & bubbles)
        this.drawParticles();
        
        // 4. Draw player beaker
        this.drawPlayerBeaker();
    },

    drawSciFiConveyor() {
        // Perspective road grid lines
        this.ctx.fillStyle = '#060a12';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Horizon line styling
        const horizonY = this.height * 0.15;
        
        // Draw vertical grid perspective lines
        this.ctx.strokeStyle = 'rgba(0, 242, 254, 0.18)';
        this.ctx.lineWidth = 2.5;
        this.ctx.beginPath();
        
        // Left lane border
        this.ctx.moveTo(this.laneWidth, horizonY);
        this.ctx.lineTo(this.laneWidth, this.height);
        
        // Right lane border
        this.ctx.moveTo(this.laneWidth * 2, horizonY);
        this.ctx.lineTo(this.laneWidth * 2, this.height);
        this.ctx.stroke();

        // Glowing outer borders
        this.ctx.strokeStyle = 'rgba(0, 242, 254, 0.4)';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.moveTo(4, 0); this.ctx.lineTo(4, this.height);
        this.ctx.moveTo(this.width - 4, 0); this.ctx.lineTo(this.width - 4, this.height);
        this.ctx.stroke();

        // Horizontal scrolling bars (conveyor belts)
        const scrollSpeed = (this.currentMission.speed * this.speedMultiplier) * (this.powerups.slow.active ? 0.55 : 1);
        const barSpacing = 90;
        const lineOffset = (this.frameCount * scrollSpeed) % barSpacing;
        
        this.ctx.strokeStyle = 'rgba(0, 242, 254, 0.08)';
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        for (let y = horizonY + lineOffset; y < this.height; y += barSpacing) {
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
        }
        this.ctx.stroke();
    },

    drawItem(item) {
        const cx = this.getLaneCenterX(item.lane);
        const radius = 12;
        
        this.ctx.save();
        
        // 1. Draw glowing neon capsule box
        this.ctx.shadowBlur = 10;
        
        let boxColor = '#3b82f6';
        let strokeColor = '#60a5fa';
        
        if (item.isPowerup) {
            boxColor = item.color;
            strokeColor = '#ffffff';
            this.ctx.shadowColor = item.color;
        } else if (item.isObstacle) {
            boxColor = '#dc2626';
            strokeColor = '#ef4444';
            this.ctx.shadowColor = '#f35588';
        } else {
            // Normal chemical items
            // Give them soft cyan glow
            this.ctx.shadowColor = 'rgba(0, 242, 254, 0.5)';
            boxColor = '#0f172a';
            strokeColor = 'var(--neon-cyan)';
        }

        // Draw rounded rectangle container
        this.ctx.fillStyle = boxColor;
        this.ctx.strokeStyle = strokeColor;
        this.ctx.lineWidth = 2.5;
        
        this.ctx.beginPath();
        this.ctx.roundRect(cx - item.width / 2, item.y, item.width, item.height, radius);
        this.ctx.fill();
        this.ctx.stroke();
        
        // 2. Draw text label
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 15px Sarabun';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        const textY = item.y + item.height / 2;
        let displayText = item.isPowerup || item.isObstacle ? item.label : item.data.label;
        
        this.ctx.fillText(displayText, cx, textY);
        this.ctx.restore();
    },

    drawPlayerBeaker() {
        const px = this.player.x;
        const py = this.player.y;
        const pw = this.player.width;
        const ph = this.player.height;
        
        this.ctx.save();
        
        // Center rotation transform for tilting
        this.ctx.translate(px, py + ph / 2);
        this.ctx.rotate(this.player.tilt);
        this.ctx.translate(-px, -(py + ph / 2));
        
        // 1. Draw glowing protective shield bubble if power-up active
        if (this.powerups.shield.active) {
            this.ctx.save();
            this.ctx.shadowColor = 'var(--neon-cyan)';
            this.ctx.shadowBlur = 18;
            this.ctx.strokeStyle = 'rgba(0, 242, 254, 0.8)';
            this.ctx.lineWidth = 3;
            this.ctx.fillStyle = 'rgba(0, 242, 254, 0.08)';
            this.ctx.beginPath();
            this.ctx.arc(px, py + ph/2, Math.max(pw, ph) * 0.65, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
            this.ctx.restore();
        }

        // 2. Draw Liquid inside Beaker
        const liquidHeight = ph * this.player.liquidLevel;
        const liquidY = py + ph - liquidHeight - 4;
        
        this.ctx.fillStyle = this.player.liquidColor;
        this.ctx.beginPath();
        // Left beaker boundary padding
        this.ctx.moveTo(px - pw / 2 + 6, liquidY);
        // Sloshing wave on top of liquid inside
        const waveAmp = 4;
        const waveFreq = 0.08;
        const phase = this.frameCount * 0.15;
        
        for (let x = px - pw / 2 + 6; x <= px + pw / 2 - 6; x += 2) {
            const rx = x - px;
            const slosh = Math.sin(rx * waveFreq + phase) * waveAmp + (rx * this.player.tilt * 0.8);
            this.ctx.lineTo(x, liquidY + slosh);
        }
        
        this.ctx.lineTo(px + pw / 2 - 6, py + ph - 6);
        this.ctx.lineTo(px - pw / 2 + 6, py + ph - 6);
        this.ctx.closePath();
        this.ctx.fill();

        // 3. Draw glass beaker beaker outline container
        this.ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
        this.ctx.lineWidth = 4.5;
        this.ctx.beginPath();
        
        // Beaker neck lip left
        this.ctx.moveTo(px - pw / 2 - 4, py);
        this.ctx.lineTo(px - pw / 2 + 4, py);
        
        // Neck left and body slope down
        this.ctx.lineTo(px - pw / 2 + 4, py + 20);
        this.ctx.lineTo(px - pw / 2 + 1, py + ph - 10);
        
        // Bottom curve base
        this.ctx.quadraticCurveTo(px - pw / 2 + 1, py + ph, px - pw / 2 + 10, py + ph);
        this.ctx.lineTo(px + pw / 2 - 10, py + ph);
        this.ctx.quadraticCurveTo(px + pw / 2 - 1, py + ph, px + pw / 2 - 1, py + ph - 10);
        
        // Body slope up and neck right
        this.ctx.lineTo(px + pw / 2 - 4, py + 20);
        this.ctx.lineTo(px + pw / 2 - 4, py);
        
        // Beaker lip right
        this.ctx.lineTo(px + pw / 2 + 4, py);
        this.ctx.stroke();

        // Draw measurement markings on beaker glass
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        
        // 200ml line
        this.ctx.moveTo(px - pw/2 + 12, py + ph - 25);
        this.ctx.lineTo(px - pw/2 + 22, py + ph - 25);
        
        // 400ml line
        this.ctx.moveTo(px - pw/2 + 10, py + ph - 48);
        this.ctx.lineTo(px - pw/2 + 20, py + ph - 48);
        
        // 600ml line
        this.ctx.moveTo(px - pw/2 + 8, py + ph - 70);
        this.ctx.lineTo(px - pw/2 + 16, py + ph - 70);
        
        this.ctx.stroke();

        this.ctx.restore();
    },

    drawParticles() {
        this.particles.forEach(p => {
            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.shadowColor = p.color;
            this.ctx.shadowBlur = 6;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    },

    loop() {
        if (!this.isPlaying || this.isPaused) return;
        
        this.frameCount++;
        this.updateEntities();
        this.draw();
        
        this.animationId = requestAnimationFrame(() => this.loop());
    }
};
