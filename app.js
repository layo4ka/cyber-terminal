/**
 * K0ZIK CYBERNETICS - Core Web Application Logic
 * Pure ES6 Vanilla Javascript - Zero Dependencies
 */

document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initSpotlight();
    initScrollReveal();
    initMobileNav();
    initTerminal();
    initServiceIntegration();
    initBackgroundMatrix();
    initInteractiveClicks();
    initGlobe();
});

// ==========================================
// 1. WEB AUDIO API SYNTHESIZER (ZERO DEPS)
// ==========================================
const CyberSynth = {
    ctx: null,

    init() {
        if (!this.ctx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                this.ctx = new AudioContextClass();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    playKey() {
        this.init();
        if (!this.ctx) return;
        
        // Short cyber click sound
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.05);
        
        gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
    },

    playBeep(freq = 800, duration = 0.1, vol = 0.05) {
        this.init();
        if (!this.ctx) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        
        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    },

    playAlarm() {
        this.init();
        if (!this.ctx) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(880, this.ctx.currentTime + 0.4);
        
        gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.5);
    },

    playExplosion() {
        this.init();
        if (!this.ctx) return;
        
        const duration = 1.5;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        // Generate white noise
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = buffer;
        
        // Filter to make it a deep rumble
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + duration);
        
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        
        noiseNode.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        
        // Also add a low square wave synth sweep
        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.type = 'square';
        subOsc.frequency.setValueAtTime(100, this.ctx.currentTime);
        subOsc.frequency.linearRampToValueAtTime(10, this.ctx.currentTime + 0.8);
        subGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
        subGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);
        
        subOsc.connect(subGain);
        subGain.connect(this.ctx.destination);
        
        noiseNode.start();
        subOsc.start();
        
        noiseNode.stop(this.ctx.currentTime + duration);
        subOsc.stop(this.ctx.currentTime + duration);
    }
};

// ==========================================
// 2. PRELOADER BOOT SEQUENCE
// ==========================================
function initPreloader() {
    const preloader = document.getElementById('preloader');
    const log = document.getElementById('preloader-log');
    const bar = document.getElementById('preloader-bar');
    const pct = document.getElementById('preloader-pct');
    
    if (!preloader) return;

    const bootLines = [
        { text: 'K0ZIK BIOS v4.81 (C) 2026', delay: 100, type: 'info' },
        { text: 'CPU: CYBER-CORE AMD-64 @ 4.80GHz', delay: 200, type: 'info' },
        { text: 'RAM: 65536MB OK', delay: 350, type: 'success' },
        { text: 'CONNECTING TO NET MAIN DATA GRID...', delay: 500, type: 'info' },
        { text: 'SECURE HANDSHAKE: SHIELD v2.4 ACTIVATED', delay: 650, type: 'success' },
        { text: 'COMPILING VANILLA JS MODULES...', delay: 800, type: 'info' },
        { text: 'LOAD CORE DESIGN: OBSIDIAN NEON... DONE', delay: 950, type: 'success' },
        { text: 'SYSTEM STATUS: ONLINE. PORTAL READY.', delay: 1100, type: 'success' }
    ];

    let currentLine = 0;
    let progress = 0;
    let completed = false;

    // Safety timeout: 1.2s (1200ms) to force-close and unblock
    const safetyTimeout = setTimeout(() => {
        closePreloader();
    }, 1200);

    // Boot lines execution
    const lineInterval = setInterval(() => {
        if (currentLine < bootLines.length) {
            const line = bootLines[currentLine];
            const div = document.createElement('div');
            div.textContent = line.text;
            if (line.type === 'success') div.className = 'log-success';
            if (line.type === 'info') div.className = 'log-info';
            log.appendChild(div);
            log.scrollTop = log.scrollHeight;
            currentLine++;
        }
    }, 120);

    // Progress bar increment
    const progressInterval = setInterval(() => {
        if (progress < 100) {
            progress += Math.floor(Math.random() * 8) + 5;
            if (progress > 100) progress = 100;
            pct.textContent = `${progress}%`;
            bar.style.width = `${progress}%`;
        } else {
            clearInterval(progressInterval);
            clearInterval(lineInterval);
            setTimeout(() => {
                closePreloader();
            }, 100);
        }
    }, 45);

    function closePreloader() {
        if (completed) return;
        completed = true;
        clearTimeout(safetyTimeout);
        clearInterval(progressInterval);
        clearInterval(lineInterval);
        
        preloader.style.opacity = '0';
        preloader.style.visibility = 'hidden';
        document.body.classList.remove('loading');
    }
}

