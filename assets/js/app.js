(() => {
  "use strict";

  const STORAGE_KEY = "sismul_varesa_group_profile_v1";

  const DEFAULT_GROUP = {
    groupName: "Kelompok Praktikum SISMUL",
    groupNote: "Pembagian 4 tugas praktikum Sistem Multimedia dalam satu proyek video pendek. Nama anggota bisa diedit langsung & tersimpan di browser ini.",
    pencil: "Saya (Bagian Pencil2D)",
    audacity: "Anggota Audacity (belum diisi)",
    kdenlive: "Anggota Kdenlive (belum diisi)",
    gimp: "Anggota GIMP (belum diisi)"
  };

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

  // Copy link button
  const copyLinkBtn = $("copyLinkBtn");
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", async () => {
      const url = window.location.href;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
        } else {
          const temp = document.createElement("textarea");
          temp.value = url;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        showToast("Link halaman disalin!");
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

  // Avatar / Layer Studio
  const stageViewport = $("stageViewport");
  const popBadge = $("popBadge");
  const stageLabel = $("stageLabel");
  const stageHint = $("stageHint");
  const quickActionBtn = $("quickActionBtn");
  const resetStudioBtn = $("resetStudioBtn");
  const presetRow = $("presetRow");
  const activeLayerChips = $("activeLayerChips");
  const varesaControls = $("varesaControls");
  const paimonControls = $("paimonControls");

  let popPulseTimer = null;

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
    list.forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn" + (state.activePreset === preset.id ? " is-active" : "");
      btn.textContent = preset.label;
      btn.addEventListener("click", () => {
        preset.apply(state);
        state.activePreset = preset.id;
        triggerPopPulse();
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
      renderStudio();
    });
  });

  // Stage click & quick toggle
  function performPrimaryAction() {
    if (state.activeChar === "varesa") {
      state.vOpen = !state.vOpen;
      state.activePreset = "";
    } else {
      state.pPose = state.pPose === "idle" ? "react" : "idle";
      state.activePreset = "";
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
      if (key === "vOpen") triggerPopPulse();
      renderStudio();
    });
  });

  document.querySelectorAll("[data-vbubble]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vBubble = btn.dataset.vbubble;
      state.activePreset = "";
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
      renderStudio();
    });
  });

  document.querySelectorAll("[data-ppose]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pPose = btn.dataset.ppose;
      state.activePreset = "";
      triggerPopPulse();
      renderStudio();
    });
  });

  document.querySelectorAll("[data-pbubble]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pBubble = btn.dataset.pbubble;
      state.activePreset = "";
      renderStudio();
    });
  });

  // GIMP thumbnail / storyboard toggle
  const gimpPreviewImg = $("gimpPreviewImg");
  const gimpZoomBtn = $("gimpZoomBtn");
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
        gimpMeta.textContent = "8 Beat \u2022 Storyboard";
      } else {
        gimpPreviewImg.src = "uploads/thumbnail-varesa-gimp.png";
        gimpPreviewImg.alt = "Thumbnail GIMP Varesa Hamburger";
        gimpZoomBtn.dataset.src = "uploads/thumbnail-varesa-gimp.png";
        gimpZoomBtn.dataset.title = "Thumbnail GIMP (1280\u00d7720)";
        gimpMeta.textContent = "1280\u00d7720 \u2022 Thumbnail";
      }
    });
  });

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
  const groupEditorForm = $("groupEditorForm");
  const cancelGroupBtn = $("cancelGroupBtn");
  const resetGroupBtn = $("resetGroupBtn");

  let groupProfile = loadGroupProfile();
  renderGroupProfile(groupProfile);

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
      renderGroupProfile(groupProfile);
      groupEditorForm.classList.add("is-hidden");
      showToast("Nama kelompok tersimpan di browser!");
    });
  }

  // Initial render
  renderStudio();
  updateClockAndBeat();
})();
