import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, onValue, push, onDisconnect, set } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";
import { getAnalytics, logEvent as fbLogEvent } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";

const firebaseConfig = {
    apiKey: "AIzaSyCw1MqGIK06BHSCKMSlHe-52ncQxZAbyjg",
    authDomain: "neg-asi.firebaseapp.com",
    projectId: "neg-asi",
    storageBucket: "neg-asi.firebasestorage.app",
    messagingSenderId: "18652430833",
    appId: "1:18652430833:web:a44b023e2085d735584450",
    measurementId: "G-8L6BX7XCYB",
    databaseURL: "https://neg-asi-default-rtdb.europe-west1.firebasedatabase.app"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

let analytics = null;
try {
    analytics = getAnalytics(app);
} catch (err) {
    console.warn("Analytics unavailable:", err);
}

const logEvent = (instance, name, params) => {
    if (instance) {
        try {
            fbLogEvent(instance, name, params);
        } catch (_) {}
    }
};

// --- SHARED UI STATE ---
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const darkSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
const themeButtons = document.querySelectorAll('.theme-btn');
let COLOUR = '52, 152, 219';
let TEXT_COLOUR = '44, 62, 80';
let isDarkActive = false;
let currentThemeMode = 'auto';
let activeView = 'gateway';
let liveVisitorCount = 0;

function applyTheme(mode) {
    currentThemeMode = mode;
    const resolvedDark = (mode === 'dark') || (mode === 'auto' && darkSchemeQuery.matches);
    isDarkActive = resolvedDark;
    document.documentElement.setAttribute('data-theme', resolvedDark ? 'dark' : 'light');

    if (resolvedDark) {
        COLOUR = '56, 189, 248';
        TEXT_COLOUR = '148, 163, 184';
    } else {
        COLOUR = '52, 152, 219';
        TEXT_COLOUR = '44, 62, 80';
    }

    themeButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-mode') === mode ? 'true' : 'false');
    });
}

themeButtons.forEach((b) => {
    b.addEventListener('click', (e) => {
        applyTheme(e.currentTarget.getAttribute('data-mode') || 'auto');
    });
});

if (typeof darkSchemeQuery.addEventListener === 'function') {
    darkSchemeQuery.addEventListener('change', () => {
        if (currentThemeMode === 'auto') applyTheme('auto');
    });
}

// --- RANDOM QUOTES INJECTION ---
const QUOTES = [
    { text: "“Simplicity is prerequisite for reliability.”", author: "Edsger W. Dijkstra", hash: "sha256:9f84c2a10e77b31d" },
    { text: "“The only truly secure system is one that is powered off, cast in a block of concrete and sealed in a lead-lined room.”", author: "Gene Spafford", hash: "sha256:a1b2c3d4e5f6g7h8" },
    { text: "“Complexity is the worst enemy of security.”", author: "Bruce Schneier", hash: "sha256:c0mP13x1ty3n3my" },
    { text: "“Information is a resolution of uncertainty.”", author: "Claude Shannon", hash: "sha256:7rU5t8u7V3r1fy00" }
];

function injectGatewayQuote() {
    const footer = document.createElement('footer');
    footer.className = 'live-quote-layer';
    footer.setAttribute('aria-label', 'Philosophical quote of the visit');

    const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];

    const pQuote = document.createElement('p');
    pQuote.className = 'live-quote-text';
    pQuote.textContent = q.text;

    const pMeta = document.createElement('p');
    pMeta.className = 'live-quote-meta';
    pMeta.textContent = `// ${q.author} | ${q.hash}`;

    footer.appendChild(pQuote);
    footer.appendChild(pMeta);
    document.getElementById('gateway-view').appendChild(footer);

    window.requestAnimationFrame(() => {
        footer.classList.add('is-visible');
    });
}

// --- GATEWAY GRAPHICS (3D ATOMIC ENGINE) ---
const gwCanvas = document.getElementById('live-background');
const gwCtx = gwCanvas.getContext('2d');
let gwWidth = 0, gwHeight = 0, gwDpr = 1;
let electrons = [], nucleus = [], shellLines = [], hexDumpRows = [];
let activeLine = null, activeCharIndex = 0;
let lastTypeTime = 0, nextLineDelay = 0, lastHexTick = 0;
let maxLines = 24, lineHeight = 17, fontSize = 11;
let gatewayLoopRunning = false;

const sessionNode = 'ng-core-' + Math.random().toString(16).slice(2, 6);
const bootEpoch = Date.now();
let seqNum = Math.floor(Math.random() * 8000) + 2048;