// ==========================================
// 3. MOUSE TRACKING SPOTLIGHT GLOW
// ==========================================
function initSpotlight() {
    const spotlight = document.getElementById('spotlight');
    if (!spotlight) return;

    // Check pointer capabilities
    const finePointer = window.matchMedia('(pointer: fine)');

    function updateSpotlight(e) {
        if (!finePointer.matches) return;
        spotlight.style.left = `${e.clientX}px`;
        spotlight.style.top = `${e.clientY}px`;
    }

    window.addEventListener('mousemove', updateSpotlight);
}

// ==========================================
// 4. SCROLL REVEAL (INTERSECTION OBSERVER)
// ==========================================
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Stop observing once animated
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(el => observer.observe(el));
    } else {
        // Fallback for older browsers
        revealElements.forEach(el => el.classList.add('active'));
    }
}

// ==========================================
// 5. MOBILE NAV BAR TOGGLE
// ==========================================
function initMobileNav() {
    const toggle = document.querySelector('.mobile-nav-toggle');
    const nav = document.querySelector('.nav');
    const links = document.querySelectorAll('.nav-link');

    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
        nav.classList.toggle('open');
        toggle.classList.toggle('active');
        
        // Animate burger lines
        if (toggle.classList.contains('active')) {
            toggle.children[0].style.transform = 'rotate(45deg) translate(6px, 5px)';
            toggle.children[1].style.opacity = '0';
            toggle.children[2].style.transform = 'rotate(-45deg) translate(6px, -5px)';
        } else {
            toggle.children[0].style.transform = 'none';
            toggle.children[1].style.opacity = '1';
            toggle.children[2].style.transform = 'none';
        }
    });

    links.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('open');
            toggle.classList.remove('active');
            toggle.children[0].style.transform = 'none';
            toggle.children[1].style.opacity = '1';
            toggle.children[2].style.transform = 'none';
        });
    });
}

// ==========================================
// 6. TERMINAL EMULATOR CORE
// ==========================================

function initTerminal() {
    const input = document.getElementById('terminal-input');
    const log = document.getElementById('terminal-output');
    const body = document.getElementById('terminal-body');
    const wrapper = document.querySelector('.terminal-window');
    const cursor = document.getElementById('cursor-emulator');

    if (!input || !log || !body) return;

    // Focus input on terminal body click
    body.addEventListener('click', () => {
        input.focus();
        wrapper.classList.add('focus-active');
    });

    input.addEventListener('focus', () => {
        wrapper.classList.add('focus-active');
    });

    input.addEventListener('blur', () => {
        wrapper.classList.remove('focus-active');
    });

    // Custom cursor emulator position tracking
    function updateCursor() {
        const font = window.getComputedStyle(input).font;
        const text = input.value;
        
        // Measure text width dynamically
        const span = document.createElement('span');
        span.style.font = font;
        span.style.visibility = 'hidden';
        span.style.position = 'absolute';
        span.style.whiteSpace = 'pre';
        span.textContent = text;
        document.body.appendChild(span);
        const textWidth = span.getBoundingClientRect().width;
        document.body.removeChild(span);
        
        // Get input offset relative to parent
        const inputRect = input.getBoundingClientRect();
        const parentRect = input.parentElement.getBoundingClientRect();
        const offset = inputRect.left - parentRect.left;
        
        cursor.style.left = `${offset + textWidth}px`;
    }

    input.addEventListener('input', updateCursor);
    input.addEventListener('keydown', updateCursor);

    // Initial cursor positioning
    setTimeout(updateCursor, 200);

    // Submit handler
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const rawVal = input.value;
            const cleanVal = rawVal.trim();
            
            // Audio feedback
            CyberSynth.playKey();
            
            // Echo command to log
            writeToTerminal(`guest@cybernetics:~$ ${rawVal}`, 'cmd-input-echo');
            
            // Process command
            handleCommand(cleanVal);
            
            // Reset input
            input.value = '';
            setTimeout(updateCursor, 10);
            
            // Scroll to bottom
            body.scrollTop = body.scrollHeight;
        }
    });

    // Handle generic commands
    function handleCommand(cmd) {
        const tokens = cmd.split(' ');
        const primary = tokens[0].toLowerCase();
        
        switch (primary) {
            case '':
                break;
            case 'help':
                printHelp();
                break;
            case 'about':
                printAbout();
                break;
            case 'skills':
                printSkills();
                break;
            case 'projects':
                printProjects();
                break;

            case 'clear':
                log.innerHTML = '';
                break;
            case 'matrix':
                startMatrix();
                break;
            case 'glitch':
                triggerQuickGlitch();
                break;
            case 'reboot':
                triggerRebootCommand();
                break;
            case 'weather':
                const cityName = tokens.slice(1).join(' ').trim();
                triggerWeatherCommand(cityName);
                break;
            case 'self-destruct':
                startSelfDestruct();
                break;
            default:
                writeToTerminal(`bash: command not found: ${primary}. Type 'help' for options.`, 'cmd-error');
        }
    }
}

