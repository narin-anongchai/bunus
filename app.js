// --- Screen Orchestration, Virtual Lab, & Highscores ---

const App = {
    activeScreenId: 'menuScreen',
    achievements: [
        { id: 'first_score', title: 'ปฏิกิริยาแรก', desc: 'ทำคะแนนแรกได้ในเกม', icon: '🧪', unlocked: false },
        { id: 'reach_lvl2', title: 'นักสะสมตัวละลาย', desc: 'เข้าสู่ด่านที่ 2 ในโหมดแคมเปญ', icon: '🧂', unlocked: false },
        { id: 'reach_lvl4', title: 'ผู้กลั่นสารละลาย', desc: 'เข้าสู่ด่านที่ 4 ในโหมดแคมเปญ', icon: '💎', unlocked: false },
        { id: 'win_campaign', title: 'ศาสตราจารย์เกียรติยศ', desc: 'เอาชนะโหมดแคมเปญสำเร็จ!', icon: '🏆', unlocked: false },
        { id: 'endless_150', title: 'ตำนานนักซิ่งไร้ขอบเขต', desc: 'ทำคะแนนมากกว่า 150 ในโหมดไร้สิ้นสุด', icon: '⚡', unlocked: false },
        { id: 'virtual_lab_3', title: 'นักทดลองจำลองห้องแล็บ', desc: 'ทดลองละลายสารสำเร็จ 3 ครั้ง', icon: '🔬', unlocked: false }
    ],
    
    // Virtual Lab simulation animations state
    labSim: {
        canvas: null,
        ctx: null,
        particles: [],
        animId: null,
        successCount: 0
    },

    init() {
        // Create float bubble particles on background main menu
        this.initStartScreenBubbles();

        // Load saved player name
        const savedName = localStorage.getItem('chemRiderPlayerName') || '';
        const nameInput = document.getElementById('playerNameInput');
        if (nameInput) nameInput.value = savedName;

        // Highscore setup
        this.updateHighScoreDisplay();
        
        // Initialize achievements state from localStorage
        this.loadAchievements();

        // Bind settings adjustments
        this.bindSettingsEvents();

        // Set up Virtual Lab inputs
        this.initVirtualLab();

        // Wire game hooks
        this.setupGameHooks();
        
        // Show main menu
        this.showScreen('menuScreen');
    },

    showScreen(screenId) {
        // Toggle Active screen
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) targetScreen.classList.add('active');
        
        this.activeScreenId = screenId;
        
        // Custom screen enters
        if (screenId === 'menuScreen') {
            AudioEngine.stopBGM();
            this.stopLabSim();
        } else if (screenId === 'gameScreen') {
            this.stopLabSim();
            AudioEngine.startBGM();
        } else if (screenId === 'libraryScreen') {
            this.startLabSimLoop();
            this.triggerLabSimulation();
        } else if (screenId === 'achievementsScreen') {
            this.stopLabSim();
            this.toggleHonorsTab(this.honorsTab);
        } else {
            this.stopLabSim();
        }
    },

    selectedMode: 'campaign',

    launchDifficultySelect(mode) {
        const nameInput = document.getElementById('playerNameInput');
        const name = nameInput ? nameInput.value.trim() : '';

        if (!name) {
            // Shake the name input card for negative feedback
            const card = document.getElementById('playerNameCard');
            if (card) {
                card.classList.add('shake');
                card.style.borderColor = 'var(--neon-magenta)';
                setTimeout(() => {
                    card.classList.remove('shake');
                    card.style.borderColor = 'var(--border-glow)';
                }, 400);
            }
            if (nameInput) {
                nameInput.focus();
                nameInput.style.borderColor = 'var(--neon-magenta)';
                setTimeout(() => nameInput.style.borderColor = 'var(--border-glow)', 1000);
            }
            AudioEngine.playSFX('wrong');
            return;
        }

        // Save valid name to local storage
        localStorage.setItem('chemRiderPlayerName', name);

        this.selectedMode = mode;
        this.showScreen('difficultyScreen');
    },

    selectDifficulty(diff) {
        GameEngine.difficulty = diff;
        this.showScreen('gameScreen');
        GameEngine.start(this.selectedMode);
    },

    honorsTab: 'leaderboard', // 'leaderboard' or 'achievements'
    leaderboardMode: 'campaign', // 'campaign' or 'endless'

    toggleHonorsTab(tab) {
        this.honorsTab = tab;
        const btnL = document.getElementById('tabBtnLeaderboard');
        const btnA = document.getElementById('tabBtnAchievements');
        const secL = document.getElementById('leaderboardSection');
        const secA = document.getElementById('achievementsSection');

        if (tab === 'leaderboard') {
            if (btnL) btnL.classList.add('active');
            if (btnA) btnA.classList.remove('active');
            if (secL) secL.style.display = 'flex';
            if (secA) secA.style.display = 'none';
            this.renderLeaderboard();
        } else {
            if (btnL) btnL.classList.remove('active');
            if (btnA) btnA.classList.add('active');
            if (secL) secL.style.display = 'none';
            if (secA) secA.style.display = 'block';
            this.renderAchievementsGrid();
        }
    },

    toggleLeaderboardMode(mode) {
        this.leaderboardMode = mode;
        const btnC = document.getElementById('subTabBtnCampaign');
        const btnE = document.getElementById('subTabBtnEndless');

        if (mode === 'campaign') {
            if (btnC) btnC.classList.add('active');
            if (btnE) btnE.classList.remove('active');
        } else {
            if (btnC) btnC.classList.remove('active');
            if (btnE) btnE.classList.add('active');
        }
        this.renderLeaderboard();
    },

    renderLeaderboard() {
        const tbody = document.getElementById('leaderboardTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';
        const rawScores = localStorage.getItem(`chemRiderLeaderboard_${this.leaderboardMode}`);
        let scores = [];
        if (rawScores) {
            try {
                scores = JSON.parse(rawScores);
            } catch (e) {
                console.error("Failed to parse leaderboard scores:", e);
            }
        }

        // Pad leaderboard to 5 rows
        const displayScores = [...scores];
        while (displayScores.length < 5) {
            displayScores.push({ name: '-', score: '-', difficulty: '-', date: '-' });
        }

        displayScores.forEach((entry, idx) => {
            const row = document.createElement('tr');
            row.style.borderBottom = '1px solid rgba(255, 255, 255, 0.05)';
            
            // Highlight top 3 ranks
            let rankHtml = `${idx + 1}`;
            if (idx === 0 && entry.score !== '-') rankHtml = '<i class="fa-solid fa-trophy" style="color: #ffb703; filter: drop-shadow(0 0 4px #ffb703);"></i>';
            else if (idx === 1 && entry.score !== '-') rankHtml = '<i class="fa-solid fa-medal" style="color: #cbd5e1;"></i>';
            else if (idx === 2 && entry.score !== '-') rankHtml = '<i class="fa-solid fa-medal" style="color: #b45309;"></i>';

            let diffText = '-';
            let diffColor = 'inherit';
            if (entry.difficulty === 'easy') { diffText = 'ง่าย'; diffColor = 'var(--neon-green)'; }
            else if (entry.difficulty === 'medium') { diffText = 'กลาง'; diffColor = 'var(--neon-yellow)'; }
            else if (entry.difficulty === 'hard') { diffText = 'ยาก'; diffColor = 'var(--neon-magenta)'; }

            row.innerHTML = `
                <td style="padding: 10px 4px; text-align: center; font-weight: bold;">${rankHtml}</td>
                <td style="padding: 10px 4px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 140px;">${entry.name}</td>
                <td style="padding: 10px 4px; text-align: right; font-weight: bold; color: var(--neon-cyan);">${entry.score}</td>
                <td style="padding: 10px 4px; text-align: center; font-weight: bold; color: ${diffColor}; font-size: 0.8rem;">${diffText}</td>
                <td style="padding: 10px 4px; text-align: right; color: var(--text-muted); font-size: 0.75rem;">${entry.date}</td>
            `;
            tbody.appendChild(row);
        });
    },

    registerNewScore(name, score, mode, difficulty) {
        if (!name || name === '-') return;
        const key = `chemRiderLeaderboard_${mode}`;
        const rawScores = localStorage.getItem(key);
        let scores = [];
        if (rawScores) {
            try {
                scores = JSON.parse(rawScores);
            } catch (e) {
                console.error("Failed to parse leaderboard scores:", e);
            }
        }

        scores.push({
            name: name,
            score: score,
            difficulty: difficulty,
            date: new Date().toLocaleDateString('th-TH').slice(0, 5) // short date DD/MM
        });

        // Sort descending
        scores.sort((a, b) => b.score - a.score);

        // Slice to Top 5
        scores = scores.slice(0, 5);

        localStorage.setItem(key, JSON.stringify(scores));
    },

    // --- Audio and Settings Controls ---
    bindSettingsEvents() {
        const masterVolSlider = document.getElementById('volumeMaster');
        const bgmVolSlider = document.getElementById('volumeBGM');
        const sfxVolSlider = document.getElementById('volumeSFX');
        const speechToggle = document.getElementById('speechToggle');
        
        // Initialize Audio Engine values
        AudioEngine.init();
        
        if (masterVolSlider) {
            masterVolSlider.addEventListener('input', (e) => {
                AudioEngine.setMasterVolume(parseFloat(e.target.value));
            });
        }
        if (bgmVolSlider) {
            bgmVolSlider.addEventListener('input', (e) => {
                AudioEngine.setBGMVolume(parseFloat(e.target.value));
            });
        }
        if (sfxVolSlider) {
            sfxVolSlider.addEventListener('input', (e) => {
                AudioEngine.setSFXVolume(parseFloat(e.target.value));
            });
        }
        if (speechToggle) {
            speechToggle.addEventListener('change', (e) => {
                AudioEngine.toggleSpeech(e.target.checked);
            });
        }
    },

    // --- High Scores & Achievements Storage ---
    updateHighScoreDisplay() {
        const campaignHS = localStorage.getItem('chemRiderCampaignHighScore') || 0;
        const endlessHS = localStorage.getItem('chemRiderEndlessHighScore') || 0;
        
        const cHSDisplay = document.getElementById('campaignHighScore');
        const eHSDisplay = document.getElementById('endlessHighScore');
        
        if (cHSDisplay) cHSDisplay.innerText = campaignHS;
        if (eHSDisplay) eHSDisplay.innerText = endlessHS;
    },

    saveHighScore(mode, score) {
        if (mode === 'campaign') {
            const currentHS = parseInt(localStorage.getItem('chemRiderCampaignHighScore') || '0');
            if (score > currentHS) {
                localStorage.setItem('chemRiderCampaignHighScore', score);
            }
        } else {
            const currentHS = parseInt(localStorage.getItem('chemRiderEndlessHighScore') || '0');
            if (score > currentHS) {
                localStorage.setItem('chemRiderEndlessHighScore', score);
            }
        }
        this.updateHighScoreDisplay();
    },

    loadAchievements() {
        const saved = localStorage.getItem('chemRiderAchievements');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.achievements.forEach(ach => {
                    if (parsed[ach.id] !== undefined) {
                        ach.unlocked = parsed[ach.id];
                    }
                });
            } catch (e) {
                console.error("Failed to load achievements:", e);
            }
        }
        this.renderAchievementsGrid();
    },

    unlockAchievement(id) {
        const ach = this.achievements.find(a => a.id === id);
        if (ach && !ach.unlocked) {
            ach.unlocked = true;
            
            // Save state
            const state = {};
            this.achievements.forEach(a => { state[a.id] = a.unlocked; });
            localStorage.setItem('chemRiderAchievements', JSON.stringify(state));
            
            // Render updates
            this.renderAchievementsGrid();
            
            // Trigger visual splash notification
            this.showAchievementBanner(ach);
            AudioEngine.playSFX('correct');
        }
    },

    renderAchievementsGrid() {
        const grid = document.getElementById('achievementsGrid');
        if (!grid) return;
        
        grid.innerHTML = '';
        this.achievements.forEach(ach => {
            const card = document.createElement('div');
            card.className = `glass-panel achievement-card ${ach.unlocked ? 'unlocked' : ''}`;
            card.innerHTML = `
                <div class="ach-icon-container">
                    ${ach.unlocked ? ach.icon : '<i class="fa-solid fa-lock"></i>'}
                </div>
                <div class="ach-info">
                    <h4>${ach.title}</h4>
                    <p>${ach.desc}</p>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    showAchievementBanner(ach) {
        // Dynamic banner element
        const banner = document.createElement('div');
        banner.className = 'glass-panel';
        banner.style.position = 'absolute';
        banner.style.top = '20px';
        banner.style.left = '50%';
        banner.style.transform = 'translateX(-50%)';
        banner.style.border = '2.5px solid var(--neon-green)';
        banner.style.boxShadow = 'var(--glow-green)';
        banner.style.zIndex = '99';
        banner.style.display = 'flex';
        banner.style.alignItems = 'center';
        banner.style.gap = '12px';
        banner.style.minWidth = '280px';
        banner.style.animation = 'slide-in-down 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        
        banner.innerHTML = `
            <div style="font-size: 2.2rem; filter: drop-shadow(0 0 6px var(--neon-green));">${ach.icon}</div>
            <div>
                <div style="font-weight:bold; color:var(--neon-green); font-size:0.85rem; font-family:var(--font-sci);">ACHIEVEMENT UNLOCKED!</div>
                <div style="font-weight:700; font-size:1.05rem;">${ach.title}</div>
            </div>
        `;

        document.getElementById('gameContainer').appendChild(banner);

        // Slide out and remove
        setTimeout(() => {
            banner.style.animation = 'slide-out-up 0.4s ease-in forwards';
            setTimeout(() => banner.remove(), 400);
        }, 3200);
    },

    // --- Game Engine Hookups ---
    setupGameHooks() {
        GameEngine.init('gameCanvas');
        
        GameEngine.onScoreChange = (score) => {
            const scoreDisplay = document.getElementById('scoreDisplay');
            if (scoreDisplay) scoreDisplay.innerText = score;
            
            // Check first score achievement
            if (score > 0) {
                this.unlockAchievement('first_score');
            }
            if (GameEngine.mode === 'endless' && score >= 150) {
                this.unlockAchievement('endless_150');
            }
        };

        GameEngine.onLivesChange = (lives) => {
            const display = document.getElementById('livesDisplay');
            if (display) {
                let hearts = '';
                for (let i = 0; i < lives; i++) hearts += '❤️';
                display.innerText = hearts || '💀';
            }
        };

        GameEngine.onLevelChange = (lvl, mission) => {
            // Update level values in HUD
            const levelVal = document.getElementById('levelVal');
            if (levelVal) levelVal.innerText = lvl;
            
            const targetVal = document.getElementById('missionTargetVal');
            if (targetVal) targetVal.innerText = mission.text;
            
            // Check achievements
            if (lvl === 2) this.unlockAchievement('reach_lvl2');
            if (lvl === 4) this.unlockAchievement('reach_lvl4');
        };

        GameEngine.onGameOver = (score) => {
            const name = localStorage.getItem('chemRiderPlayerName') || 'ผู้เล่นนิรนาม';
            this.registerNewScore(name, score, GameEngine.mode, GameEngine.difficulty);
            this.saveHighScore(GameEngine.mode, score);
            
            // Populate screen scores
            const finalScore = document.getElementById('finalScore');
            if (finalScore) finalScore.innerText = score;
            
            const maxScoreDisplay = document.getElementById('gameOverHighScore');
            if (maxScoreDisplay) {
                const max = localStorage.getItem(
                    GameEngine.mode === 'campaign' ? 'chemRiderCampaignHighScore' : 'chemRiderEndlessHighScore'
                ) || 0;
                maxScoreDisplay.innerText = max;
            }

            this.showScreen('gameOverScreen');
        };

        GameEngine.onWin = (score) => {
            const name = localStorage.getItem('chemRiderPlayerName') || 'ผู้เล่นนิรนาม';
            this.registerNewScore(name, score, 'campaign', GameEngine.difficulty);
            this.saveHighScore('campaign', score);
            this.unlockAchievement('win_campaign');
            
            const winScore = document.getElementById('winScore');
            if (winScore) winScore.innerText = score;
            
            this.showScreen('winScreen');
        };
    },

    // --- Virtual Science Simulator Engine ---
    initVirtualLab() {
        this.labSim.canvas = document.getElementById('beakerCanvas');
        this.labSim.ctx = this.labSim.canvas.getContext('2d');
        
        // Selectors
        const soluteSelect = document.getElementById('labSolute');
        const solventSelect = document.getElementById('labSolvent');
        
        // Populate drop-downs dynamically from ChemicalDB
        soluteSelect.innerHTML = '';
        Object.keys(ChemicalDB.solutes).forEach(key => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.innerText = ChemicalDB.solutes[key].name;
            soluteSelect.appendChild(opt);
        });

        solventSelect.innerHTML = '';
        Object.keys(ChemicalDB.solvents).forEach(key => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.innerText = ChemicalDB.solvents[key].name;
            solventSelect.appendChild(opt);
        });

        // Sliders
        const tempSlider = document.getElementById('labTemp');
        const tempVal = document.getElementById('labTempVal');
        
        if (tempSlider && tempVal) {
            tempSlider.addEventListener('input', (e) => {
                tempVal.innerText = `${e.target.value}°C`;
                this.triggerLabSimulation();
            });
        }

        // Segment Tabs (Stirring and Particle Size)
        const stirringTabs = document.querySelectorAll('#stirringTabs .step-tab');
        stirringTabs.forEach((tab, index) => {
            tab.addEventListener('click', () => {
                stirringTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.triggerLabSimulation();
            });
        });

        const sizeTabs = document.querySelectorAll('#sizeTabs .step-tab');
        sizeTabs.forEach((tab, index) => {
            tab.addEventListener('click', () => {
                sizeTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.triggerLabSimulation();
            });
        });

        // Change select triggers
        soluteSelect.addEventListener('change', () => this.triggerLabSimulation());
        solventSelect.addEventListener('change', () => this.triggerLabSimulation());
    },

    triggerLabSimulation() {
        const soluteId = document.getElementById('labSolute').value;
        const solventId = document.getElementById('labSolvent').value;
        const temp = parseInt(document.getElementById('labTemp').value);
        
        // Get active index
        let stirring = 0;
        document.querySelectorAll('#stirringTabs .step-tab').forEach((tab, idx) => {
            if (tab.classList.contains('active')) stirring = idx;
        });

        let size = 0;
        document.querySelectorAll('#sizeTabs .step-tab').forEach((tab, idx) => {
            if (tab.classList.contains('active')) size = idx;
        });

        // Run simulation physics
        const result = runDissolveSimulation(soluteId, solventId, temp, stirring, size);
        
        // Update explanation HTML/Text
        const report = document.getElementById('labExplanation');
        if (report) {
            // Very simple parser for markdown markers in description
            let parsedHtml = result.explanation
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/⏱️ (.*?)\n/g, '<div style="margin-bottom: 8px;"><i class="fa-solid fa-clock text-blue-400"></i> $1</div>')
                .replace(/🔬 (.*?)\n/g, '<div style="color:var(--neon-cyan); font-weight:700; border-bottom: 1.5px dashed var(--border-glow); padding-bottom:4px; margin-bottom:10px;"><i class="fa-solid fa-flask"></i> $1</div>')
                .replace(/- (.*?)\n/g, '<div style="margin-left: 8px; margin-bottom: 6px;"><i class="fa-solid fa-angle-right text-green-400"></i> $1</div>')
                .replace(/\n/g, '<br>');
            
            report.innerHTML = parsedHtml;
        }

        // Play result sound and TTS
        if (result.dissolves) {
            this.labSim.successCount++;
            if (this.labSim.successCount >= 3) {
                this.unlockAchievement('virtual_lab_3');
            }
        }

        // Adjust beaker liquid height & color
        const liquidEl = document.getElementById('beakerLiquid');
        if (liquidEl) {
            liquidEl.style.height = result.dissolves ? '90px' : '55px'; // dissolve = full volume, else base solvent
            liquidEl.style.backgroundColor = result.color;
        }

        // Configure particles dispersion
        this.resetLabParticles(soluteId, result.dissolves, result.time, stirring);
    },

    resetLabParticles(soluteId, dissolves, time, stirring) {
        const solute = ChemicalDB.solutes[soluteId];
        const count = soluteId === 'naphthalene' || soluteId === 'borneol' ? 35 : 45;
        
        this.labSim.particles = [];
        
        if (!dissolves) {
            // Clumped particles at bottom (not dissolved)
            for (let i = 0; i < count; i++) {
                this.labSim.particles.push({
                    x: 20 + Math.random() * 56,
                    y: 105 + Math.random() * 10, // settles at the very bottom
                    vx: 0,
                    vy: 0,
                    size: 3.5 + Math.random() * 2,
                    color: solute.baseColor,
                    dissolved: false
                });
            }
        } else {
            // Particles floating around and disappearing based on dissolving speed
            // Stirring speeds up motion
            const particleSpeed = 0.5 + stirring * 1.2;
            const lifespan = time * 60; // in frames (approx)

            for (let i = 0; i < count; i++) {
                this.labSim.particles.push({
                    x: 10 + Math.random() * 76,
                    y: 40 + Math.random() * 70,
                    vx: (Math.random() - 0.5) * particleSpeed,
                    vy: (Math.random() - 0.5) * particleSpeed,
                    size: 2.5 + Math.random() * 3,
                    color: solute.baseColor,
                    dissolved: true,
                    life: lifespan + Math.random() * 180,
                    maxLife: lifespan + 180
                });
            }
        }
    },

    startLabSimLoop() {
        this.stopLabSim();
        
        const updateAndDraw = () => {
            const ctx = this.labSim.ctx;
            const canvas = this.labSim.canvas;
            if (!ctx || !canvas) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw particles inside laboratory beaker simulation
            this.labSim.particles.forEach(p => {
                if (p.dissolved) {
                    // Particle moves
                    p.x += p.vx;
                    p.y += p.vy;
                    
                    // Bounce boundaries (beaker inner dimensions)
                    if (p.x < 8 || p.x > 88) p.vx *= -1;
                    if (p.y < 35 || p.y > 115) p.vy *= -1;
                    
                    // Fade out as it dissolves
                    p.life--;
                    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
                } else {
                    ctx.globalAlpha = 0.95;
                }
                
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = 1;

            this.labSim.animId = requestAnimationFrame(updateAndDraw);
        };
        
        updateAndDraw();
    },

    stopLabSim() {
        if (this.labSim.animId) {
            cancelAnimationFrame(this.labSim.animId);
            this.labSim.animId = null;
        }
    },

    // --- Floating Bubbles Effect for Start Menu Background ---
    initStartScreenBubbles() {
        const container = document.getElementById('startBubbles');
        if (!container) return;

        // Spawn a bubble every 800ms
        setInterval(() => {
            if (this.activeScreenId !== 'menuScreen' && this.activeScreenId !== 'difficultyScreen') return;
            
            const b = document.createElement('div');
            b.className = 'bubble';
            
            const size = 15 + Math.random() * 45;
            b.style.width = `${size}px`;
            b.style.height = `${size}px`;
            
            // Random horizontal location
            b.style.left = `${Math.random() * 100}%`;
            
            // Random duration
            const duration = 5 + Math.random() * 6;
            b.style.animationDuration = `${duration}s`;
            
            container.appendChild(b);
            
            // Delete after transition finishes
            setTimeout(() => b.remove(), duration * 1000);
        }, 800);
    }
};

// Start application when page loaded
window.addEventListener('DOMContentLoaded', () => {
    App.init();
});
