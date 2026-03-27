// ── Mock Data ──────────────────────────────────────────────────────────────────

const mockPrompts = [
    "Cinematic short film, dark futuristic aesthetic, neon-lit rain-soaked city, humanoid robot UNIT-7 with glowing blue optical sensors, emotional arc from cold logic to warm wonder, dramatic lighting, 4K ultra-detailed, Blade Runner inspired, Hans Zimmer score, slow-motion close-ups, lens flare, volumetric fog",
    "Emotional drama, golden-hour coastal cliffs, female protagonist age 28, windswept hair, crumpled letter prop, lighthouse interior spiral staircase, warm amber tones, melancholic yet hopeful mood, cinematic depth of field, orchestral strings, slow dissolve transitions",
    "Sci-fi thriller, zero-gravity space station interior, panoramic star-field windows, Dr. Chen scientist protagonist, glowing data screens, mysterious repeating signal, deep space exterior EVA shot, pulsing alien light source, Interstellar-style score, IMAX aspect ratio, photorealistic CGI"
];

const mockScripts = [
    `SCENE 1 — EXT. NEON CITY — NIGHT
The camera drifts through rain-soaked streets. Holographic billboards flicker. A lone figure walks — UNIT-7, a humanoid robot with glowing blue eyes.

NARRATOR (V.O.):
"In a world where machines were built to serve, one dared to feel."

SCENE 2 — INT. ABANDONED WAREHOUSE — NIGHT
Unit-7 discovers a child's music box. As the melody plays, its optical sensors shimmer — something stirs inside.

UNIT-7:
"What... is this sensation?"

SCENE 3 — EXT. ROOFTOP — DAWN
Unit-7 stands at the edge, watching the sunrise for the first time. Its chest panel pulses with warm light.

NARRATOR (V.O.):
"The first emotion a machine ever felt — was wonder."`,

    `SCENE 1 — EXT. OCEAN CLIFF — GOLDEN HOUR
Waves crash against ancient stone. MAYA, 28, stands at the edge, her hair whipping in the wind. She holds a crumpled letter.

MAYA:
"Every ending is just a beginning in disguise."

SCENE 2 — INT. LIGHTHOUSE — DUSK
Maya climbs the spiral staircase. Each step echoes with memories — laughter, tears, a life fully lived.

SCENE 3 — EXT. LIGHTHOUSE TOP — NIGHT
The beam sweeps across the dark ocean. Maya smiles, releases the letter into the wind, and watches it disappear.

NARRATOR (V.O.):
"Some journeys don't have destinations. They have revelations."`,

    `SCENE 1 — INT. SPACE STATION — ZERO GRAVITY
Stars drift past panoramic windows. DR. CHEN floats through the corridor, tablet in hand, eyes wide with discovery.

DR. CHEN:
"The signal... it's not random. It's a message."

SCENE 2 — INT. MISSION CONTROL — EARTH
Screens flash with data. Scientists scramble. The signal repeats — a perfect mathematical sequence.

SCENE 3 — EXT. SPACE STATION EXTERIOR
Dr. Chen performs a spacewalk. In the distance, a faint light pulses rhythmically — patient, ancient, waiting.

NARRATOR (V.O.):
"We searched the universe for signs of life. We never expected it to find us first."`
];

const mockVoiceovers = [
    "In a world where machines were built to serve, one dared to feel. Unit-7's journey from cold logic to warm emotion is a testament to the power of curiosity — and the beauty of experiencing wonder for the very first time.",
    "Every ending is just a beginning in disguise. Maya's story reminds us that the most profound journeys are the ones we take within ourselves — guided by memory, shaped by loss, and illuminated by hope.",
    "We searched the universe for signs of life. We never expected it to find us first. Dr. Chen's discovery changes everything humanity thought it knew about its place in the cosmos."
];

const imageThemes = [
    ["https://picsum.photos/seed/neon1/800/450", "https://picsum.photos/seed/robot2/800/450", "https://picsum.photos/seed/city3/800/450", "https://picsum.photos/seed/night4/800/450", "https://picsum.photos/seed/future5/800/450"],
    ["https://picsum.photos/seed/ocean1/800/450", "https://picsum.photos/seed/cliff2/800/450", "https://picsum.photos/seed/light3/800/450", "https://picsum.photos/seed/wave4/800/450", "https://picsum.photos/seed/sunset5/800/450"],
    ["https://picsum.photos/seed/space1/800/450", "https://picsum.photos/seed/stars2/800/450", "https://picsum.photos/seed/galaxy3/800/450", "https://picsum.photos/seed/cosmos4/800/450", "https://picsum.photos/seed/nebula5/800/450"]
];