// Helper to write lines
function writeToTerminal(text, className = '') {
    const log = document.getElementById('terminal-output');
    const line = document.createElement('div');
    line.className = `terminal-line ${className}`;
    line.innerHTML = text;
    log.appendChild(line);
    
    // Auto scroll
    const body = document.getElementById('terminal-body');
    if (body) {
        body.scrollTop = body.scrollHeight;
    }
}

// 6.1 HELP command
function printHelp() {
    const list = [
        { cmd: 'help', desc: 'Display all available system commands.' },
        { cmd: 'about', desc: 'Detailed intelligence on this concept showcase.' },
        { cmd: 'skills', desc: 'Interactive visualizer of core technical proficiencies.' },
        { cmd: 'estimate', desc: 'Launch gamified budget/cost calculator tool.' },
        { cmd: 'matrix', desc: 'Expand digital rain overlay to full screen.' },
        { cmd: 'glitch', desc: 'Trigger a temporary visual & audio system crash.' },
        { cmd: 'weather [city]', desc: 'Fetch weather data and spin globe to target node.' },
        { cmd: 'reboot', desc: 'Force clear log and restart terminal environment.' },
        { cmd: 'self-destruct', desc: 'Initiate critical core meltdown simulation.' },
        { cmd: 'clear', desc: 'Purge scrollback buffer and clear console screen.' }
    ];

    let output = 'Available commands:<br><br>';
    list.forEach(item => {
        output += `  <span class="accent-cyan">${item.cmd.padEnd(15)}</span> - ${item.desc}<br>`;
    });
    writeToTerminal(output, 'cmd-response');
}

// 6.2 ABOUT command
function printAbout() {
    const text = `
[ K0ZIK CYBERNETICS // PORTFOLIO CONCEPT SHOWCASE ]
----------------------------------------------------
ЦЕЛЬ: Этот проект создан в качестве демонстрационной 
работы для портфолио фронтенд-разработчика. Он показывает, 
как с помощью чистого ванильного JavaScript можно оживить 
интерфейс и создать уникальный игровой UX.

ОСОБЕННОСТИ РЕАЛИЗАЦИИ:
- 0% Зависимостей (без фреймворков и сторонних библиотек).
- Высокая производительность и мгновенный рендеринг.
- Интерактивный терминал с обработкой команд и звуками.
- Нативный Canvas 2D для эффекта Matrix Rain.
----------------------------------------------------
`;
    writeToTerminal(text.replace(/\n/g, '<br>'), 'cmd-response');
}

// 6.3 SKILLS command with animation
function printSkills() {
    const skills = [
        { name: 'HTML5/CSS3 (Vanilla)', val: 95 },
        { name: 'JavaScript (ES6+)', val: 90 },
        { name: 'Canvas & Animation', val: 85 },
        { name: 'UI/UX & Interactive', val: 92 },
        { name: 'SEO & Performance', val: 98 }
    ];

    writeToTerminal('Initializing skills visualizer...', 'cmd-info');
    
    // Create rows placeholders
    const rows = [];
    skills.forEach(skill => {
        const rowId = `skill-row-${Math.random().toString(36).substring(2, 9)}`;
        const div = document.createElement('div');
        div.id = rowId;
        div.className = 'skills-bar-row';
        div.innerHTML = `
            <span class="skill-bar-name">${skill.name.padEnd(23)}</span>
            <span class="skill-bar-progress">[....................] 0%</span>
        `;
        document.getElementById('terminal-output').appendChild(div);
        rows.push({ id: rowId, targetVal: skill.val, currentVal: 0 });
    });

    const body = document.getElementById('terminal-body');
    body.scrollTop = body.scrollHeight;

    // Animate progress bars
    let timer = 0;
    const animInterval = setInterval(() => {
        let allDone = true;
        
        rows.forEach(row => {
            if (row.currentVal < row.targetVal) {
                row.currentVal += 5;
                if (row.currentVal > row.targetVal) row.currentVal = row.targetVal;
                allDone = false;
                
                // Draw progress bar
                const barLength = 20;
                const filledLength = Math.round((row.currentVal / 100) * barLength);
                const dots = '='.repeat(filledLength);
                const spaces = '.'.repeat(barLength - filledLength);
                
                const el = document.getElementById(row.id);
                if (el) {
                    el.querySelector('.skill-bar-progress').innerHTML = `<span class="accent-green">[${dots}${spaces}]</span> ${row.currentVal}%`;
                }
            }
        });

        if (allDone) {
            clearInterval(animInterval);
            writeToTerminal('<br>System analysis: Technical assets operational.', 'cmd-success');
        }
    }, 40);
}

// 6.4 PROJECTS command
function printProjects() {
    writeToTerminal('bash: projects command deprecated. Interactive visuals took over. Try typing: <span class="accent-cyan">matrix</span>, <span class="accent-cyan">glitch</span>, or <span class="accent-cyan">reboot</span>!', 'cmd-error');
}