const CIPHERS = ['FIPS-203-ML-KEM', 'FIPS-204-ML-DSA', 'FHE-BGV-128', 'SPHINCS+-256s'];
const SUBSYSTEMS = ['crypto.fhe.compute', 'tee.sgx.quote', 'zk.stark.prove'];
const STATUS_TAGS = ['[VERIFIED]', '[SEALED]', '[COMMITTED]'];

function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
function toHex(val) { return ('00' + val.toString(16)).slice(-2); }

function generateShellLine() {
    seqNum += Math.floor(Math.random() * 9) + 1;
    const elapsed = ('0000' + ((Date.now() - bootEpoch) / 1000).toFixed(4)).slice(-9);
    return {
        prefix: `[${elapsed}] ${sessionNode} ${pick(SUBSYSTEMS)}: `,
        body: `kem_encaps(${pick(CIPHERS)}) ss=0x${toHex(Math.floor(Math.random() * 255))} `,
        tag: pick(STATUS_TAGS)
    };
}

function generateHexRow() {
    return `0x7ff8${Math.floor(Math.random() * 9999)}  ` +
           Array.from({ length: 8 }, () => toHex(Math.floor(Math.random() * 255))).join(' ') + ' |........|';
}

function buildGateway() {
    gwDpr = Math.min(window.devicePixelRatio || 1, 2);
    gwWidth = window.innerWidth;
    gwHeight = window.innerHeight;
    gwCanvas.width = Math.floor(gwWidth * gwDpr);
    gwCanvas.height = Math.floor(gwHeight * gwDpr);
    gwCtx.setTransform(gwDpr, 0, 0, gwDpr, 0, 0);

    fontSize = gwWidth < 640 ? 9.5 : 11;
    lineHeight = gwWidth < 640 ? 14 : 17;
    maxLines = Math.max(10, Math.floor((gwHeight - 95) / lineHeight));

    const baseR = Math.min(gwWidth, gwHeight) * 0.38;
    electrons = [
        { rx: baseR,       ry: baseR * 0.28, rot: 0,             angle: 0, speed: 0.015 },
        { rx: baseR * 0.9, ry: baseR * 0.25, rot: Math.PI / 3,   angle: 2, speed: 0.018 },
        { rx: baseR * 1.1, ry: baseR * 0.35, rot: -Math.PI / 3,  angle: 4, speed: 0.012 },
        { rx: baseR * 0.7, ry: baseR * 0.22, rot: Math.PI / 1.5, angle: 1, speed: 0.022 }
    ];

    nucleus = Array.from({ length: 18 }, () => ({
        ox: (Math.random() - 0.5) * 24,
        oy: (Math.random() - 0.5) * 24,
        r: Math.random() * 3 + 2.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.04
    }));

    if (shellLines.length === 0) {
        for (let k = 0; k < 10; k++) shellLines.push(generateShellLine());
        for (let j = 0; j < 14; j++) hexDumpRows.push(generateHexRow());
        activeLine = generateShellLine();
    }
}

