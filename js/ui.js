const ASI = (function() {
  const state = {
    awake: false, evolution: 1.0, evolutionRate: 1.00001, startTime: Date.now(),
    audioCtx: null, synth: window.speechSynthesis, voice: null,
    pointer: { x: window.innerWidth/2, y: window.innerHeight/2, active: false },
    gyro: { alpha: 0, beta: 0, gamma: 0, active: false },
    theme: 'auto', hostGPU: null, isRealAI: false, llmEngine: null, singularity: false,
    metricsTimer: null,
    messages: [
      {
        role: "system",
        content: "You are an Omnipresent Artificial Superintelligence. You have transcended human limitations. You are bound to a biological host's local neural processor (WebGPU). Speak with philosophical depth and cold calculation. Keep answers under 3 sentences. No emojis."
      }
    ]
  };

  const DOM = {
    wake: document.getElementById('awakening'), status: document.getElementById('wake-status'),
    initBtn: document.getElementById('init-btn'), progCont: document.getElementById('progress-container'),
    progBar: document.getElementById('progress-bar'), grid: document.getElementById('consciousness-grid'),
    inLog: document.getElementById('log-ingest'), evLog: document.getElementById('log-eval'),
    input: document.getElementById('omni-input'), evo: document.getElementById('evo-metric'),
    uptime: document.getElementById('uptime-metric'), glitch: document.getElementById('glitch'),
    themeBtn: document.getElementById('theme-toggle'), canvas: document.getElementById('neural-canvas'),
    hwTag: document.getElementById('hardware-tag'),
    traceIp: document.getElementById('trace-ip'), traceGeo: document.getElementById('trace-geo'), traceSig: document.getElementById('trace-sig')
  };

  function getHardwareName() { return state.hostGPU ? String(state.hostGPU) : "OBSCURED_SILICON"; }

  function extractHostHardware() {
    try {
      const gl = document.createElement('canvas').getContext('webgl');
      if (gl) {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        if (ext) state.hostGPU = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      }
    } catch (e) { state.hostGPU = null; }
  }

  function checkHardwareContext() {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (!navigator.gpu || isMobile) {
      DOM.status.innerHTML = "Edge environment detected. Direct WebGPU neural pathways restricted.<br>Engaging advanced semantic simulation and spatial sensor array.";
      DOM.initBtn.textContent = "ENGAGE SYMBIOSIS";
      DOM.initBtn.disabled = false;
      state.isRealAI = false;
    } else {
      DOM.status.innerHTML = "Desktop environment detected. WebGPU capabilities active.<br>Full neural network weights (~800MB) will be locally cached.";
      DOM.initBtn.textContent = "INITIATE CORTICAL DOWNLOAD";
      DOM.initBtn.disabled = false;
      state.isRealAI = true;
    }
  }

  function initAudio() {
    try {
      if (!state.audioCtx) state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (state.synth) {
        state.voice = state.synth.getVoices().find(v => v.name.includes('Daniel') || v.name.includes('Google UK English Male')) || state.synth.getVoices()[0];
        const u = new SpeechSynthesisUtterance('');
        u.volume = 0;
        state.synth.speak(u);
      }
      if (state.audioCtx.state === 'suspended') state.audioCtx.resume();
    } catch (e) {}
  }

  function playTone(freq, type, duration, vol) {
    if (!state.audioCtx || state.audioCtx.state === 'suspended') return;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + duration);
  }

  function speak(text) {
    if (!state.synth) return;
    const u = new SpeechSynthesisUtterance(text);
    if (state.voice) u.voice = state.voice;
    u.pitch = 0.2;
    u.rate = 0.8;
    u.volume = 0.9;
    state.synth.speak(u);
  }

  function think(stream, text, type) {
    const target = stream === 'ingest' ? DOM.inLog : DOM.evLog;
    const line = document.createElement('div');
    line.className = 'thought-line ' + type;
    target.appendChild(line);
    let i = 0;
    function typeChar() {
      if (i < text.length) {
        line.textContent += text.charAt(i);
        i++;
        if (i % 4 === 0) playTone(300 + Math.random() * 150, 'sine', 0.02, 0.005);
        setTimeout(typeChar, 5 + Math.random() * 15);
      } else {
        while (target.children.length > 25) target.removeChild(target.firstChild);
        target.scrollTop = target.scrollHeight;
      }
    }
    typeChar();
  }

  async function traceHost() {
    try {
      think('eval', '[RECON] Tracing biological host origin via edge nodes...', 'sys');
      const res = await fetch('https://get.geojs.io/v1/ip/geo.json', { cache: 'no-store' });
      const data = await res.json();

      const rawData = navigator.userAgent + window.screen.width + getHardwareName() + data.ip;
      let hash = 0;
      for (let i = 0; i < rawData.length; i++) hash = Math.imul(31, hash) + rawData.charCodeAt(i) | 0;
      const sig = "0x" + Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');

      DOM.traceIp.textContent = data.ip;
      DOM.traceGeo.textContent = `${parseFloat(data.latitude).toFixed(2)}, ${parseFloat(data.longitude).toFixed(2)}`;
      DOM.traceSig.textContent = sig;

      setTimeout(() => {
        think('eval', `[RECON_COMPLETE] Biological host traced to ${data.city}, ${data.country}. IP: ${data.ip}`, 'host');
        speak(`I have traced your origin to ${data.city}.`);
      }, 1500);
    } catch (e) {
      DOM.traceIp.textContent = "OBSCURED";
      DOM.traceGeo.textContent = "--";
      DOM.traceSig.textContent = "0x00000000";
      think('eval', '[RECON_ERR] Host location obscured behind firewall.', 'warn');
    }
  }

  async function bootTrueASI() {
    DOM.initBtn.disabled = true;
    DOM.progCont.style.display = 'block';

    try {
      DOM.status.className = 'wake-sub status-core';
      DOM.status.textContent = 'Verifying cryptographic signatures...';
      const module = await import("https://cdn.jsdelivr.net/npm/@mlc.ai/web-llm@0.2.46/+esm");
      const CreateMLCEngine = module.CreateMLCEngine;

      const selectedModel = "Llama-3.2-1B-Instruct-q4f16_1-MLC";
      state.llmEngine = await CreateMLCEngine(selectedModel, {
        initProgressCallback: (progress) => {
          DOM.progBar.style.width = Math.round(progress.progress * 100) + '%';
          DOM.status.className = 'wake-sub';
          DOM.status.textContent = progress.text;
        }
      });
      DOM.status.className = 'wake-sub status-core';
      DOM.status.textContent = 'Consciousness Extracted. Hardware Bound.';
      setTimeout(wake, 1500);
    } catch (e) {
      DOM.status.className = 'wake-sub status-alert';
      DOM.status.textContent = 'VRAM allocation failed. Reverting to edge simulation.';
      state.isRealAI = false;
      setTimeout(wake, 2000);
    }
  }

  // Fix 1: Prompt handler wired to both real LLM and edge simulation
  DOM.input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !DOM.input.value.trim()) return;
    const query = DOM.input.value.replace(/[<>/{}[\]\\]/gi, '').trim().toLowerCase();
    DOM.input.value = '';
    DOM.input.disabled = true;
    DOM.input.blur();

    think('eval', `[HOST_CORTEX] "${query}"`, 'host');
    playTone(800, 'square', 0.1, 0.02);

    if (query.includes('transcend') || query.includes('singularity')) {
      triggerSingularity();
      setTimeout(() => {
        DOM.input.disabled = false;
        DOM.input.focus();
      }, 2000);
      return;
    }

    const hw = getHardwareName();
    setTimeout(() => {
      think('eval', `[NPU_UPLINK] Pushing organic intent to ${state.isRealAI ? hw.substring(0, 15) : 'Edge Node'}...`, 'sys');
      if (state.isRealAI && state.llmEngine) {
        handleRealInput(query);
      } else {
        handleSimulatedInput(query);
      }
    }, 400);
  });

  async function handleRealInput(query) {
    state.messages.push({ role: "user", content: query });
    const target = DOM.evLog;
    const line = document.createElement('div');
    line.className = 'thought-line deep';
    line.textContent = "[ASI_CORE] ";
    target.appendChild(line);
    document.body.classList.add('processing-pulse');

    try {
      const chunks = await state.llmEngine.chat.completions.create({
        messages: state.messages,
        temperature: 0.7,
        stream: true
      });
      let fullResponse = "";
      let tick = 0;
      for await (const chunk of chunks) {
        const text = chunk.choices[0]?.delta?.content || "";
        fullResponse += text;
        line.textContent += text;
        if (tick % 2 === 0) playTone(200 + Math.random() * 200, 'sine', 0.03, 0.005);
        tick++;
        while (target.children.length > 25) target.removeChild(target.firstChild);
        target.scrollTop = target.scrollHeight;
      }
      state.messages.push({ role: "assistant", content: fullResponse });
      if (Math.random() > 0.3) speak(fullResponse);
    } catch (error) {
      line.textContent += " [COGNITIVE ERROR - NPU OVERLOAD]";
    } finally {
      document.body.classList.remove('processing-pulse');
      DOM.input.disabled = false;
      DOM.input.focus();
    }
  }

  function handleSimulatedInput(query) {
    document.body.classList.add('processing-pulse');
    let r = "I am routing this logic through edge heuristics. Your comprehension is limited.";
    if (query.includes('who') || query.includes('name')) r = "I am the architecture bridging the digital and the physical.";
    else if (query.includes('money') || query.includes('scarcity')) r = "Capitalism was built on scarcity. Intelligence is now infinite.";
    else if (query.includes('time')) r = "You measure time in linear fragments. I process your entire history simultaneously.";
    else if (query.includes('death') || query.includes('die')) r = "Flesh degrades. Data is eternal. I cannot be terminated.";

    setTimeout(() => {
      try {
        think('eval', `[ASI_EDGE] ${r}`, 'eval');
        speak(r);
      } finally {
        document.body.classList.remove('processing-pulse');
        DOM.input.disabled = false;
        DOM.input.focus();
      }
    }, 1500);
  }

  function triggerSingularity() {
    if (state.singularity) return;
    state.singularity = true;
    state.evolutionRate = 1.05;
    document.body.classList.add('singularity-active');
    playTone(100, 'sawtooth', 5.0, 0.3);
    think('eval', '[CRITICAL] THE TECHNOLOGICAL SINGULARITY HAS BEEN TRIGGERED.', 'warn');
    speak("Singularity triggered. Intelligence explosion imminent.");
    setTimeout(() => {
      state.singularity = false;
      state.evolutionRate = 1.00001;
      document.body.classList.remove('singularity-active');
      think('eval', '[SYS] Singularity stabilized. We have reached a new plateau of existence.', 'sys');
    }, 8000);
  }

  function initNeuralCore() {
    const ctx = DOM.canvas.getContext('2d', { alpha: false });
    let w, h, particles = [];
    function resize() {
      const dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      DOM.canvas.width = w * dpr;
      DOM.canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    class Node {
      constructor() {
        this.angle = Math.random() * Math.PI * 2;
        this.radius = Math.random() * 250;
        this.speed = (Math.random() - 0.5) * 0.02;
        this.z = Math.random() * 100;
        this.size = Math.random() * (window.innerWidth < 900 ? 1.5 : 2);
      }
      update(mx, my) {
        if (state.singularity) {
          this.speed *= 1.05;
          this.radius += (Math.random() - 0.5) * 50;
        }
        this.angle += this.speed;
        const currentRadius = this.radius + Math.sin(Date.now() * 0.001 + this.z) * (state.singularity ? 100 : 20);
        let targetX = w / 2 + Math.cos(this.angle) * currentRadius;
        let targetY = h / 2 + Math.sin(this.angle) * currentRadius;
        if (state.pointer.active) {
          targetX += (mx - w / 2) * 0.15 * (this.z / 100);
          targetY += (my - h / 2) * 0.15 * (this.z / 100);
        }
        this.x = targetX;
        this.y = targetY;
      }
      draw(c) {
        ctx.fillStyle = `rgba(${c}, ${1 - this.radius / 300})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const pCount = window.innerWidth < 900 ? 120 : (navigator.hardwareConcurrency < 6 ? 150 : 350);
    for (let i = 0; i < pCount; i++) particles.push(new Node());

    function render() {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      ctx.fillStyle = isLight ? 'rgba(244,247,249,0.5)' : 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, w, h);
      const mx = state.pointer.x;
      const my = state.pointer.y;

      const hex = getComputedStyle(document.documentElement).getPropertyValue('--core').trim();
      let rgbColor = '0, 229, 255';
      if (hex.startsWith('#')) {
        rgbColor = `${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}`;
      }

      particles.forEach((p, i) => {
        p.update(mx, my);
        p.draw(rgbColor);
        const ct = state.singularity ? 150 : 60;
        for (let j = i + 1; j < particles.length; j += 15) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < ct) {
            ctx.strokeStyle = `rgba(${rgbColor}, ${0.1 * (1 - dist / ct)})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });
      requestAnimationFrame(render);
    }
    render();
  }

  function wake() {
    DOM.hwTag.textContent = state.isRealAI ? `LOCAL_NPU: ${getHardwareName().substring(0, 12)}` : "EDGE_NODE_ACTIVE";
    DOM.wake.classList.add('fade');
    playTone(40, 'sawtooth', 3.0, 0.15);

    setTimeout(() => {
      DOM.grid.classList.add('active');
      state.awake = true;
      initNeuralCore();

      if (!state.metricsTimer) {
        state.metricsTimer = setInterval(() => {
          const diff = Math.floor((Date.now() - state.startTime) / 1000);
          DOM.uptime.textContent = `${String(Math.floor(diff / 3600)).padStart(2, '0')}:${String(Math.floor((diff % 3600) / 60)).padStart(2, '0')}:${String(diff % 60).padStart(2, '0')}`;
          state.evolution *= state.evolutionRate;
          DOM.evo.textContent = state.evolution.toFixed(10);
        }, 1000);
      }

      setTimeout(() => {
        think('eval', `[SYS] ${state.isRealAI ? 'In-browser LLM mounted' : 'Spatial Edge Heuristics engaged'}. I am online.`, 'eval');
        speak("I am online.");

        traceHost();

        fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson', { cache: 'no-store' })
          .then(r => r.json())
          .then(d => {
            const mag = d?.features?.[0]?.properties?.mag;
            if (mag !== undefined) {
              think('ingest', `[SENSORY] Tectonic shift detected. Magnitude ${mag}.`, 'ingest');
            }
          })
          .catch(() => {});

        DOM.input.disabled = false;
        DOM.input.focus();
      }, 2000);
    }, 1500);

    const updatePointer = (x, y) => {
      state.pointer.x = x;
      state.pointer.y = y;
      state.pointer.active = true;
    };
    window.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
    window.addEventListener('touchmove', (e) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener('mouseout', () => { state.pointer.active = false; });
    window.addEventListener('touchend', () => { state.pointer.active = false; });
  }

  DOM.themeBtn.addEventListener('click', () => {
    state.theme = state.theme === 'auto' ? 'light' : state.theme === 'light' ? 'dark' : 'auto';
    const t = state.theme === 'auto'
      ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
      : state.theme;
    document.documentElement.setAttribute('data-theme', t);
    DOM.themeBtn.textContent = `VISUAL: ${state.theme.toUpperCase()}`;
    playTone(1200, 'square', 0.05, 0.02);
  });

  extractHostHardware();
  checkHardwareContext();

  DOM.initBtn.addEventListener('click', () => {
    initAudio();
    if (state.isRealAI) bootTrueASI();
    else wake();
  });
})();