// ==========================================
// 7. INTERACTIVE BUDGET QUIZ ESTIMATOR
// ==========================================

// ==========================================
// 8. HTML5 CANVAS MATRIX DIGITAL RAIN
// ==========================================
let matrixInterval = null;
let isMatrixFullScreen = false;
let canvas, ctx;
let fontSize = 16;
let columns;
let drops = [];
const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$#@&%*<>[]{}/+=-';
const charArr = chars.split('');

function initBackgroundMatrix() {
    canvas = document.getElementById('matrix-canvas');
    if (!canvas) return;

    ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        columns = canvas.width / fontSize;
        drops = [];
        for (let x = 0; x < columns; x++) {
            drops[x] = Math.random() * -100;
        }
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function draw() {
        if (isMatrixFullScreen) {
            ctx.fillStyle = 'rgba(5, 7, 10, 0.08)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }

        ctx.font = `${fontSize}px Share Tech Mono`;

        for (let i = 0; i < drops.length; i++) {
            const text = charArr[Math.floor(Math.random() * charArr.length)];
            const x = i * fontSize;
            const y = drops[i] * fontSize;

            if (isMatrixFullScreen) {
                if (Math.random() > 0.975) {
                    ctx.fillStyle = '#ffffff';
                } else {
                    ctx.fillStyle = '#00f0ff';
                }
            } else {
                ctx.fillStyle = 'rgba(0, 255, 102, 0.12)';
            }

            ctx.fillText(text, x, y);

            if (y > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }

    matrixInterval = setInterval(draw, 40);
}

function startMatrix() {
    if (!canvas) return;
    isMatrixFullScreen = true;
    canvas.classList.add('full-screen');
    document.body.style.overflow = 'hidden';

    canvas.addEventListener('click', exitMatrix);
}

function exitMatrix(e) {
    if (!canvas) return;
    
    CyberSynth.playBeep(200, 0.4, 0.15);
    
    document.body.classList.add('glitch-flash');
    setTimeout(() => {
        document.body.classList.remove('glitch-flash');
    }, 150);

    isMatrixFullScreen = false;
    canvas.classList.remove('full-screen');
    document.body.style.overflow = 'auto';
    canvas.removeEventListener('click', exitMatrix);
    
    const termInput = document.getElementById('terminal-input');
    if (termInput) termInput.focus();
}

function initInteractiveClicks() {
    document.querySelectorAll('.nav-link, .btn, .about-card, .logo, .mobile-nav-toggle').forEach(el => {
        el.addEventListener('click', (e) => {
            if (e.target.id === 'matrix-canvas' || e.target.id === 'terminal-input' || e.target.classList.contains('cmd-trigger')) return;
            
            CyberSynth.playKey();
            
            document.body.classList.add('glitch-flash');
            setTimeout(() => {
                document.body.classList.remove('glitch-flash');
            }, 80);
        });
    });
}

function triggerQuickGlitch() {
    writeToTerminal('ALERT: SYSTEM CORRUPTION DETECTED. CORRECTING...', 'accent-red');
    CyberSynth.playAlarm();
    
    document.body.classList.add('glitch-flash');
    
    setTimeout(() => {
        document.body.classList.remove('glitch-flash');
        writeToTerminal('System normalized. Security shield active.', 'cmd-success');
    }, 800);
}

function triggerRebootCommand() {
    writeToTerminal('Executing system shutdown...', 'cmd-info');
    CyberSynth.playExplosion();
    
    document.body.classList.add('glitch-flash');
    
    setTimeout(() => {
        document.body.classList.remove('glitch-flash');
        const log = document.getElementById('terminal-output');
        if (log) log.innerHTML = '';
        
        writeToTerminal('K0ZIK CYBERNETICS SYSTEM BIOS v4.81 rebooting...', 'cmd-info');
        
        setTimeout(() => {
            writeToTerminal('Checking modules...');
            writeToTerminal('  CPU Core 128-bit: OK');
            writeToTerminal('  Liquid Nitrogen cooling: ACTIVE');
            writeToTerminal('  Obsidian Grid Protocol: CONNECTED');
        }, 300);

        setTimeout(() => {
            writeToTerminal('<br>Re-establishing interface links...', 'cmd-info');
        }, 700);

        setTimeout(() => {
            writeToTerminal('<br>MAIN TERMINAL ONLINE. Welcome back.', 'cmd-success');
        }, 1100);
        
    }, 500);
}

// ==========================================
// 9. SELF DESTRUCT SYSTEM SEQUENCE
// ==========================================
function startSelfDestruct() {
    const input = document.getElementById('terminal-input');
    if (input) input.disabled = true;

    let countdown = 10;
    writeToTerminal('==================================================', 'accent-red');
    writeToTerminal('    CRITICAL EXCEPTION: OVERLOAD INITIATED', 'accent-red');
    writeToTerminal('==================================================', 'accent-red');

    // Add alert styling to body
    document.body.classList.add('self-destructing');

    const destructInterval = setInterval(() => {
        if (countdown > 0) {
            writeToTerminal(`CORE METADATA DESTRUCTION T-MINUS ${countdown} SECONDS...`, 'accent-red');
            // Beep alert
            CyberSynth.playAlarm();
            countdown--;
        } else {
            clearInterval(destructInterval);
            triggerExplosion();
        }
    }, 1000);

    function triggerExplosion() {
        writeToTerminal('💥 MELTDOWN CRITICAL! MAIN ENVELOPE COLLAPSE!', 'accent-red');
        
        // Audio explosion sound (noise sweep + sub frequency)
        CyberSynth.playExplosion();
        
        // Apply heavy CSS glitch/shake to screen
        document.body.classList.remove('self-destructing');
        document.body.classList.add('glitch-crash');

        // Reboot sequence after 1.5s
        setTimeout(() => {
            rebootSystem();
        }, 1500);
    }

    function rebootSystem() {
        document.body.classList.remove('glitch-crash');
        
        const log = document.getElementById('terminal-output');
        log.innerHTML = ''; // Clear terminal output
        
        writeToTerminal('System shutdown sequence completed.', 'cmd-info');
        writeToTerminal('K0ZIK CYBERNETICS SYSTEM BIOS v4.81 rebooting...', 'cmd-info');
        
        setTimeout(() => {
            writeToTerminal('Checking components...');
            writeToTerminal('  CPU Core 128-bit: OK');
            writeToTerminal('  Liquid Nitrogen cooling: ACTIVE');
            writeToTerminal('  Obsidian Grid Protocol: CONNECTED');
        }, 300);

        setTimeout(() => {
            writeToTerminal('<br>Re-establishing interface links...', 'cmd-info');
        }, 700);

        setTimeout(() => {
            writeToTerminal('<br>MAIN TERMINAL ONLINE. Welcome back.', 'cmd-success');
            
            // Re-enable inputs
            if (input) {
                input.disabled = false;
                input.focus();
            }
        }, 1100);
    }
}

// ==========================================
// 10. GRID SERVICES INTEGRATION
// ==========================================
function initServiceIntegration() {
    const termInput = document.getElementById('terminal-input');
    const termSection = document.getElementById('terminal-section');

    // Handle generic links triggering projects list
    const cmdTriggers = document.querySelectorAll('.cmd-trigger');
    cmdTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const cmd = trigger.getAttribute('data-cmd');
            if (termSection) {
                termSection.scrollIntoView({ behavior: 'smooth' });
            }
            setTimeout(() => {
                if (termInput) {
                    termInput.focus();
                    termInput.value = cmd;
                    const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
                    termInput.dispatchEvent(enterEvent);
                }
            }, 600);
        });
    });

    // Handle quick city buttons selection
    const cityButtons = document.querySelectorAll('.btn-globe-city');
    cityButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const city = btn.getAttribute('data-city');
            const targetCityObj = cities.find(c => c.name.toLowerCase() === city.toLowerCase());
            if (targetCityObj) {
                // Focus terminal section and execute command
                if (termSection) {
                    termSection.scrollIntoView({ behavior: 'smooth' });
                }
                setTimeout(() => {
                    if (termInput) {
                        termInput.focus();
                        termInput.value = `weather ${city}`;
                        const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
                        termInput.dispatchEvent(enterEvent);
                    }
                }, 600);
            }
        });
    });
}