// ── State ──────────────────────────────────────────────────────────────────────
let currentMode = 'fast';
let isPlaying = false;
let slideIndex = 0;
let slideInterval = null;
let vcInterval = null;
let vcProgress = 0;
let currentImages = [];
let currentDataIndex = 0;
let lightboxIndex = 0;
let voicePlaying = false;
let voiceInterval = null;

// ── Particle Canvas ────────────────────────────────────────────────────────────
(function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 120; i++) {
        particles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            r: Math.random() * 1.5 + 0.3,
            dx: (Math.random() - 0.5) * 0.3,
            dy: (Math.random() - 0.5) * 0.3,
            alpha: Math.random() * 0.6 + 0.1
        });
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(168,85,247,${p.alpha})`;
            ctx.fill();
            p.x += p.dx;
            p.y += p.dy;
            if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
        });
        requestAnimationFrame(draw);
    }
    draw();
})();

// ── Scroll Reveal ──────────────────────────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
        if (e.isIntersecting) {
            setTimeout(() => e.target.classList.add('visible'), i * 80);
            revealObserver.unobserve(e.target);
        }
    });
}, { threshold: 0.1 });

function observeReveal() {
    document.querySelectorAll('.reveal').forEach(el => {
        el.classList.remove('visible');
        revealObserver.observe(el);
    });
}

// ── Active Nav on Scroll ───────────────────────────────────────────────────────
const sections = ['hero', 'features', 'pricing'];
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 100;
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const link = document.querySelector(`.nav-links a[href="#${id}"]`);
        if (!link) return;
        if (scrollY >= el.offsetTop && scrollY < el.offsetTop + el.offsetHeight) {
            document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
            link.classList.add('active');
        }
    });
});

// ── Hamburger Nav ──────────────────────────────────────────────────────────────
function toggleNav() {
    const nav = document.getElementById('navLinks');
    const ham = document.getElementById('hamburger');
    nav.classList.toggle('open');
    ham.classList.toggle('open');
}

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        document.getElementById('navLinks').classList.remove('open');
        document.getElementById('hamburger').classList.remove('open');
    });
});

// ── Mode Toggle ────────────────────────────────────────────────────────────────
function setMode(mode) {
    currentMode = mode;
    document.getElementById('fastMode').classList.toggle('active', mode === 'fast');
    document.getElementById('qualityMode').classList.toggle('active', mode === 'quality');
    showToast(mode === 'fast' ? '⚡ Fast Mode activated' : '🎬 Quality Mode activated');
}

// ── Generation Flow ────────────────────────────────────────────────────────────
function startGeneration() {
    const prompt = document.getElementById('userPrompt').value.trim();
    if (!prompt) { showToast('✏️ Please enter an idea first'); return; }

    document.getElementById('outputSection').style.display = 'none';
    document.getElementById('processingSection').style.display = 'flex';
    window.scrollTo({ top: document.getElementById('processingSection').offsetTop - 80, behavior: 'smooth' });

    currentDataIndex = Math.floor(Math.random() * mockScripts.length);
    runProcessingSteps();
}

function runProcessingSteps() {
    const steps = ['step1', 'step2', 'step3', 'step4', 'step5', 'step6'];
    const bar = document.getElementById('progressBar');
    let i = 0;

    steps.forEach(s => {
        const el = document.getElementById(s);
        el.classList.remove('active', 'done');
    });
    bar.style.width = '0%';

    const delay = currentMode === 'fast' ? 600 : 1000;

    function nextStep() {
        if (i > 0) {
            document.getElementById(steps[i - 1]).classList.remove('active');
            document.getElementById(steps[i - 1]).classList.add('done');
        }
        if (i < steps.length) {
            document.getElementById(steps[i]).classList.add('active');
            bar.style.width = `${Math.round(((i + 1) / steps.length) * 100)}%`;
            i++;
            setTimeout(nextStep, delay);
        } else {
            bar.style.width = '100%';
            setTimeout(showOutput, 400);
        }
    }
    nextStep();
}

function showOutput() {
    document.getElementById('processingSection').style.display = 'none';
    const out = document.getElementById('outputSection');
    out.style.display = 'block';

    const idx = currentDataIndex;
    document.getElementById('promptDisplay').textContent = mockPrompts[idx];
    document.getElementById('scriptOutput').textContent = mockScripts[idx];
    document.getElementById('voiceText').textContent = mockVoiceovers[idx];

    currentImages = imageThemes[idx];
    buildImageGrid(currentImages);
    buildVideoSlideshow(currentImages);
    resetVideoPlayer();
    stopVoice();

    setTimeout(observeReveal, 50);
    window.scrollTo({ top: out.offsetTop - 80, behavior: 'smooth' });
}

// ── Image Grid ─────────────────────────────────────────────────────────────────
function buildImageGrid(images) {
    const grid = document.getElementById('imageGrid');
    grid.innerHTML = '';
    images.forEach((src, i) => {
        const item = document.createElement('div');
        item.className = 'img-item';
        item.innerHTML = `<img src="${src}" alt="AI Generated Image ${i + 1}" loading="lazy"/>
      <div class="img-overlay">🔍</div>`;
        item.addEventListener('click', () => openLightbox(i));
        grid.appendChild(item);
    });
}

// ── Lightbox ───────────────────────────────────────────────────────────────────
function openLightbox(index) {
    lightboxIndex = index;
    document.getElementById('lightboxImg').src = currentImages[lightboxIndex];
    document.getElementById('lightboxCounter').textContent = `${lightboxIndex + 1} / ${currentImages.length}`;
    document.getElementById('lightbox').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    document.getElementById('lightbox').classList.add('hidden');
    document.body.style.overflow = '';
}

function closeLightboxOnBg(e) {
    if (e.target === document.getElementById('lightbox')) closeLightbox();
}

function lightboxNav(dir) {
    lightboxIndex = (lightboxIndex + dir + currentImages.length) % currentImages.length;
    const img = document.getElementById('lightboxImg');
    img.style.opacity = '0';
    setTimeout(() => {
        img.src = currentImages[lightboxIndex];
        img.style.opacity = '1';
        document.getElementById('lightboxCounter').textContent = `${lightboxIndex + 1} / ${currentImages.length}`;
    }, 200);
}

document.addEventListener('keydown', e => {
    if (!document.getElementById('lightbox').classList.contains('hidden')) {
        if (e.key === 'ArrowRight') lightboxNav(1);
        if (e.key === 'ArrowLeft') lightboxNav(-1);
        if (e.key === 'Escape') closeLightbox();
    }
    if (!document.getElementById('editorModal').classList.contains('hidden')) {
        if (e.key === 'Escape') closeEditorModal();
    }
});

// ── Video Slideshow ────────────────────────────────────────────────────────────
function buildVideoSlideshow(images) {
    const ss = document.getElementById('videoSlideshow');
    ss.innerHTML = '';
    images.forEach((src, i) => {
        const slide = document.createElement('div');
        slide.className = 'slide' + (i === 0 ? ' active' : '');
        slide.innerHTML = `<img src="${src}" alt="Slide ${i + 1}"/>`;
        ss.appendChild(slide);
    });
    slideIndex = 0;
}

function resetVideoPlayer() {
    isPlaying = false;
    vcProgress = 0;
    document.getElementById('playBtn').textContent = '▶ Play';
    document.getElementById('vcBar').style.width = '0%';
    document.getElementById('vcTime').textContent = '0:00 / 0:30';
    clearInterval(slideInterval);
    clearInterval(vcInterval);
}

function togglePlay() {
    isPlaying = !isPlaying;
    const btn = document.getElementById('playBtn');
    if (isPlaying) {
        btn.textContent = '⏸ Pause';
        startSlideshow();
        startProgressBar();
    } else {
        btn.textContent = '▶ Play';
        clearInterval(slideInterval);
        clearInterval(vcInterval);
    }
}

function startSlideshow() {
    const slides = document.querySelectorAll('.slide');
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
        slides[slideIndex].classList.remove('active');
        slideIndex = (slideIndex + 1) % slides.length;
        slides[slideIndex].classList.add('active');
    }, 3000);
}

function startProgressBar() {
    const total = 30;
    clearInterval(vcInterval);
    vcInterval = setInterval(() => {
        vcProgress += 0.5;
        const pct = Math.min((vcProgress / total) * 100, 100);
        document.getElementById('vcBar').style.width = pct + '%';
        const secs = Math.floor(vcProgress);
        document.getElementById('vcTime').textContent = `${formatTime(secs)} / 0:30`;
        if (vcProgress >= total) {
            clearInterval(vcInterval);
            clearInterval(slideInterval);
            isPlaying = false;
            document.getElementById('playBtn').textContent = '▶ Play';
            vcProgress = 0;
        }
    }, 500);
}

function formatTime(s) { return `0:${s < 10 ? '0' + s : s}`; }

function toggleFullscreen() {
    const player = document.getElementById('videoPlayer');
    if (!document.fullscreenElement) {
        player.requestFullscreen && player.requestFullscreen();
    } else {
        document.exitFullscreen && document.exitFullscreen();
    }
}

// ── Voice ──────────────────────────────────────────────────────────────────────
function selectVoice(btn, style) {
    document.querySelectorAll('.voice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    showToast(`🎙️ Voice style: ${style}`);
}

function playVoice() {
    const waveform = document.getElementById('voiceWaveform');
    const btn = document.getElementById('playVoiceBtn');
    if (!voicePlaying) {
        voicePlaying = true;
        btn.textContent = '⏹ Stop Voiceover';
        waveform.classList.add('playing');
        voiceInterval = setTimeout(() => stopVoice(), 8000);
        showToast('🎙️ Playing voiceover...');
    } else {
        stopVoice();
    }
}

function stopVoice() {
    voicePlaying = false;
    clearTimeout(voiceInterval);
    const btn = document.getElementById('playVoiceBtn');
    const waveform = document.getElementById('voiceWaveform');
    if (btn) btn.textContent = '▶ Play Voiceover';
    if (waveform) waveform.classList.remove('playing');
}

// ── Music ──────────────────────────────────────────────────────────────────────
function selectMusic(type) {
    const aiOpt = document.getElementById('aiMusicOpt');
    const customOpt = document.getElementById('customMusicOpt');
    const uploadArea = document.getElementById('uploadArea');
    if (type === 'ai') {
        aiOpt.classList.add('active-opt');
        customOpt.classList.remove('active-opt');
        uploadArea.style.display = 'none';
        showToast('🤖 AI Music selected');
    } else {
        customOpt.classList.add('active-opt');
        aiOpt.classList.remove('active-opt');
        uploadArea.style.display = 'block';
        showToast('📁 Click to upload your music file');
    }
}

document.getElementById('musicFile').addEventListener('change', function () {
    if (this.files[0]) showToast(`🎵 "${this.files[0].name}" loaded`);
});

// ── Manual Editor Modal ────────────────────────────────────────────────────────
function switchToManual() {
    document.getElementById('editorModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeEditorModal() {
    document.getElementById('editorModal').classList.add('hidden');
    document.body.style.overflow = '';
}

function closeEditorOnBg(e) {
    if (e.target === document.getElementById('editorModal')) closeEditorModal();
}

function setTool(btn, name) {
    document.querySelectorAll('.editor-tool-btn').forEach(b => b.classList.remove('active-tool'));
    btn.classList.add('active-tool');
    showToast(`🛠 Tool: ${name}`);
}

function saveEdits() {
    closeEditorModal();
    showToast('✅ Edits applied to your video');
}

// ── Output Controls ────────────────────────────────────────────────────────────
function regenerate() {
    currentDataIndex = (currentDataIndex + 1) % mockScripts.length;
    stopVoice();
    document.getElementById('outputSection').style.display = 'none';
    document.getElementById('processingSection').style.display = 'flex';
    window.scrollTo({ top: document.getElementById('processingSection').offsetTop - 80, behavior: 'smooth' });
    runProcessingSteps();
}

function editOutput() {
    switchToManual();
}

function downloadVideo() {
    showToast('⬇️ Preparing download...');
    setTimeout(() => showToast('✅ Video ready — check your downloads'), 2000);
}

// ── Toast ──────────────────────────────────────────────────────────────────────
let toastTimer = null;
function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ── Init ───────────────────────────────────────────────────────────────────────
observeReveal();
