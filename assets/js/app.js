(() => {
  "use strict";

  const STORAGE_KEY = "sismul_varesa_group_profile_v1";
  const THEME_KEY = "sismul_theme_v1";

  const DEFAULT_GROUP = {
    groupName: "Kelompok Praktikum SISMUL",
    groupNote: "Pembagian 4 tugas praktikum Sistem Multimedia dalam satu proyek video pendek. Nama anggota tersimpan di browser ini dan ikut terbawa saat kamu klik Salin Link Kelompok.",
    pencil: "Anggota Animasi (belum diisi)",
    audacity: "Anggota Audacity (belum diisi)",
    kdenlive: "Anggota Kdenlive (belum diisi)",
    gimp: "Anggota GIMP (belum diisi)"
  };

  const URL_PARAM_MAP = [
    ["g", "groupName"],
    ["n", "groupNote"],
    ["p", "pencil"],
    ["a", "audacity"],
    ["k", "kdenlive"],
    ["m", "gimp"]
  ];

  const BUBBLE_MAP = {
    varesa: {
      burger: "uploads/assets/08_bubble_hamburger.png",
      big: "uploads/assets/08b_bubble_varesa_big_burger.png",
      soda: "uploads/assets/09_bubble_soda.png"
    },
    paimon: {
      nobig: "uploads/assets/08c_bubble_paimon_no_big_burger.png",
      burger: "uploads/assets/08_bubble_hamburger.png"
    }
  };

  const TECHNIQUE_NOTES = {
    varesa: {
      title: "Catatan Teknik: Pop Cat Varesa",
      dotColor: "#e36588",
      items: [
        "<strong>2 frame biner:</strong> hanya pakai kucing polos tutup (<code>:3</code>) dan buka lebar (<code>:O</code>) tanpa frame setengah agar gaya meme tetap tegas.",
        "<strong>Rambut &amp; telinga resmi:</strong> crop poni, tanduk, telinga sapi, dan lonceng emas dari artwork resmi Varesa lalu dibersihkan dari sisa latar langit.",
        "<strong>Sudut &amp; mulut:</strong> rambut dimiringkan <code>-7.0&deg;</code> (tutup) dan <code>-8.5&deg;</code> (buka) dengan masking bibir supaya poni tidak menutupi mulut <code>:O</code>.",
        "<strong>Lapisan meja depan:</strong> counter quartz ditaruh di atas karakter sehingga leher kucing terlihat berada rapi di belakang meja."
      ]
    },
    paimon: {
      title: "Catatan Teknik: Kasir Paimon",
      dotColor: "#248f8a",
      items: [
        "<strong>2 pose kasir:</strong> stiker <em>idle</em> untuk menolak burger besar dan stiker tutup mata (<em>react</em>) saat menawarkan burger normal.",
        "<strong>Bersihkan bubble bawaan:</strong> ornamen biru pucat di sekitar kepala Paimon <em>idle</em> dihapus terlebih dulu agar menyatu dengan latar.",
        "<strong>Topi &amp; headset sejajar:</strong> properti topi <code>M</code> dan headset dipisah di kanvas <code>560&times;560</code> yang sama supaya saat toggle tidak bergeser.",
        "<strong>Kedalaman kasir:</strong> meja depan beserta monitor POS hitam ditaruh di layer paling atas agar Paimon berdiri natural di balik meja."
      ]
    }
  };

  const PRESETS = {
    varesa: [
      { id: "v1", label: "1. Kucing Polos", apply: (s) => { s.vCat = true; s.vOpen = false; s.vWig = false; s.vBg = false; s.vFg = false; s.vBubble = "none"; } },
      { id: "v2", label: "2. + Rambut & Telinga", apply: (s) => { s.vCat = true; s.vOpen = false; s.vWig = true; s.vBg = false; s.vFg = false; s.vBubble = "none"; } },
      { id: "v3", label: "3. + Buka Mulut (:O)", apply: (s) => { s.vCat = true; s.vOpen = true; s.vWig = true; s.vBg = false; s.vFg = false; s.vBubble = "none"; } },
      { id: "v4", label: "4. + Latar & Bubble", apply: (s) => { s.vCat = true; s.vOpen = true; s.vWig = true; s.vBg = true; s.vFg = true; s.vBubble = "burger"; } }
    ],
    paimon: [
      { id: "p1", label: "1. Stiker Polos", apply: (s) => { s.pPose = "idle"; s.pBase = true; s.pCap = false; s.pBg = false; s.pFg = false; s.pBubble = "none"; } },
      { id: "p2", label: "2. + Topi & Headset", apply: (s) => { s.pPose = "idle"; s.pBase = true; s.pCap = true; s.pBg = false; s.pFg = false; s.pBubble = "none"; } },
      { id: "p3", label: "3. + Meja & PC Kasir", apply: (s) => { s.pPose = "idle"; s.pBase = true; s.pCap = true; s.pBg = true; s.pFg = true; s.pBubble = "none"; } },
      { id: "p4", label: "4. + Bubble Kasir", apply: (s) => { s.pPose = "idle"; s.pBase = true; s.pCap = true; s.pBg = true; s.pFg = true; s.pBubble = "nobig"; } }
    ]
  };

  const state = {
    activeChar: "varesa",
    activePreset: "v4",
    // Varesa
    vCat: true,
    vOpen: false,
    vWig: true,
    vBg: true,
    vFg: true,
    vBubble: "burger",
    // Paimon
    pPose: "idle",
    pBase: true,
    pCap: true,
    pBg: true,
    pFg: true,
    pBubble: "nobig"
  };

  // Helpers
  const $ = (id) => document.getElementById(id);
  let toastTimer = null;

  function showToast(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("is-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("is-hidden");
    }, 2200);
  }

  function toggleHidden(el, hidden) {
    if (!el) return;
    el.classList.toggle("is-hidden", Boolean(hidden));
  }

  // Theme Toggle (Light / Dark)
  const themeToggleBtn = $("themeToggleBtn");
  const themeToggleLabel = $("themeToggleLabel");
  const themeIconMoon = $("themeIconMoon");
  const themeIconSun = $("themeIconSun");

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    if (themeToggleLabel) {
      themeToggleLabel.textContent = isDark ? "Mode Terang" : "Mode Gelap";
    }
    toggleHidden(themeIconMoon, isDark);
    toggleHidden(themeIconSun, !isDark);
  }

  let currentTheme = "light";
  try {
    currentTheme = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch (err) {
    currentTheme = "light";
  }
  applyTheme(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      currentTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(currentTheme);
      try {
        localStorage.setItem(THEME_KEY, currentTheme);
      } catch (err) {
        // Ignore storage errors
      }
      showToast(currentTheme === "dark" ? "Mode gelap diaktifkan." : "Mode terang diaktifkan.");
    });
  }

  // Interactive Web Audio Synthesizer (zero external audio files)
  const SoundFX = (() => {
    let ctx = null;
    let enabled = true;

    function getCtx() {
      if (!enabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playSweep(type, fStart, fEnd, dur, vol, delay = 0) {
      const c = getCtx();
      if (!c) return;
      try {
        const now = c.currentTime + delay;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(fStart, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), now + dur);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch (err) {
        // Silently ignore audio errors
      }
    }

    return {
      isEnabled: () => enabled,
      setEnabled: (flag) => { enabled = Boolean(flag); },
      popOpen: () => {
        const jitter = 0.94 + Math.random() * 0.12;
        playSweep("sine", 185 * jitter, 580 * jitter, 0.072, 0.16);
      },
      popClose: () => {
        const jitter = 0.95 + Math.random() * 0.10;
        playSweep("triangle", 340 * jitter, 170 * jitter, 0.055, 0.11);
      },
      toggleOn: () => {
        playSweep("triangle", 440, 660, 0.075, 0.10);
      },
      toggleOff: () => {
        playSweep("triangle", 300, 195, 0.065, 0.08);
      },
      bubble: () => {
        playSweep("sine", 290, 620, 0.085, 0.12);
      },
      switchChar: (char) => {
        if (char === "varesa") {
          playSweep("triangle", 523.25, 523.25, 0.07, 0.08, 0);
          playSweep("triangle", 659.25, 659.25, 0.09, 0.08, 0.06);
        } else {
          playSweep("sine", 659.25, 659.25, 0.06, 0.08, 0);
          playSweep("sine", 783.99, 783.99, 0.06, 0.08, 0.05);
          playSweep("sine", 1046.5, 1046.5, 0.10, 0.08, 0.10);
        }
      },
      paimonPose: (pose) => {
        if (pose === "idle") {
          playSweep("sine", 880, 1108.73, 0.09, 0.08);
        } else {
          playSweep("triangle", 500, 360, 0.11, 0.10);
        }
      },
      preset: (stepIdx) => {
        const notes = [392, 493.88, 587.33, 783.99];
        const count = Math.min(stepIdx + 1, notes.length);
        for (let i = 0; i < count; i++) {
          playSweep("triangle", notes[i], notes[i] * 1.02, 0.075, 0.07, i * 0.045);
        }
      },
      reset: () => {
        playSweep("sine", 520, 310, 0.10, 0.09);
      }
    };
  })();

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const temp = document.createElement("textarea");
      temp.value = text;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
    }
  }

  function hasCustomGroupProfile(profile) {
    return URL_PARAM_MAP.some(([, key]) => {
      const val = (profile[key] || "").trim();
      return val !== "" && val !== DEFAULT_GROUP[key];
    });
  }

  function buildShareUrl(profile, hashOverride) {
    try {
      const url = new URL(window.location.href);
      URL_PARAM_MAP.forEach(([param, key]) => {
        const val = (profile[key] || "").trim().slice(0, 120);
        if (val && val !== DEFAULT_GROUP[key]) {
          url.searchParams.set(param, val);
        } else {
          url.searchParams.delete(param);
        }
      });
      if (typeof hashOverride === "string") {
        url.hash = hashOverride;
      }
      return url.toString();
    } catch (err) {
      return window.location.href;
    }
  }

  function syncBrowserUrl(profile) {
    try {
      const nextUrl = buildShareUrl(profile, window.location.hash);
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", nextUrl);
      }
    } catch (err) {
      // Ignore history errors on restricted protocols
    }
  }

  function readProfileFromUrl() {
    const out = {};
    try {
      const params = new URLSearchParams(window.location.search);
      URL_PARAM_MAP.forEach(([param, key]) => {
        const raw = params.get(param);
        if (raw && raw.trim()) {
          out[key] = raw.trim().slice(0, 120);
        }
      });
    } catch (err) {
      // Ignore URL parse errors
    }
    return out;
  }

  // Copy link button (topbar — carries group params if customized)
  const copyLinkBtn = $("copyLinkBtn");
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", async () => {
      const url = buildShareUrl(groupProfile, window.location.hash);
      const carriesGroup = hasCustomGroupProfile(groupProfile);
      try {
        await copyTextToClipboard(url);
        showToast(carriesGroup ? "Link disalin (membawa nama kelompok)!" : "Link halaman disalin!");
      } catch (err) {
        showToast("Gagal menyalin otomatis. Salin dari address bar.");
      }
    });
  }

  // Video preview + 8-beat sync
  const video = $("previewVideo");
  const playPauseBtn = $("playPauseBtn");
  const videoClock = $("videoClock");
  const beatButtons = Array.from(document.querySelectorAll(".beat-item"));
  const beatStarts = beatButtons.map((btn) => parseFloat(btn.dataset.time || "0"));

  function updatePlayLabel() {
    if (!video || !playPauseBtn) return;
    playPauseBtn.textContent = video.paused ? "Putar Preview" : "Jeda Preview";
  }

  function updateClockAndBeat() {
    if (!video) return;
    const t = video.currentTime || 0;
    const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8.92;
    if (videoClock) {
      videoClock.textContent = `${t.toFixed(2)} / ${dur.toFixed(2)} dtk`;
    }
    let activeIdx = 0;
    for (let i = 0; i < beatStarts.length; i++) {
      if (t >= beatStarts[i] - 0.04) activeIdx = i;
    }
    beatButtons.forEach((btn, idx) => {
      btn.classList.toggle("is-active", idx === activeIdx);
    });
  }

  if (video) {
    video.addEventListener("play", updatePlayLabel);
    video.addEventListener("pause", updatePlayLabel);
    video.addEventListener("ended", updatePlayLabel);
    video.addEventListener("timeupdate", updateClockAndBeat);
    video.addEventListener("loadedmetadata", updateClockAndBeat);
  }

  if (playPauseBtn && video) {
    playPauseBtn.addEventListener("click", () => {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }

  beatButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!video) return;
      const target = parseFloat(btn.dataset.time || "0");
      video.currentTime = target;
      video.play().catch(() => {});
      updateClockAndBeat();
    });
  });

  // Storyboard jump buttons -> smooth scroll to preview & play beat
  document.querySelectorAll(".sb-jump").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = parseFloat(btn.dataset.jump || "0");
      const previewSection = $("preview");
      if (previewSection) {
        previewSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (video) {
        video.currentTime = target;
        video.play().catch(() => {});
        updateClockAndBeat();
      }
    });
  });

  // Avatar / Layer Studio
  const stageViewport = $("stageViewport");
  const popBadge = $("popBadge");
  const popFx = $("popFx");
  const stageLabel = $("stageLabel");
  const stageHint = $("stageHint");
  const soundToggleBtn = $("soundToggleBtn");
  const quickActionBtn = $("quickActionBtn");
  const resetStudioBtn = $("resetStudioBtn");
  const presetRow = $("presetRow");
  const activeLayerChips = $("activeLayerChips");
  const varesaControls = $("varesaControls");
  const paimonControls = $("paimonControls");

  let popPulseTimer = null;
  let popFxTimer = null;

  function showPopFx(text) {
    if (!popFx) return;
    popFx.textContent = text;
    popFx.classList.remove("is-hidden");
    popFx.style.animation = "none";
    void popFx.offsetWidth;
    popFx.style.animation = "";
    clearTimeout(popFxTimer);
    popFxTimer = setTimeout(() => {
      popFx.classList.add("is-hidden");
    }, 390);
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener("click", () => {
      const next = !SoundFX.isEnabled();
      SoundFX.setEnabled(next);
      soundToggleBtn.textContent = next ? "Suara: ON" : "Suara: OFF";
      soundToggleBtn.setAttribute("aria-pressed", next ? "true" : "false");
      if (next) SoundFX.toggleOn();
      showToast(next ? "Efek suara studio dinyalakan." : "Efek suara studio dimatikan.");
    });
  }

  function triggerPopPulse() {
    if (!stageViewport) return;
    stageViewport.classList.remove("is-popped");
    void stageViewport.offsetWidth;
    stageViewport.classList.add("is-popped");
    clearTimeout(popPulseTimer);
    popPulseTimer = setTimeout(() => {
      stageViewport.classList.remove("is-popped");
    }, 105);
  }

  function renderPresets() {
    if (!presetRow) return;
    const list = PRESETS[state.activeChar];
    presetRow.innerHTML = "";
    list.forEach((preset, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn" + (state.activePreset === preset.id ? " is-active" : "");
      btn.textContent = preset.label;
      btn.addEventListener("click", () => {
        preset.apply(state);
        state.activePreset = preset.id;
        triggerPopPulse();
        showPopFx(`Step ${idx + 1}!`);
        SoundFX.preset(idx);
        renderStudio();
      });
      presetRow.appendChild(btn);
    });
  }

  function renderTechniqueNote() {
    const note = TECHNIQUE_NOTES[state.activeChar];
    const title = $("noteTitle");
    const dot = $("noteDot");
    const list = $("noteList");
    if (title) title.textContent = note.title;
    if (dot) dot.style.background = note.dotColor;
    if (list) {
      list.innerHTML = note.items.map((item) => `<li>${item}</li>`).join("");
    }
  }

  function renderActiveChips() {
    if (!activeLayerChips) return;
    const names = [];
    if (state.activeChar === "varesa") {
      if (state.vBg) names.push("bg_dining");
      if (state.vCat) names.push(state.vOpen ? "cat_open" : "cat_closed");
      if (state.vWig) names.push(state.vOpen ? "wig_open" : "wig_closed");
      if (state.vFg) names.push("counter_dining");
      if (state.vBubble !== "none") names.push(`bubble_${state.vBubble}`);
    } else {
      if (state.pBg) names.push("bg_counter");
      if (state.pBase) names.push(state.pPose === "idle" ? "paimon_idle" : "paimon_react");
      if (state.pCap) names.push(state.pPose === "idle" ? "cap_idle" : "cap_react");
      if (state.pFg) names.push("counter_pos");
      if (state.pBubble !== "none") names.push(`bubble_${state.pBubble}`);
    }
    if (names.length === 0) {
      activeLayerChips.innerHTML = '<span class="layer-chip">kanvas kosong</span>';
      return;
    }
    activeLayerChips.innerHTML = names
      .map((n) => `<span class="layer-chip">${n}</span>`)
      .join('<span class="layer-arrow">&rarr;</span>');
  }

  function syncControlsFromState() {
    $("vToggleCat").checked = state.vCat;
    $("vToggleOpen").checked = state.vOpen;
    $("vToggleWig").checked = state.vWig;
    $("vToggleBg").checked = state.vBg;
    $("vToggleFg").checked = state.vFg;

    document.querySelectorAll("[data-vbubble]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.vbubble === state.vBubble);
    });

    $("pToggleBase").checked = state.pBase;
    $("pToggleCap").checked = state.pCap;
    $("pToggleBg").checked = state.pBg;
    $("pToggleFg").checked = state.pFg;

    document.querySelectorAll("[data-ppose]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.ppose === state.pPose);
    });

    document.querySelectorAll("[data-pbubble]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.pbubble === state.pBubble);
    });
  }

  function renderStudio() {
    const isVaresa = state.activeChar === "varesa";

    document.querySelectorAll(".char-tab").forEach((tab) => {
      const active = tab.dataset.char === state.activeChar;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    toggleHidden(varesaControls, !isVaresa);
    toggleHidden(paimonControls, isVaresa);

    // Stage groups
    toggleHidden($("varesaGroup"), !isVaresa);
    toggleHidden($("paimonGroup"), isVaresa);

    if (isVaresa) {
      stageLabel.textContent = "Scene: Restoran \u2022 Pop Cat Varesa";
      stageHint.textContent = 'Klik panggung untuk "Pop!" (:3 \u2194 :O)';
      quickActionBtn.textContent = state.vOpen ? "Tutup Mulut (:3)" : "Pop! Mulut (:O)";
      popBadge.textContent = state.vOpen ? "Mulut: :O" : "Mulut: :3";
      popBadge.classList.remove("is-teal");

      toggleHidden($("layerBgDining"), !state.vBg);
      toggleHidden($("layerBgCounter"), true);
      toggleHidden($("layerFgDining"), !state.vFg);
      toggleHidden($("layerFgCashier"), true);

      toggleHidden($("vCatClosed"), !state.vCat || state.vOpen);
      toggleHidden($("vCatOpen"), !state.vCat || !state.vOpen);
      toggleHidden($("vWigClosed"), !state.vWig || state.vOpen);
      toggleHidden($("vWigOpen"), !state.vWig || !state.vOpen);

      const vBubbleEl = $("layerBubbleVaresa");
      toggleHidden($("layerBubblePaimon"), true);
      if (state.vBubble === "none") {
        toggleHidden(vBubbleEl, true);
      } else {
        vBubbleEl.src = BUBBLE_MAP.varesa[state.vBubble];
        toggleHidden(vBubbleEl, false);
      }
    } else {
      stageLabel.textContent = "Scene: Kasir \u2022 Paimon";
      stageHint.textContent = "Klik panggung untuk ganti ekspresi Paimon";
      quickActionBtn.textContent = state.pPose === "idle" ? "Ganti ke React" : "Ganti ke Idle";
      popBadge.textContent = state.pPose === "idle" ? "Pose: Idle" : "Pose: React";
      popBadge.classList.add("is-teal");

      toggleHidden($("layerBgDining"), true);
      toggleHidden($("layerBgCounter"), !state.pBg);
      toggleHidden($("layerFgDining"), true);
      toggleHidden($("layerFgCashier"), !state.pFg);

      const pGroup = $("paimonGroup");
      pGroup.classList.toggle("is-react", state.pPose === "react");

      const isIdle = state.pPose === "idle";
      toggleHidden($("pIdleBase"), !state.pBase || !isIdle);
      toggleHidden($("pIdleCap"), !state.pCap || !isIdle);
      toggleHidden($("pReactBase"), !state.pBase || isIdle);
      toggleHidden($("pReactCap"), !state.pCap || isIdle);

      const pBubbleEl = $("layerBubblePaimon");
      toggleHidden($("layerBubbleVaresa"), true);
      if (state.pBubble === "none") {
        toggleHidden(pBubbleEl, true);
      } else {
        pBubbleEl.src = BUBBLE_MAP.paimon[state.pBubble];
        toggleHidden(pBubbleEl, false);
      }
    }

    syncControlsFromState();
    renderPresets();
    renderTechniqueNote();
    renderActiveChips();
  }

  // Character tab events
  document.querySelectorAll(".char-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.activeChar = tab.dataset.char;
      state.activePreset = state.activeChar === "varesa" ? "v4" : "p4";
      SoundFX.switchChar(state.activeChar);
      renderStudio();
    });
  });

  // Stage click & quick toggle
  function performPrimaryAction() {
    if (state.activeChar === "varesa") {
      state.vOpen = !state.vOpen;
      state.activePreset = "";
      if (state.vOpen) {
        SoundFX.popOpen();
        showPopFx("Pop!");
      } else {
        SoundFX.popClose();
        showPopFx("Blup");
      }
    } else {
      state.pPose = state.pPose === "idle" ? "react" : "idle";
      state.activePreset = "";
      SoundFX.paimonPose(state.pPose);
      showPopFx(state.pPose === "idle" ? "Senyum!" : "Hmm...");
    }
    triggerPopPulse();
    renderStudio();
  }

  if (stageViewport) {
    stageViewport.addEventListener("click", performPrimaryAction);
    stageViewport.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        performPrimaryAction();
      }
    });
  }

  if (quickActionBtn) {
    quickActionBtn.addEventListener("click", performPrimaryAction);
  }

  if (resetStudioBtn) {
    resetStudioBtn.addEventListener("click", () => {
      if (state.activeChar === "varesa") {
        state.vCat = true;
        state.vOpen = false;
        state.vWig = true;
        state.vBg = true;
        state.vFg = true;
        state.vBubble = "burger";
        state.activePreset = "v4";
      } else {
        state.pPose = "idle";
        state.pBase = true;
        state.pCap = true;
        state.pBg = true;
        state.pFg = true;
        state.pBubble = "nobig";
        state.activePreset = "p4";
      }
      SoundFX.reset();
      showPopFx("Reset!");
      renderStudio();
      showToast("Layer di-reset ke susunan awal.");
    });
  }

  // Bind Varesa checkboxes & bubble pills
  [
    ["vToggleCat", "vCat"],
    ["vToggleOpen", "vOpen"],
    ["vToggleWig", "vWig"],
    ["vToggleBg", "vBg"],
    ["vToggleFg", "vFg"]
  ].forEach(([id, key]) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("change", () => {
      state[key] = el.checked;
      state.activePreset = "";
      if (key === "vOpen") {
        triggerPopPulse();
        if (el.checked) {
          SoundFX.popOpen();
          showPopFx("Pop!");
        } else {
          SoundFX.popClose();
          showPopFx("Blup");
        }
      } else {
        if (el.checked) SoundFX.toggleOn();
        else SoundFX.toggleOff();
      }
      renderStudio();
    });
  });

  document.querySelectorAll("[data-vbubble]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vBubble = btn.dataset.vbubble;
      state.activePreset = "";
      if (state.vBubble === "none") SoundFX.toggleOff();
      else SoundFX.bubble();
      renderStudio();
    });
  });

  // Bind Paimon controls
  [
    ["pToggleBase", "pBase"],
    ["pToggleCap", "pCap"],
    ["pToggleBg", "pBg"],
    ["pToggleFg", "pFg"]
  ].forEach(([id, key]) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("change", () => {
      state[key] = el.checked;
      state.activePreset = "";
      if (el.checked) SoundFX.toggleOn();
      else SoundFX.toggleOff();
      renderStudio();
    });
  });

  document.querySelectorAll("[data-ppose]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pPose = btn.dataset.ppose;
      state.activePreset = "";
      triggerPopPulse();
      SoundFX.paimonPose(state.pPose);
      showPopFx(state.pPose === "idle" ? "Senyum!" : "Hmm...");
      renderStudio();
    });
  });

  document.querySelectorAll("[data-pbubble]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pBubble = btn.dataset.pbubble;
      state.activePreset = "";
      if (state.pBubble === "none") SoundFX.toggleOff();
      else SoundFX.bubble();
      renderStudio();
    });
  });

  // GIMP thumbnail / storyboard toggle
  const gimpPreviewImg = $("gimpPreviewImg");
  const gimpZoomBtn = $("gimpZoomBtn");
  const gimpDownloadBtn = $("gimpDownloadBtn");
  const gimpMeta = $("gimpMeta");
  document.querySelectorAll("[data-gimpview]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.gimpview;
      document.querySelectorAll("[data-gimpview]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      if (mode === "board") {
        gimpPreviewImg.src = "uploads/preview_kucing_varesa.png";
        gimpPreviewImg.alt = "Storyboard 8-Beat Varesa Hamburger";
        gimpZoomBtn.dataset.src = "uploads/preview_kucing_varesa.png";
        gimpZoomBtn.dataset.title = "Storyboard 8-Beat (Preview Animasi)";
        if (gimpDownloadBtn) {
          gimpDownloadBtn.href = "uploads/preview_kucing_varesa.png";
          gimpDownloadBtn.textContent = "Unduh Storyboard";
        }
        gimpMeta.textContent = "8 Beat \u2022 Storyboard";
      } else {
        gimpPreviewImg.src = "uploads/thumbnail-varesa-gimp.png";
        gimpPreviewImg.alt = "Thumbnail GIMP Varesa Hamburger";
        gimpZoomBtn.dataset.src = "uploads/thumbnail-varesa-gimp.png";
        gimpZoomBtn.dataset.title = "Thumbnail GIMP (1280\u00d7720)";
        if (gimpDownloadBtn) {
          gimpDownloadBtn.href = "uploads/thumbnail-varesa-gimp.png";
          gimpDownloadBtn.textContent = "Unduh Thumbnail";
        }
        gimpMeta.textContent = "1280\u00d7720 \u2022 Thumbnail";
      }
    });
  });

  // Downloadable Asset Hub Manifest
  const DOWNLOAD_ASSETS = [
    // Media & Audio (7)
    { cat: "media", tag: "Kdenlive", pill: "pill-plum", title: "Video Final Preview", file: "kucing-varesa-hamburger.mp4", src: "uploads/kucing-varesa-hamburger.mp4", ext: "MP4", kind: "file" },
    { cat: "media", tag: "Pencil2D", pill: "pill-teal", title: "Animasi GIF Ringan", file: "animasi-varesa-pencil2d.gif", src: "uploads/animasi-varesa-pencil2d.gif", ext: "GIF", kind: "image" },
    { cat: "media", tag: "Audacity", pill: "pill-mustard", title: "Audio Reverb (MP3)", file: "audio-hamburger-reverb.mp3", src: "uploads/audio-hamburger-reverb.mp3", ext: "MP3", kind: "file" },
    { cat: "media", tag: "Audacity", pill: "pill-mustard", title: "Audio Reverb (WAV)", file: "audio-hamburger-reverb.wav", src: "uploads/audio-hamburger-reverb.wav", ext: "WAV", kind: "file" },
    { cat: "media", tag: "GIMP", pill: "pill-sage", title: "Thumbnail 1280x720", file: "thumbnail-varesa-gimp.png", src: "uploads/thumbnail-varesa-gimp.png", ext: "PNG", kind: "cover" },
    { cat: "media", tag: "Referensi", pill: "pill-teal", title: "Storyboard 8-Beat Sheet", file: "preview_kucing_varesa.png", src: "uploads/preview_kucing_varesa.png", ext: "PNG", kind: "cover" },
    { cat: "media", tag: "Panduan", pill: "pill-plum", title: "Panduan Manual Pencil2D", file: "CARA-PAKAI-PENCIL2D.txt", src: "uploads/CARA-PAKAI-PENCIL2D.txt", ext: "TXT", kind: "file" },
    // Karakter (12)
    { cat: "karakter", tag: "Siap Pakai", pill: "pill-rose", title: "Varesa Mulut Tutup (:3)", file: "04_kucing_varesa_closed.png", src: "uploads/assets/04_kucing_varesa_closed.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Siap Pakai", pill: "pill-rose", title: "Varesa Mulut Buka (:O)", file: "05_kucing_varesa_yawn.png", src: "uploads/assets/05_kucing_varesa_yawn.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Siap Pakai", pill: "pill-teal", title: "Paimon Idle + Topi", file: "06a_paimon_cashier_idle.png", src: "uploads/assets/06a_paimon_cashier_idle.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Siap Pakai", pill: "pill-teal", title: "Paimon React + Topi", file: "06b_paimon_cashier_react.png", src: "uploads/assets/06b_paimon_cashier_react.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Layer 560", pill: "pill-rose", title: "Base Pop Cat Tutup", file: "varesa_cat_closed_base.png", src: "uploads/assets/varesa_cat_closed_base.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Layer 560", pill: "pill-rose", title: "Base Pop Cat Buka", file: "varesa_cat_open_base.png", src: "uploads/assets/varesa_cat_open_base.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Layer 560", pill: "pill-rose", title: "Rambut & Telinga (Tutup)", file: "varesa_wig_only.png", src: "uploads/assets/varesa_wig_only.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Layer 560", pill: "pill-rose", title: "Rambut & Telinga (Buka)", file: "varesa_wig_open.png", src: "uploads/assets/varesa_wig_open.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Layer 560", pill: "pill-teal", title: "Stiker Paimon Idle Polos", file: "paimon_idle_base.png", src: "uploads/assets/paimon_idle_base.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Layer 560", pill: "pill-teal", title: "Topi & Headset (Idle)", file: "paimon_idle_cap.png", src: "uploads/assets/paimon_idle_cap.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Layer 560", pill: "pill-teal", title: "Stiker Paimon React Polos", file: "paimon_react_base.png", src: "uploads/assets/paimon_react_base.png", ext: "PNG", kind: "image" },
    { cat: "karakter", tag: "Layer 560", pill: "pill-teal", title: "Topi & Headset (React)", file: "paimon_react_cap.png", src: "uploads/assets/paimon_react_cap.png", ext: "PNG", kind: "image" },
    // Latar & Meja (5)
    { cat: "latar", tag: "Latar BG", pill: "pill-sage", title: "BG Restoran McD (Bokeh)", file: "bg_dining.jpg", src: "uploads/assets/bg_dining.jpg", ext: "JPG", kind: "cover" },
    { cat: "latar", tag: "Latar BG", pill: "pill-sage", title: "BG Menu Kasir (Bokeh)", file: "bg_counter.jpg", src: "uploads/assets/bg_counter.jpg", ext: "JPG", kind: "cover" },
    { cat: "latar", tag: "Depan", pill: "pill-plum", title: "Meja Depan Restoran", file: "fg_counter_dining.png", src: "uploads/assets/fg_counter_dining.png", ext: "PNG", kind: "image" },
    { cat: "latar", tag: "Depan", pill: "pill-plum", title: "Meja & PC Kasir POS", file: "fg_counter_cashier.png", src: "uploads/assets/fg_counter_cashier.png", ext: "PNG", kind: "image" },
    { cat: "latar", tag: "Prop", pill: "pill-plum", title: "Monitor POS Hitam (M)", file: "13b_prop_cashier_pos.png", src: "uploads/assets/13b_prop_cashier_pos.png", ext: "PNG", kind: "image" },
    // Bubble & Teks (10)
    { cat: "bubble", tag: "Bubble", pill: "pill-mustard", title: "Bubble Chat Kosong", file: "07_bubble_empty.png", src: "uploads/assets/07_bubble_empty.png", ext: "PNG", kind: "image" },
    { cat: "bubble", tag: "Bubble", pill: "pill-mustard", title: "Bubble Burger Normal", file: "08_bubble_hamburger.png", src: "uploads/assets/08_bubble_hamburger.png", ext: "PNG", kind: "image" },
    { cat: "bubble", tag: "Bubble", pill: "pill-mustard", title: "Bubble Burger Besar", file: "08b_bubble_varesa_big_burger.png", src: "uploads/assets/08b_bubble_varesa_big_burger.png", ext: "PNG", kind: "image" },
    { cat: "bubble", tag: "Bubble", pill: "pill-mustard", title: "Bubble Tolak Besar", file: "08c_bubble_paimon_no_big_burger.png", src: "uploads/assets/08c_bubble_paimon_no_big_burger.png", ext: "PNG", kind: "image" },
    { cat: "bubble", tag: "Bubble", pill: "pill-mustard", title: "Bubble Kaleng Soda", file: "09_bubble_soda.png", src: "uploads/assets/09_bubble_soda.png", ext: "PNG", kind: "image" },
    { cat: "bubble", tag: "Caption", pill: "pill-plum", title: "Teks \"I want\"", file: "14_caption_i_want.png", src: "uploads/assets/14_caption_i_want.png", ext: "PNG", kind: "image" },
    { cat: "bubble", tag: "Caption", pill: "pill-plum", title: "Teks \"a hamburger\"", file: "15_caption_a_hamburger.png", src: "uploads/assets/15_caption_a_hamburger.png", ext: "PNG", kind: "image" },
    { cat: "bubble", tag: "Caption", pill: "pill-plum", title: "Teks \"please sir\"", file: "16_caption_please_sir.png", src: "uploads/assets/16_caption_please_sir.png", ext: "PNG", kind: "image" },
    { cat: "bubble", tag: "Caption", pill: "pill-plum", title: "Teks \"hamburger\"", file: "17_caption_hamburger.png", src: "uploads/assets/17_caption_hamburger.png", ext: "PNG", kind: "image" },
    { cat: "bubble", tag: "Caption", pill: "pill-plum", title: "Teks \"and soda :>\"", file: "18_caption_and_soda.png", src: "uploads/assets/18_caption_and_soda.png", ext: "PNG", kind: "image" }
  ];

  const downloadGrid = $("downloadGrid");
  function renderDownloadAssets(cat) {
    if (!downloadGrid) return;
    const filtered = cat === "all" ? DOWNLOAD_ASSETS : DOWNLOAD_ASSETS.filter((item) => item.cat === cat);
    downloadGrid.innerHTML = "";
    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "card dl-card";

      const head = document.createElement("div");
      head.className = "dl-head";
      head.innerHTML = `<span class="pill ${item.pill}">${item.tag}</span><span class="mono-meta">${item.ext}</span>`;
      card.appendChild(head);

      if (item.kind === "file") {
        const box = document.createElement("div");
        box.className = "dl-thumb dl-thumb-file";
        box.innerHTML = `<span class="dl-ext">.${item.ext}</span>`;
        card.appendChild(box);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dl-thumb" + (item.kind === "cover" ? " dl-thumb-cover" : "");
        btn.setAttribute("aria-label", `Perbesar ${item.title}`);
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.title;
        img.loading = "lazy";
        btn.appendChild(img);
        btn.addEventListener("click", () => {
          openLightbox(item.src, `${item.title} (${item.file})`);
        });
        card.appendChild(btn);
      }

      const title = document.createElement("div");
      title.className = "dl-title";
      title.textContent = item.title;
      card.appendChild(title);

      const fileLabel = document.createElement("div");
      fileLabel.className = "dl-file";
      fileLabel.textContent = item.file;
      card.appendChild(fileLabel);

      const actions = document.createElement("div");
      actions.className = "dl-actions";
      const dlLink = document.createElement("a");
      dlLink.className = "btn btn-outline btn-sm";
      dlLink.href = item.src;
      dlLink.setAttribute("download", item.file);
      dlLink.textContent = `Unduh ${item.ext}`;
      actions.appendChild(dlLink);
      card.appendChild(actions);

      downloadGrid.appendChild(card);
    });
  }

  document.querySelectorAll("[data-asset-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-asset-cat]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderDownloadAssets(btn.dataset.assetCat);
    });
  });

  renderDownloadAssets("all");

  // Lightbox
  const lightbox = $("lightbox");
  const lightboxImg = $("lightboxImg");
  const lightboxTitle = $("lightboxTitle");
  const lightboxClose = $("lightboxClose");
  const lightboxBackdrop = $("lightboxBackdrop");

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = title || "Preview gambar";
    if (lightboxTitle) lightboxTitle.textContent = title || "Preview Gambar";
    lightbox.classList.remove("is-hidden");
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add("is-hidden");
    if (lightboxImg) lightboxImg.src = "";
  }

  document.querySelectorAll(".zoom-trigger").forEach((el) => {
    el.addEventListener("click", () => {
      openLightbox(el.dataset.src, el.dataset.title);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && !lightbox.classList.contains("is-hidden")) {
      closeLightbox();
    }
  });

  // Group Profile (localStorage)
  function loadGroupProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_GROUP };
      const parsed = JSON.parse(raw);
      if (parsed.pencil === "Saya (Bagian Pencil2D)") {
        parsed.pencil = DEFAULT_GROUP.pencil;
      }
      return { ...DEFAULT_GROUP, ...parsed };
    } catch (err) {
      return { ...DEFAULT_GROUP };
    }
  }

  function saveGroupProfile(profile) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (err) {
      // Ignore storage quota / privacy mode errors
    }
  }

  function renderGroupProfile(profile) {
    $("groupTitleHeading").textContent = profile.groupName || DEFAULT_GROUP.groupName;
    $("groupDescText").textContent = profile.groupNote || DEFAULT_GROUP.groupNote;
    $("memberPencil").textContent = profile.pencil || DEFAULT_GROUP.pencil;
    $("memberAudacity").textContent = profile.audacity || DEFAULT_GROUP.audacity;
    $("memberKdenlive").textContent = profile.kdenlive || DEFAULT_GROUP.kdenlive;
    $("memberGimp").textContent = profile.gimp || DEFAULT_GROUP.gimp;
  }

  const editGroupBtn = $("editGroupBtn");
  const shareGroupLinkBtn = $("shareGroupLinkBtn");
  const groupEditorForm = $("groupEditorForm");
  const cancelGroupBtn = $("cancelGroupBtn");
  const resetGroupBtn = $("resetGroupBtn");

  const urlGroupOverrides = readProfileFromUrl();
  let groupProfile = { ...loadGroupProfile(), ...urlGroupOverrides };
  if (Object.keys(urlGroupOverrides).length > 0) {
    saveGroupProfile(groupProfile);
  }
  renderGroupProfile(groupProfile);

  if (shareGroupLinkBtn) {
    shareGroupLinkBtn.addEventListener("click", async () => {
      const url = buildShareUrl(groupProfile, "#kelompok");
      const carriesGroup = hasCustomGroupProfile(groupProfile);
      try {
        await copyTextToClipboard(url);
        showToast(carriesGroup ? "Link kelompok disalin! Nama ikut terbawa." : "Link disalin! Isi nama dulu agar ikut terbawa.");
      } catch (err) {
        showToast("Gagal menyalin otomatis. Salin dari address bar.");
      }
    });
  }

  if (editGroupBtn && groupEditorForm) {
    editGroupBtn.addEventListener("click", () => {
      const opening = groupEditorForm.classList.contains("is-hidden");
      if (opening) {
        $("inputGroupName").value = groupProfile.groupName;
        $("inputGroupNote").value = groupProfile.groupNote;
        $("inputMemberPencil").value = groupProfile.pencil;
        $("inputMemberAudacity").value = groupProfile.audacity;
        $("inputMemberKdenlive").value = groupProfile.kdenlive;
        $("inputMemberGimp").value = groupProfile.gimp;
      }
      groupEditorForm.classList.toggle("is-hidden");
    });
  }

  if (cancelGroupBtn && groupEditorForm) {
    cancelGroupBtn.addEventListener("click", () => {
      groupEditorForm.classList.add("is-hidden");
    });
  }

  if (resetGroupBtn && groupEditorForm) {
    resetGroupBtn.addEventListener("click", () => {
      groupProfile = { ...DEFAULT_GROUP };
      saveGroupProfile(groupProfile);
      syncBrowserUrl(groupProfile);
      renderGroupProfile(groupProfile);
      groupEditorForm.classList.add("is-hidden");
      showToast("Profil kelompok dikembalikan ke default.");
    });
  }

  if (groupEditorForm) {
    groupEditorForm.addEventListener("submit", (e) => {
      e.preventDefault();
      groupProfile = {
        groupName: $("inputGroupName").value.trim() || DEFAULT_GROUP.groupName,
        groupNote: $("inputGroupNote").value.trim() || DEFAULT_GROUP.groupNote,
        pencil: $("inputMemberPencil").value.trim() || DEFAULT_GROUP.pencil,
        audacity: $("inputMemberAudacity").value.trim() || DEFAULT_GROUP.audacity,
        kdenlive: $("inputMemberKdenlive").value.trim() || DEFAULT_GROUP.kdenlive,
        gimp: $("inputMemberGimp").value.trim() || DEFAULT_GROUP.gimp
      };
      saveGroupProfile(groupProfile);
      syncBrowserUrl(groupProfile);
      renderGroupProfile(groupProfile);
      groupEditorForm.classList.add("is-hidden");
      showToast("Nama kelompok tersimpan! Klik Salin Link untuk bagikan ke teman.");
    });
  }

  // Initial render
  renderStudio();
  updateClockAndBeat();
})();