// ==========================================
// 11. 3D RETRO HOLOGRAM GLOBE & WEATHER API
// ==========================================
const cities = [
    { name: 'Moscow', lat: 55.7558, lon: 37.6173 },
    { name: 'London', lat: 51.5074, lon: -0.1278 },
    { name: 'New York', lat: 40.7128, lon: -74.0060 },
    { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
    { name: 'Sydney', lat: -33.8688, lon: 151.2093 }
];

let globeCanvas, globeCtx;
let rotX = 0.5; // Initial rotation angle
let rotY = 0.5;
let targetRotX = 0.5;
let targetRotY = 0.5;
let globeScale = 1.0;
let isDraggingGlobe = false;
let startMouseX = 0, startMouseY = 0;
let startRotX = 0, startRotY = 0;
let lastClickedCity = null;

function initGlobe() {
    globeCanvas = document.getElementById('globe-canvas');
    if (!globeCanvas) return;

    globeCtx = globeCanvas.getContext('2d');
    resizeGlobeCanvas();

    // Event listeners for dragging
    globeCanvas.addEventListener('mousedown', onGlobeMouseDown);
    window.addEventListener('mousemove', onGlobeMouseMove);
    window.addEventListener('mouseup', onGlobeMouseUp);

    // Touch events for mobile
    globeCanvas.addEventListener('touchstart', onGlobeTouchStart, { passive: true });
    window.addEventListener('touchmove', onGlobeTouchMove);
    window.addEventListener('touchend', onGlobeTouchEnd);

    // Zoom support
    globeCanvas.addEventListener('wheel', onGlobeWheel, { passive: false });

    // HUD Close button
    const closeBtn = document.getElementById('hud-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            const hud = document.getElementById('globe-hud');
            if (hud) hud.classList.remove('active');
        });
    }

    // Start rendering loop
    requestAnimationFrame(renderGlobe);
}