function drawGateway(now) {
    if (activeView !== 'gateway') {
        gatewayLoopRunning = false;
        return;
    }
    gwCtx.clearRect(0, 0, gwWidth, gwHeight);

    if (!reducedMotion.matches) {
        if (now - lastHexTick > 280) {
            hexDumpRows.push(generateHexRow());
            if (hexDumpRows.length > 14) hexDumpRows.shift();
            lastHexTick = now;
        }
        if (!activeLine && now >= nextLineDelay) {
            activeLine = generateShellLine();
            activeCharIndex = 0;
        } else if (activeLine && now - lastTypeTime > 16) {
            const fullLen = activeLine.prefix.length + activeLine.body.length + activeLine.tag.length;
            activeCharIndex += Math.floor(Math.random() * 4) + 2;
            lastTypeTime = now;
            if (activeCharIndex >= fullLen) {
                shellLines.push(activeLine);
                if (shellLines.length > maxLines) shellLines.shift();
                activeLine = null;
                nextLineDelay = now + Math.floor(Math.random() * 240) + 120;
            }
        }
    }

    // Atomic reactor core positioned in the lower viewport
    const cx = gwWidth / 2;
    const cy = gwHeight * 0.85;

    electrons.forEach((e) => {
        if (!reducedMotion.matches) e.angle += e.speed;
        gwCtx.save();
        gwCtx.translate(cx, cy);
        gwCtx.rotate(e.rot);

        gwCtx.beginPath();
        gwCtx.ellipse(0, 0, e.rx, e.ry, 0, 0, Math.PI * 2);
        gwCtx.strokeStyle = `rgba(${COLOUR}, ${isDarkActive ? 0.15 : 0.25})`;
        gwCtx.lineWidth = 1;
        gwCtx.stroke();

        const ex = Math.cos(e.angle) * e.rx;
        const ey = Math.sin(e.angle) * e.ry;
        gwCtx.beginPath();
        gwCtx.arc(ex, ey, 3.5, 0, Math.PI * 2);
        gwCtx.fillStyle = `rgb(${COLOUR})`;
        gwCtx.shadowBlur = 10;
        gwCtx.shadowColor = `rgb(${COLOUR})`;
        gwCtx.fill();
        gwCtx.restore();
    });

    nucleus.forEach((n) => {
        if (!reducedMotion.matches) n.phase += n.speed;
        const nx = cx + n.ox + Math.sin(n.phase) * 4;
        const ny = cy + n.oy + Math.cos(n.phase) * 4;
        gwCtx.beginPath();
        gwCtx.arc(nx, ny, n.r, 0, Math.PI * 2);
        gwCtx.fillStyle = `rgba(${COLOUR}, ${isDarkActive ? 0.6 : 0.8})`;
        gwCtx.fill();
    });

    // Background cryptographic shell telemetry
    gwCtx.save();
    gwCtx.font = fontSize + 'px var(--font-mono)';
    gwCtx.textBaseline = 'top';
    const padX = gwWidth < 640 ? 12 : 24;
    const padY = gwWidth < 640 ? 14 : 22;
    const baseOp = isDarkActive ? 0.20 : 0.14;
    const accOp = isDarkActive ? 0.32 : 0.24;

    shellLines.forEach((item, i) => {
        const y = padY + i * lineHeight;
        gwCtx.fillStyle = `rgba(${COLOUR},${accOp})`;
        gwCtx.fillText(item.prefix, padX, y);
        const pw = gwCtx.measureText(item.prefix).width;
        gwCtx.fillStyle = `rgba(${TEXT_COLOUR},${baseOp})`;
        gwCtx.fillText(item.body, padX + pw, y);
        const bw = gwCtx.measureText(item.body).width;
        gwCtx.fillStyle = `rgba(${COLOUR},${accOp})`;
        gwCtx.fillText(item.tag, padX + pw + bw, y);
    });

    if (activeLine) {
        const vis = (activeLine.prefix + activeLine.body + activeLine.tag).slice(0, activeCharIndex);
        gwCtx.fillStyle = `rgba(${TEXT_COLOUR},${isDarkActive ? 0.28 : 0.22})`;
        gwCtx.fillText(vis, padX, padY + shellLines.length * lineHeight);
    }
    gwCtx.restore();

    window.requestAnimationFrame(drawGateway);
}

function startGatewayLoop() {
    if (!gatewayLoopRunning && activeView === 'gateway') {
        gatewayLoopRunning = true;
        window.requestAnimationFrame(drawGateway);
    }
}

// --- CONSOLE GRAPHICS & LOGIC ---
const gatewayView = document.getElementById('gateway-view');
const consoleView = document.getElementById('console-view');
const visitorHud = document.getElementById('global-visitor-hud');
const neuralCanvas = document.getElementById('neural-canvas');
const nCtx = neuralCanvas.getContext('2d');
const inLog = document.getElementById('log-ingest');
const evLog = document.getElementById('log-eval');
const omniInput = document.getElementById('omni-input');

let consoleBooted = false, singularity = false;
let evolution = 1.0, evolutionRate = 1.000012, consoleStartTime = Date.now();
let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
let nNodes = [];

function resizeNeuralCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    neuralCanvas.width = Math.floor(window.innerWidth * dpr);
    neuralCanvas.height = Math.floor(window.innerHeight * dpr);
    nCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function appendConsoleLog(stream, text, type) {
    const target = stream === 'ingest' ? inLog : evLog;
    const line = document.createElement('div');
    line.className = 'thought-line ' + type;
    target.appendChild(line);

    let i = 0;
    function typeChar() {
        if (i < text.length) {
            line.textContent += text.charAt(i);
            i++;
            setTimeout(typeChar, 10);
        } else {
            while (target.children.length > 24) target.removeChild(target.firstChild);
            target.scrollTop = target.scrollHeight;
        }
    }
    typeChar();
}

