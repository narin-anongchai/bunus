// --- Synthesizer & Sound FX Engine (Web Audio API) ---

const AudioEngine = {
    ctx: null,
    masterGain: null,
    bgmGain: null,
    sfxGain: null,
    
    isPlayingBGM: false,
    bgmInterval: null,
    currentStep: 0,
    tempo: 120, // BPM
    
    volume: {
        master: 0.5,
        bgm: 0.3,
        sfx: 0.7
    },

    speechEnabled: true,

    init() {
        if (this.ctx) return;
        
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            
            // Set up Gains
            this.masterGain = this.ctx.createGain();
            this.bgmGain = this.ctx.createGain();
            this.sfxGain = this.ctx.createGain();
            
            this.masterGain.connect(this.ctx.destination);
            this.bgmGain.connect(this.masterGain);
            this.sfxGain.connect(this.masterGain);
            
            this.setMasterVolume(this.volume.master);
            this.setBGMVolume(this.volume.bgm);
            this.setSFXVolume(this.volume.sfx);
        } catch (e) {
            console.error("Web Audio API is not supported in this browser:", e);
        }
    },

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    setMasterVolume(vol) {
        this.volume.master = Math.max(0, Math.min(1, vol));
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(this.volume.master, this.ctx.currentTime);
        }
    },

    setBGMVolume(vol) {
        this.volume.bgm = Math.max(0, Math.min(1, vol));
        if (this.bgmGain && this.ctx) {
            this.bgmGain.gain.setValueAtTime(this.volume.bgm, this.ctx.currentTime);
        }
    },

    setSFXVolume(vol) {
        this.volume.sfx = Math.max(0, Math.min(1, vol));
        if (this.sfxGain && this.ctx) {
            this.sfxGain.gain.setValueAtTime(this.volume.sfx, this.ctx.currentTime);
        }
    },

    // --- Sound Effects Synthesis ---
    playSFX(type) {
        this.init();
        this.resume();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;

        if (type === 'click') {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.sfxGain);
            
            osc.frequency.setValueAtTime(1000, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.08);
            
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
            
            osc.start(now);
            osc.stop(now + 0.08);
        }
        else if (type === 'correct') {
            // Rising Science-Chime
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            notes.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                
                osc.connect(gain);
                gain.connect(this.sfxGain);
                
                const timeOffset = idx * 0.05;
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + timeOffset);
                
                gain.gain.setValueAtTime(0, now + timeOffset);
                gain.gain.linearRampToValueAtTime(0.2, now + timeOffset + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + 0.15);
                
                osc.start(now + timeOffset);
                osc.stop(now + timeOffset + 0.2);
            });
        }
        else if (type === 'wrong') {
            // Dissolving/Sizzling fail buzz
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            
            osc1.connect(filter);
            osc2.connect(filter);
            filter.connect(gain);
            gain.connect(this.sfxGain);
            
            osc1.type = 'sawtooth';
            osc1.frequency.setValueAtTime(150, now);
            osc1.frequency.linearRampToValueAtTime(60, now + 0.35);
            
            osc2.type = 'sawtooth';
            osc2.frequency.setValueAtTime(147, now);
            osc2.frequency.linearRampToValueAtTime(57, now + 0.35);
            
            filter.type = 'lowpass';
            filter.Q.setValueAtTime(8, now);
            filter.frequency.setValueAtTime(800, now);
            filter.frequency.exponentialRampToValueAtTime(100, now + 0.35);
            
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            
            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + 0.35);
            osc2.stop(now + 0.35);
        }
        else if (type === 'levelup') {
            // Heroic Level up arpeggio
            const duration = 0.5;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.sfxGain);
            
            osc.type = 'sine';
            const fSeq = [392, 523.25, 659.25, 783.99, 1046.50, 1318.51]; // G4, C5, E5, G5, C6, E6
            fSeq.forEach((f, i) => {
                osc.frequency.setValueAtTime(f, now + i * 0.08);
            });
            
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
            
            osc.start(now);
            osc.stop(now + duration);
        }
        else if (type === 'shield') {
            // Bubbling shield sound
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.sfxGain);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(300, now);
            
            // Sweep frequency up & down quickly to sound bubble-like
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.15);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.3);
            
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(800, now);
            filter.Q.setValueAtTime(4, now);
            
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            
            osc.start(now);
            osc.stop(now + 0.3);
        }
        else if (type === 'slow') {
            // Slow motion warp down
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.sfxGain);
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(800, now);
            osc.frequency.exponentialRampToValueAtTime(150, now + 0.4);
            
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            
            osc.start(now);
            osc.stop(now + 0.4);
        }
        else if (type === 'gameover') {
            // Sad detuned descending sweep
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.sfxGain);
            
            osc1.type = 'triangle';
            osc1.frequency.setValueAtTime(220, now);
            osc1.frequency.linearRampToValueAtTime(55, now + 1.2);
            
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(223, now); // slightly detuned
            osc2.frequency.linearRampToValueAtTime(53, now + 1.2);
            
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.linearRampToValueAtTime(0.1, now + 0.8);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
            
            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + 1.2);
            osc2.stop(now + 1.2);
        }
    },

    // --- Background Procedural Music (Arpeggiated Retro Beat) ---
    startBGM() {
        this.init();
        this.resume();
        if (!this.ctx || this.isPlayingBGM) return;

        this.isPlayingBGM = true;
        this.currentStep = 0;
        
        const stepDuration = 60 / this.tempo / 4; // Sixteenth note duration
        
        // Music loop scheduling
        let nextTickTime = this.ctx.currentTime;
        
        const scheduleMusic = () => {
            while (nextTickTime < this.ctx.currentTime + 0.1) {
                this.playStep(nextTickTime);
                nextTickTime += stepDuration;
                this.currentStep = (this.currentStep + 1) % 16;
            }
        };

        this.bgmInterval = setInterval(scheduleMusic, 25);
    },

    stopBGM() {
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
        this.isPlayingBGM = false;
    },

    playStep(time) {
        if (!this.ctx) return;

        const step = this.currentStep;
        
        // 1. Synth Bassline (Retro Cyberpunk Pattern)
        // Bass notes (A Minor progression: A, G, F, E)
        const bassProgression = [
            110.00, 110.00, 110.00, 110.00, // A2 (steps 0-3)
            97.99,  97.99,  97.99,  97.99,  // G2 (steps 4-7)
            87.31,  87.31,  87.31,  87.31,  // F2 (steps 8-11)
            82.41,  82.41,  82.41,  82.41   // E2 (steps 12-15)
        ];
        
        // Bass trigger pattern: 16-step grid
        // 1 = play note, 0 = rest
        const bassPattern = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0];
        
        if (bassPattern[step] === 1) {
            const freq = bassProgression[step];
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.bgmGain);
            
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, time);
            
            // Acid bass filter sweep
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(300, time);
            filter.frequency.exponentialRampToValueAtTime(1000, time + 0.05);
            filter.frequency.exponentialRampToValueAtTime(150, time + 0.15);
            filter.Q.setValueAtTime(6, time);
            
            gain.gain.setValueAtTime(0.08, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
            
            osc.start(time);
            osc.stop(time + 0.2);
        }

        // 2. Synthesized Kick Drum (Deep boom)
        const kickPattern = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
        if (kickPattern[step] === 1) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.bgmGain);
            
            osc.frequency.setValueAtTime(120, time);
            osc.frequency.exponentialRampToValueAtTime(40, time + 0.12);
            
            gain.gain.setValueAtTime(0.22, time);
            gain.gain.linearRampToValueAtTime(0.01, time + 0.12);
            
            osc.start(time);
            osc.stop(time + 0.13);
        }

        // 3. Hi-Hat (Synthesized noise)
        const hatPattern = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1];
        if (hatPattern[step] === 1) {
            // White-noise hi-hat approximation via low-amplitude high-frequency square wave
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.bgmGain);
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(8000 + Math.random() * 2000, time);
            
            filter.type = 'highpass';
            filter.frequency.setValueAtTime(7000, time);
            
            gain.gain.setValueAtTime(0.03, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
            
            osc.start(time);
            osc.stop(time + 0.05);
        }

        // 4. Subtle Melodic Arpeggio (on steps 4-7, 12-15)
        // High sparkling notes in A minor
        const arpPattern = [0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0];
        const arpNotes = [880.00, 987.77, 1046.50, 1318.51]; // A5, B5, C6, E6
        
        if (arpPattern[step] === 1) {
            const noteFreq = arpNotes[step % arpNotes.length];
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.bgmGain);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(noteFreq, time);
            
            gain.gain.setValueAtTime(0.015, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
            
            osc.start(time);
            osc.stop(time + 0.22);
        }
    },

    // --- Speech Synthesis Wrapper (Web Speech API) ---
    speak(text) {
        if (!this.speechEnabled) return;
        const synth = window.speechSynthesis;
        if (synth.speaking) {
            synth.cancel();
        }
        
        const utterThis = new SpeechSynthesisUtterance(text);
        utterThis.lang = 'th-TH';
        utterThis.rate = 1.05;
        utterThis.volume = this.volume.master * this.volume.sfx;
        synth.speak(utterThis);
    },

    toggleSpeech(enabled) {
        this.speechEnabled = enabled;
        if (!enabled) {
            window.speechSynthesis.cancel();
        }
    }
};