function resizeGlobeCanvas() {
    if (!globeCanvas) return;
    const rect = globeCanvas.parentElement.getBoundingClientRect();
    globeCanvas.width = rect.width;
    globeCanvas.height = rect.height;
}

// 3D coordinate rotation around Y (longitude) and X (latitude)
function rotate3DPoint(x, y, z, rx, ry) {
    // Rotation around Y axis
    let cosY = Math.cos(ry), sinY = Math.sin(ry);
    let x1 = x * cosY - z * sinY;
    let z1 = x * sinY + z * cosY;

    // Rotation around X axis
    let cosX = Math.cos(rx), sinX = Math.sin(rx);
    let y2 = y * cosX - z1 * sinX;
    let z2 = y * sinX + z1 * cosX;

    return { x: x1, y: y2, z: z2 };
}

function renderGlobe() {
    if (!globeCanvas || !globeCtx) return;

    // Interpolation for smooth motion
    rotX += (targetRotX - rotX) * 0.12;
    rotY += (targetRotY - rotY) * 0.12;

    globeCtx.clearRect(0, 0, globeCanvas.width, globeCanvas.height);

    const cx = globeCanvas.width / 2;
    const cy = globeCanvas.height / 2;
    const baseRadius = Math.min(globeCanvas.width, globeCanvas.height) * 0.38;
    const radius = baseRadius * globeScale;

    // 1. Draw outer glowing sphere border
    globeCtx.beginPath();
    globeCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    globeCtx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    globeCtx.lineWidth = 1;
    globeCtx.stroke();
    globeCtx.fillStyle = 'rgba(0, 240, 255, 0.015)';
    globeCtx.fill();

    // 2. Draw latitude parallels (lines of constant latitude)
    const parallels = [-60, -30, 0, 30, 60];
    parallels.forEach(lat => {
        const latRad = (lat * Math.PI) / 180;
        const parallelRadius = Math.cos(latRad);
        const yCoord = Math.sin(latRad);

        // Generate segments
        globeCtx.beginPath();
        let prevPoint = null;

        for (let i = 0; i <= 60; i++) {
            const lonRad = (i * 6 * Math.PI) / 180;
            // 3D Cartesian on unit sphere
            const x = parallelRadius * Math.sin(lonRad);
            const y = yCoord;
            const z = parallelRadius * Math.cos(lonRad);

            const rot = rotate3DPoint(x, y, z, rotX, rotY);
            const px = rot.x * radius + cx;
            const py = -rot.y * radius + cy;

            if (rot.z > 0) {
                // Front hemisphere - solid cyan line
                globeCtx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
                if (prevPoint && prevPoint.z > 0) {
                    globeCtx.lineTo(px, py);
                } else {
                    globeCtx.moveTo(px, py);
                }
            } else {
                // Back hemisphere - very faint dashed-like segment
                globeCtx.strokeStyle = 'rgba(0, 240, 255, 0.035)';
                globeCtx.moveTo(px, py);
            }
            prevPoint = { x: px, y: py, z: rot.z };
        }
        globeCtx.lineWidth = 1;
        globeCtx.stroke();
    });

    // 3. Draw longitude meridians (lines from pole to pole)
    const meridians = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
    meridians.forEach(lon => {
        const lonRad = (lon * Math.PI) / 180;

        globeCtx.beginPath();
        let prevPoint = null;

        for (let i = -15; i <= 15; i++) {
            const latRad = (i * 6 * Math.PI) / 180;
            // 3D Cartesian
            const x = Math.cos(latRad) * Math.sin(lonRad);
            const y = Math.sin(latRad);
            const z = Math.cos(latRad) * Math.cos(lonRad);

            const rot = rotate3DPoint(x, y, z, rotX, rotY);
            const px = rot.x * radius + cx;
            const py = -rot.y * radius + cy;

            if (rot.z > 0) {
                globeCtx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
                if (prevPoint && prevPoint.z > 0) {
                    globeCtx.lineTo(px, py);
                } else {
                    globeCtx.moveTo(px, py);
                }
            } else {
                globeCtx.strokeStyle = 'rgba(0, 240, 255, 0.035)';
                globeCtx.moveTo(px, py);
            }
            prevPoint = { x: px, y: py, z: rot.z };
        }
        globeCtx.lineWidth = 1;
        globeCtx.stroke();
    });

    // 4. Draw City Nodes
    cities.forEach(city => {
        const latRad = (city.lat * Math.PI) / 180;
        const lonRad = (city.lon * Math.PI) / 180;

        const x = Math.cos(latRad) * Math.sin(lonRad);
        const y = Math.sin(latRad);
        const z = Math.cos(latRad) * Math.cos(lonRad);

        const rot = rotate3DPoint(x, y, z, rotX, rotY);
        const px = rot.x * radius + cx;
        const py = -rot.y * radius + cy;

        // Store projected coordinates for click hit testing
        city.projectedX = px;
        city.projectedY = py;
        city.isVisible = (rot.z > 0);

        if (city.isVisible) {
            // Node is on the front side
            globeCtx.beginPath();
            globeCtx.arc(px, py, 4, 0, Math.PI * 2);
            globeCtx.fillStyle = '#00ff66'; // Glowing Green node
            globeCtx.fill();

            // Pulsing ring around node
            const pulse = 4 + (Math.sin(Date.now() / 150) * 2.5);
            globeCtx.beginPath();
            globeCtx.arc(px, py, pulse, 0, Math.PI * 2);
            globeCtx.strokeStyle = 'rgba(0, 255, 102, 0.35)';
            globeCtx.lineWidth = 1;
            globeCtx.stroke();

            // City label text
            globeCtx.fillStyle = '#cbd5e1';
            globeCtx.font = '9px Share Tech Mono';
            globeCtx.fillText(city.name.toUpperCase(), px + 9, py + 3);
        } else {
            // Node is on back side - draw faint dot
            globeCtx.beginPath();
            globeCtx.arc(px, py, 2.5, 0, Math.PI * 2);
            globeCtx.fillStyle = 'rgba(0, 255, 102, 0.15)';
            globeCtx.fill();
        }
    });

    requestAnimationFrame(renderGlobe);
}

