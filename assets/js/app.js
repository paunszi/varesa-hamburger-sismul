(function () {
    'use strict';

    const heroVideo = document.getElementById('heroVideo');
    const btnHeroPlay = document.getElementById('btnHeroPlay');
    const beatPills = Array.from(document.querySelectorAll('.beat-pill'));
    const beatTimes = [0.00, 1.11, 2.22, 3.33, 4.44, 5.55, 6.64, 7.75];

    // Toast helper
    const toastContainer = document.getElementById('toastContainer');
    function showToast(message, tone) {
        const el = document.createElement('div');
        el.className = 'toast ' + (tone || 'gold');
        el.textContent = message;
        toastContainer.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity 0.25s ease';
            setTimeout(() => el.remove(), 260);
        }, 3200);
    }

    // Hero video play/pause button sync
    function syncPlayBtn() {
        if (!btnHeroPlay || !heroVideo) return;
        btnHeroPlay.textContent = heroVideo.paused ? '▶ Putar Video' : '⏸ Jeda Video';
    }

    if (btnHeroPlay && heroVideo) {
        btnHeroPlay.addEventListener('click', () => {
            if (heroVideo.paused) {
                heroVideo.play().catch(() => {});
            } else {
                heroVideo.pause();
            }
        });
        heroVideo.addEventListener('play', () => {
            syncPlayBtn();
            if (audacityAudio && !audacityAudio.paused) audacityAudio.pause();
        });
        heroVideo.addEventListener('pause', syncPlayBtn);
        heroVideo.addEventListener('ended', syncPlayBtn);
    }

    // Real-time 8-beat pill highlight & click-to-seek
    function updateActiveBeat(currentTime) {
        let activeIdx = 0;
        for (let i = 0; i < beatTimes.length; i++) {
            if (currentTime >= beatTimes[i] - 0.04) activeIdx = i;
        }
        beatPills.forEach((pill, idx) => {
            pill.classList.toggle('active', idx === activeIdx);
        });
    }

    if (heroVideo) {
        heroVideo.addEventListener('timeupdate', () => updateActiveBeat(heroVideo.currentTime));
        heroVideo.addEventListener('seeked', () => updateActiveBeat(heroVideo.currentTime));
    }

    beatPills.forEach((pill) => {
        pill.addEventListener('click', () => {
            const target = parseFloat(pill.dataset.time || '0');
            if (heroVideo) {
                heroVideo.currentTime = target;
                heroVideo.play().catch(() => {});
                updateActiveBeat(target);
            }
        });
    });

    const btnJumpVideo = document.getElementById('btnJumpVideo');
    if (btnJumpVideo && heroVideo) {
        btnJumpVideo.addEventListener('click', () => {
            setTimeout(() => heroVideo.play().catch(() => {}), 350);
        });
    }

    // 4-App Filter Pills
    const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
    const karyaCards = Array.from(document.querySelectorAll('.karya-card'));
    filterPills.forEach((pill) => {
        pill.addEventListener('click', () => {
            const f = pill.dataset.filter;
            filterPills.forEach((p) => p.classList.toggle('active', p === pill));
            karyaCards.forEach((card) => {
                const match = (f === 'all') || (card.dataset.app === f);
                card.classList.toggle('hidden', !match);
            });
        });
    });

    // Audacity audio player & CSS equalizer sync
    const audacityAudio = document.getElementById('audacityAudio');
    const btnAudacityToggle = document.getElementById('btnAudacityToggle');
    const audacityIcon = document.getElementById('audacityIcon');
    const audacityLabel = document.getElementById('audacityLabel');
    const eqBars = document.getElementById('eqBars');

    function syncAudacityUI() {
        const playing = audacityAudio && !audacityAudio.paused;
        if (eqBars) eqBars.classList.toggle('playing', playing);
        if (audacityIcon) audacityIcon.textContent = playing ? '⏸' : '▶';
        if (audacityLabel) audacityLabel.textContent = playing ? 'Jeda Audio Reverb' : 'Putar Audio Reverb';
    }

    if (btnAudacityToggle && audacityAudio) {
        btnAudacityToggle.addEventListener('click', () => {
            if (audacityAudio.paused) {
                if (heroVideo && !heroVideo.paused) heroVideo.pause();
                audacityAudio.play().catch(() => {});
            } else {
                audacityAudio.pause();
            }
        });
        audacityAudio.addEventListener('play', syncAudacityUI);
        audacityAudio.addEventListener('pause', syncAudacityUI);
        audacityAudio.addEventListener('ended', syncAudacityUI);
    }

    // Lightbox modal
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxDownload = document.getElementById('lightboxDownload');
    const btnCloseLightbox = document.getElementById('btnCloseLightbox');
    const btnCloseLightboxFooter = document.getElementById('btnCloseLightboxFooter');

    function openLightbox(src, title, caption) {
        lightboxImg.src = src;
        lightboxImg.alt = title || 'Preview Aset';
        lightboxTitle.textContent = title || 'Preview Aset';
        lightboxCaption.textContent = caption || '';
        lightboxDownload.href = src;
        lightboxDownload.setAttribute('download', src.split('/').pop() || 'asset.png');
        lightboxModal.classList.remove('hidden');
    }

    function closeLightbox() {
        lightboxModal.classList.add('hidden');
        lightboxImg.src = '';
    }

    document.querySelectorAll('.zoomable').forEach((el) => {
        el.addEventListener('click', () => {
            openLightbox(el.dataset.src, el.dataset.title, el.dataset.caption);
        });
    });

    if (btnCloseLightbox) btnCloseLightbox.addEventListener('click', closeLightbox);
    if (btnCloseLightboxFooter) btnCloseLightboxFooter.addEventListener('click', closeLightbox);
    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) closeLightbox();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxModal && !lightboxModal.classList.contains('hidden')) {
            closeLightbox();
        }
    });

    // Menu Kasir Paimon interactive buttons
    document.querySelectorAll('.btn-menu').forEach((btn) => {
        btn.addEventListener('click', () => {
            showToast(btn.dataset.quote || 'Pesanan diterima!', btn.dataset.tone || 'gold');
        });
    });

    // Share link button
    const btnShareLink = document.getElementById('btnShareLink');
    if (btnShareLink) {
        btnShareLink.addEventListener('click', () => {
            const url = window.location.href;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(url)
                    .then(() => showToast('Link halaman berhasil disalin! Siap kirim ke teman-teman 📋', 'ok'))
                    .catch(() => fallbackCopy(url));
            } else {
                fallbackCopy(url);
            }
        });
    }

    function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            showToast('Link halaman berhasil disalin! Siap kirim ke teman-teman 📋', 'ok');
        } catch {
            showToast('Salin link dari address bar browser Anda untuk dibagikan.', 'info');
        }
        ta.remove();
    }
})();