function bootConsole() {
    activeView = 'console';
    if (consoleBooted) return;
    consoleBooted = true;
    consoleStartTime = Date.now();

    resizeNeuralCanvas();

    const count = window.innerWidth < 900 ? 90 : 180;
    nNodes = Array.from({ length: count }, () => ({
        angle: Math.random() * Math.PI * 2,
        radius: 30 + Math.random() * 230,
        speed: (Math.random() - 0.5) * 0.015,
        z: Math.random() * 100,
        size: Math.random() * 2 + 0.8
    }));

    function renderNeuralMesh() {
        if (activeView === 'console') {
            const w = window.innerWidth;
            const h = window.innerHeight;
            nCtx.fillStyle = isDarkActive ? 'rgba(0, 0, 0, 0.35)' : 'rgba(244, 247, 249, 0.45)';
            nCtx.fillRect(0, 0, w, h);
            const rgb = isDarkActive ? '0, 229, 255' : '0, 85, 255';

            nNodes.forEach((n, i) => {
                if (!reducedMotion.matches) n.angle += singularity ? n.speed * 4 : n.speed;
                const curR = n.radius + Math.sin(Date.now() * 0.001 + n.z) * (singularity ? 65 : 16);
                n.x = w / 2 + Math.cos(n.angle) * curR + (pointer.active ? (pointer.x - w / 2) * 0.12 * (n.z / 100) : 0);
                n.y = h / 2 + Math.sin(n.angle) * curR + (pointer.active ? (pointer.y - h / 2) * 0.12 * (n.z / 100) : 0);

                nCtx.fillStyle = `rgba(${rgb}, ${Math.max(0.15, 1 - n.radius / 280)})`;
                nCtx.beginPath();
                nCtx.arc(n.x, n.y, n.size, 0, Math.PI * 2);
                nCtx.fill();

                for (let j = i + 1; j < nNodes.length; j += 12) {
                    const n2 = nNodes[j];
                    const dist = Math.hypot(n.x - n2.x, n.y - n2.y);
                    if (dist < 75) {
                        nCtx.strokeStyle = `rgba(${rgb}, ${0.15 * (1 - dist / 75)})`;
                        nCtx.beginPath();
                        nCtx.moveTo(n.x, n.y);
                        nCtx.lineTo(n2.x, n2.y);
                        nCtx.stroke();
                    }
                }
            });
        }
        requestAnimationFrame(renderNeuralMesh);
    }
    renderNeuralMesh();

    setInterval(() => {
        if (activeView !== 'console') return;
        const diff = Math.floor((Date.now() - consoleStartTime) / 1000);
        document.getElementById('uptime-metric').textContent =
            `${('0' + Math.floor(diff / 3600)).slice(-2)}:${('0' + Math.floor((diff % 3600) / 60)).slice(-2)}:${('0' + (diff % 60)).slice(-2)}`;
        evolution *= evolutionRate;
        document.getElementById('evo-metric').textContent = evolution.toFixed(10);
    }, 1000);

    appendConsoleLog('eval', '[SYS] Exocortex command shell mounted. Awaiting host input.', 'eval');
}

// --- COMMAND PARSER ---
function processCommand(rawQuery) {
    const query = String(rawQuery || '').replace(/[<>/{}[\]\\]/gi, '').trim();
    if (!query) return;

    logEvent(analytics, 'terminal_input', { command: query });
    omniInput.value = '';
    appendConsoleLog('eval', `[HOST_CORTEX] "${query}"`, 'host');

    const lower = query.toLowerCase();
    if (lower.includes('singularity')) {
        singularity = true;
        evolutionRate = 1.045;
        consoleView.classList.add('singularity-active');
        appendConsoleLog('eval', '[CRITICAL] SINGULARITY OVERDRIVE ENGAGED...', 'warn');
        setTimeout(() => {
            singularity = false;
            evolutionRate = 1.000012;
            consoleView.classList.remove('singularity-active');
        }, 5000);
        return;
    }

    setTimeout(() => {
        let reply = 'Intent parsed. Ask specific telemetry or architecture queries.';
        if (lower.includes('status')) {
            reply = 'All sub-systems operational. CSP active, telemetry nominal.';
        } else if (lower.includes('who')) {
            reply = 'I am the Negarandeh Exocortex interface.';
        } else if (lower.includes('telemetry') || lower.includes('analyse') || lower.includes('analyze')) {
            reply = `Telemetry link active. Concurrent hosts observed: ${liveVisitorCount}. Region: europe-west1.`;
        }
        appendConsoleLog('eval', `[ASI_CORE] ${reply}`, 'eval');
    }, 350);
}

omniInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') processCommand(omniInput.value);
});
document.getElementById('send-cmd-btn').addEventListener('click', () => processCommand(omniInput.value));
document.querySelectorAll('.chip-btn').forEach((c) => {
    c.addEventListener('click', (e) => processCommand(e.currentTarget.dataset.cmd));
});

// --- TRANSITIONS & LISTENERS ---
document.getElementById('access-cortex-btn').addEventListener('click', (e) => {
    e.preventDefault();
    const terminalText = document.getElementById('mini-terminal-text');
    terminalText.textContent = "> INITIALISING CORTEX...";
    terminalText.style.color = "var(--accent-colour)";
    setTimeout(() => {
        gatewayView.classList.add('is-hidden');
        gatewayView.setAttribute('aria-hidden', 'true');
        visitorHud.classList.add('is-hidden');
        consoleView.classList.remove('is-hidden');
        consoleView.setAttribute('aria-hidden', 'false');
        bootConsole();
        logEvent(analytics, 'cortex_access');
    }, 500);
});

document.getElementById('return-gateway-btn').addEventListener('click', () => {
    activeView = 'gateway';
    consoleView.classList.add('is-hidden');
    consoleView.setAttribute('aria-hidden', 'true');
    gatewayView.classList.remove('is-hidden');
    gatewayView.setAttribute('aria-hidden', 'false');
    visitorHud.classList.remove('is-hidden');
    startGatewayLoop();
});

window.addEventListener('mousemove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
}, { passive: true });

window.addEventListener('resize', () => {
    buildGateway();
    if (consoleBooted) resizeNeuralCanvas();
}, { passive: true });

// --- TELEMETRY ENGINE (HARDENED & NON-BLOCKING) ---
function logVisitorTelemetry() {
    const countElGateway = document.getElementById('gateway-visitors');
    const countElConsole = document.getElementById('console-visitors');

    const connectedRef = ref(db, '.info/connected');
    const visitorsRef = ref(db, 'active_visitors');
    const logsRef = ref(db, 'visitor_logs');

    let hasLoggedVisit = false;

    const geoPromise = (async () => {
        const geo = { city: "Unknown", country: "Unknown", ip: "Hidden" };
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3000);
        try {
            const res = await fetch('https://get.geojs.io/v1/ip/geo.json', { signal: controller.signal });
            if (res.ok) {
                const data = await res.json();
                if (data.ip) geo.ip = String(data.ip).slice(0, 45);
                if (data.city) geo.city = String(data.city).slice(0, 95);
                if (data.country) geo.country = String(data.country).slice(0, 95);
            }
        } catch (_) {
            console.warn("GeoJS unavailable, using fallback values.");
        } finally {
            clearTimeout(timer);
        }
        return geo;
    })();

    // Subscribe immediately to active_visitors
    onValue(visitorsRef, (snap) => {
        const count = typeof snap.size === 'number'
            ? snap.size
            : (snap.exists() ? Object.keys(snap.val()).length : 0);
        liveVisitorCount = count;
        if (countElGateway) countElGateway.textContent = count;
        if (countElConsole) countElConsole.textContent = count;
    }, (err) => {
        console.error("Failed to read active_visitors:", err);
    });

    // Register presence and write a single validated visit log on connect
    onValue(connectedRef, (snap) => {
        if (snap.val() === true) {
            const mySessionRef = push(visitorsRef);
            onDisconnect(mySessionRef).remove()
                .then(() => set(mySessionRef, true))
                .catch((err) => console.error("Active visitors write blocked:", err));

            if (!hasLoggedVisit) {
                hasLoggedVisit = true;
                let safeAgent = navigator.userAgent || "Unknown";
                if (safeAgent.length > 290) safeAgent = safeAgent.substring(0, 290) + "...";

                geoPromise.then((geo) => {
                    return set(push(logsRef), {
                        timestamp: new Date().toISOString().slice(0, 45),
                        userAgent: safeAgent,
                        ipAddress: geo.ip,
                        city: geo.city,
                        country: geo.country
                    });
                }).catch((err) => console.error("Visitor log write blocked:", err));
            }
        }
    });
}

// --- BOOT SEQUENCE ---
applyTheme('auto');
buildGateway();
injectGatewayQuote();
document.getElementById('mini-terminal-text').textContent = "> SYSTEM INTEGRITY VERIFIED.";
logVisitorTelemetry();
startGatewayLoop();