// Drag & Rotate Interactions handlers
function onGlobeMouseDown(e) {
    isDraggingGlobe = true;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
    startRotX = targetRotX;
    startRotY = targetRotY;
}

function onGlobeMouseMove(e) {
    if (!isDraggingGlobe) return;
    const dx = e.clientX - startMouseX;
    const dy = e.clientY - startMouseY;

    // Adjust sensitivity
    targetRotY = startRotY - dx * 0.006;
    targetRotX = startRotX + dy * 0.006;

    // Cap latitude rotation so sphere doesn't flip upside down
    const cap = Math.PI / 2.2;
    if (targetRotX > cap) targetRotX = cap;
    if (targetRotX < -cap) targetRotX = -cap;
}

function onGlobeMouseUp(e) {
    if (!isDraggingGlobe) return;
    isDraggingGlobe = false;

    // Click threshold check
    const dist = Math.hypot(e.clientX - startMouseX, e.clientY - startMouseY);
    if (dist < 4) {
        // Handle click event on node hit
        const rect = globeCanvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        // Check if user clicked close to a visible city
        const hitCity = cities.find(city => {
            return city.isVisible && Math.hypot(city.projectedX - clickX, city.projectedY - clickY) < 14;
        });

        if (hitCity) {
            triggerCitySelection(hitCity);
        }
    }
}

// Mobile touch dragging support
function onGlobeTouchStart(e) {
    if (e.touches.length !== 1) return;
    isDraggingGlobe = true;
    startMouseX = e.touches[0].clientX;
    startMouseY = e.touches[0].clientY;
    startRotX = targetRotX;
    startRotY = targetRotY;
}

function onGlobeTouchMove(e) {
    if (!isDraggingGlobe || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - startMouseX;
    const dy = e.touches[0].clientY - startMouseY;

    targetRotY = startRotY - dx * 0.008;
    targetRotX = startRotX + dy * 0.008;

    const cap = Math.PI / 2.2;
    if (targetRotX > cap) targetRotX = cap;
    if (targetRotX < -cap) targetRotX = -cap;
}

function onGlobeTouchEnd(e) {
    isDraggingGlobe = false;
}

// Zoom Scroll support
function onGlobeWheel(e) {
    e.preventDefault();
    globeScale -= e.deltaY * 0.0015;
    if (globeScale < 0.5) globeScale = 0.5;
    if (globeScale > 2.5) globeScale = 2.5;
}

// Automatically spin and center on target city coordinates
function spinToCity(city) {
    const latRad = (city.lat * Math.PI) / 180;
    const lonRad = (city.lon * Math.PI) / 180;

    // Math calculation for centering target city:
    // To front-center Lon, Y-rotation = -lonRad
    // To front-center Lat, X-rotation = latRad
    targetRotY = -lonRad;
    targetRotX = latRad;
}

// Weather diagnostics triggers
function triggerCitySelection(city) {
    spinToCity(city);
    
    // Play synth beep
    CyberSynth.playBeep(600, 0.15, 0.08);

    // Call terminal to log the action
    writeToTerminal(`guest@cybernetics:~$ weather ${city.name}`, 'cmd-input-echo');
    fetchNodeWeather(city);
}

function triggerWeatherCommand(cityName) {
    if (!cityName) {
        writeToTerminal('weather: missing city operand. Available: Moscow, London, New York, Tokyo, Sydney.', 'cmd-error');
        return;
    }

    const city = cities.find(c => c.name.toLowerCase() === cityName.toLowerCase());
    if (city) {
        spinToCity(city);
        fetchNodeWeather(city);
    } else {
        writeToTerminal(`bash: weather: '${cityName}' not registered on our global cyber-grid. Available: Moscow, London, New York, Tokyo, Sydney.`, 'cmd-error');
    }
}

// Open-Meteo Public API fetch request (Zero Keys)
function fetchNodeWeather(city) {
    const hud = document.getElementById('globe-hud');
    const hudCity = document.getElementById('hud-city');
    const hudTemp = document.getElementById('hud-temp');
    const hudWind = document.getElementById('hud-wind');
    const hudCond = document.getElementById('hud-cond');

    writeToTerminal('[DATALINK ACTIVE] Connecting to meteorological satellites...', 'cmd-info');

    // API URL
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`;

    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error('Datalink packet dropped.');
            return response.json();
        })
        .then(data => {
            const weather = data.current_weather;
            const temp = weather.temperature;
            const wind = weather.windspeed;
            const code = weather.weathercode;
            const condition = getWeatherConditionRussian(code);

            // Populate HUD elements
            if (hudCity) hudCity.textContent = city.name;
            if (hudTemp) hudTemp.textContent = `${temp}°C`;
            if (hudWind) hudWind.textContent = `${wind} km/h`;
            if (hudCond) hudCond.textContent = condition;

            // Activate HUD popup animation overlay
            if (hud) hud.classList.add('active');

            // Print styled diagnostics in terminal
            writeToTerminal('<br>==================================================', 'accent-cyan');
            writeToTerminal(`   [WEATHER NODE METRICS] - ${city.name.toUpperCase()}`, 'accent-cyan');
            writeToTerminal('==================================================', 'accent-cyan');
            writeToTerminal(`  Температура воздуха: <span class="accent-green">${temp}°C</span>`);
            writeToTerminal(`  Скорость ветра:      <span class="accent-green">${wind} км/ч</span>`);
            writeToTerminal(`  Атмосферный статус:  <span class="accent-cyan">${condition}</span>`);
            writeToTerminal(`  Координаты сетки:    Lat ${city.lat}, Lon ${city.lon}`);
            writeToTerminal('==================================================', 'accent-cyan');
        })
        .catch(err => {
            writeToTerminal(`[CONNECTION ERROR] Satellite link failed: ${err.message}`, 'cmd-error');
            // Mock fallback weather data
            const mockTemp = Math.floor(Math.random() * 15) + 10;
            const mockWind = (Math.random() * 8 + 2).toFixed(1);
            
            if (hudCity) hudCity.textContent = city.name;
            if (hudTemp) hudTemp.textContent = `${mockTemp}°C (MOCK)`;
            if (hudWind) hudWind.textContent = `${mockWind} km/h (MOCK)`;
            if (hudCond) hudCond.textContent = 'Ясно';
            if (hud) hud.classList.add('active');

            writeToTerminal('<br>==================================================', 'accent-red');
            writeToTerminal(`   [OFFLINE METRICS FALLBACK] - ${city.name.toUpperCase()}`, 'accent-red');
            writeToTerminal('==================================================', 'accent-red');
            writeToTerminal(`  Температура воздуха: <span class="accent-green">${mockTemp}°C (MOCK)</span>`);
            writeToTerminal(`  Скорость ветра:      <span class="accent-green">${mockWind} км/ч (MOCK)</span>`);
            writeToTerminal(`  Атмосферный статус:  <span class="accent-cyan">Малооблачно</span>`);
            writeToTerminal('==================================================', 'accent-red');
        });
}

function getWeatherConditionRussian(code) {
    if (code === 0) return 'Ясно';
    if (code >= 1 && code <= 3) return 'Переменная облачность';
    if (code === 45 || code === 48) return 'Туман';
    if (code >= 51 && code <= 55) return 'Морось';
    if (code >= 61 && code <= 65) return 'Дождь';
    if (code >= 71 && code <= 75) return 'Снегопад';
    if (code === 95) return 'Гроза';
    return 'Пасмурно';
}
