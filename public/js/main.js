/**
 * MUSENIX Musical — Client Interactive Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. STUDIO CONSOLE MODE SWITCHER (AUDIO / SMART TV)
  const consoleModeBtns = document.querySelectorAll('.console-mode-btn');
  const panelAudio = document.getElementById('consolePanelAudio');
  const panelTv = document.getElementById('consolePanelTv');
  const consoleStatusLabel = document.getElementById('consoleStatusLabel');

  consoleModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-console');
      consoleModeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      if (mode === 'tv') {
        if (panelAudio) panelAudio.classList.remove('active');
        if (panelTv) panelTv.classList.add('active');
        if (consoleStatusLabel) consoleStatusLabel.textContent = 'Watch TV · 3-Kolom HD';
      } else {
        if (panelTv) panelTv.classList.remove('active');
        if (panelAudio) panelAudio.classList.add('active');
        if (consoleStatusLabel) {
          consoleStatusLabel.textContent = audio && !audio.paused
            ? 'Audio Deck · Memutar'
            : 'Audio Deck · Siap';
        }
      }
    });
  });

  // 2. DOWNLOAD PLATFORM TABS SWITCHER
  const tabButtons = document.querySelectorAll('.cat-tab-btn');
  const tabContents = document.querySelectorAll('.cat-tab-content');

  function switchTab(targetId) {
    tabButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === targetId);
    });
    tabContents.forEach((content) => {
      content.classList.toggle('active', content.id === targetId);
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  if (window.location.hash === '#download-ios') {
    switchTab('tab-ios');
    const el = document.getElementById('download');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  } else if (window.location.hash === '#download-android') {
    switchTab('tab-android');
    const el = document.getElementById('download');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  // 3. REAL WEB AUDIO PLAYER CONTROLLER
  const tracks = [
    {
      title: 'Penjaga Hati',
      artist: 'Nadhif Basalamah',
      src: '/audio/nadhif-penjaga-hati.m4a',
    },
    {
      title: 'Hati-Hati di Jalan',
      artist: 'Tulus',
      src: '/audio/tulus-hati-hati-di-jalan.mp3',
    }
  ];

  let currentTrackIdx = 0;
  const audio = new Audio();
  audio.preload = 'metadata';
  audio.src = tracks[currentTrackIdx].src;

  const playBtn = document.getElementById('webPlayBtn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const playBtnText = document.getElementById('playBtnText');
  const waveEl = document.getElementById('equalizerWave');
  const seekbar = document.getElementById('webSeekbar');
  const curTimeEl = document.getElementById('webCurTime');
  const durTimeEl = document.getElementById('webDurTime');
  const trackTitleEl = document.getElementById('webTrackTitle');
  const trackArtistEl = document.getElementById('webTrackArtist');
  const pillSongs = document.querySelectorAll('.pill-song');

  function formatTime(sec) {
    if (isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updatePlayState(isPlaying) {
    if (isPlaying) {
      if (playIcon) playIcon.style.display = 'none';
      if (pauseIcon) pauseIcon.style.display = 'block';
      if (playBtnText) playBtnText.textContent = 'Jeda';
      if (waveEl) waveEl.classList.add('playing');
      if (consoleStatusLabel && panelAudio && panelAudio.classList.contains('active')) {
        consoleStatusLabel.textContent = 'Audio Deck · Memutar';
      }
    } else {
      if (playIcon) playIcon.style.display = 'block';
      if (pauseIcon) pauseIcon.style.display = 'none';
      if (playBtnText) playBtnText.textContent = 'Putar Sampel';
      if (waveEl) waveEl.classList.remove('playing');
      if (consoleStatusLabel && panelAudio && panelAudio.classList.contains('active')) {
        consoleStatusLabel.textContent = 'Audio Deck · Siap';
      }
    }
  }

  function loadTrack(idx, autoPlay = true) {
    currentTrackIdx = idx;
    const t = tracks[idx];
    audio.src = t.src;
    if (trackTitleEl) trackTitleEl.textContent = t.title;
    if (trackArtistEl) trackArtistEl.textContent = t.artist;

    pillSongs.forEach((p, i) => {
      p.classList.toggle('active', i === idx);
    });

    if (autoPlay) {
      audio.play().then(() => updatePlayState(true)).catch(() => updatePlayState(false));
    }
  }

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().then(() => updatePlayState(true)).catch(() => updatePlayState(false));
      } else {
        audio.pause();
        updatePlayState(false);
      }
    });
  }

  audio.addEventListener('timeupdate', () => {
    if (!isNaN(audio.duration) && audio.duration > 0) {
      if (seekbar) seekbar.value = (audio.currentTime / audio.duration) * 100;
      if (curTimeEl) curTimeEl.textContent = formatTime(audio.currentTime);
      if (durTimeEl) durTimeEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener('loadedmetadata', () => {
    if (durTimeEl) durTimeEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('ended', () => {
    loadTrack((currentTrackIdx + 1) % tracks.length, true);
  });

  if (seekbar) {
    seekbar.addEventListener('input', () => {
      if (!isNaN(audio.duration) && audio.duration > 0) {
        audio.currentTime = (seekbar.value / 100) * audio.duration;
      }
    });
  }

  pillSongs.forEach((pill, idx) => {
    pill.addEventListener('click', () => loadTrack(idx, true));
  });

  const prevBtn = document.getElementById('webPrevBtn');
  const nextBtn = document.getElementById('webNextBtn');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      loadTrack((currentTrackIdx - 1 + tracks.length) % tracks.length, true);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      loadTrack((currentTrackIdx + 1) % tracks.length, true);
    });
  }

  // 4. FAQ ACCORDION
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    if (!question) return;
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');
      faqItems.forEach((i) => {
        i.classList.remove('active');
        const q = i.querySelector('.faq-question');
        if (q) q.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('active');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 5. MOBILE DRAWER
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const mobileNavBackdrop = document.getElementById('mobileNavBackdrop');
  const mobileNavClose = document.getElementById('mobileNavClose');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function openMobileNav() {
    if (mobileNav) mobileNav.classList.add('open');
    if (mobileNavBackdrop) mobileNavBackdrop.classList.add('open');
    if (menuToggle) menuToggle.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    if (mobileNav) mobileNav.classList.remove('open');
    if (mobileNavBackdrop) mobileNavBackdrop.classList.remove('open');
    if (menuToggle) menuToggle.classList.remove('active');
    document.body.style.overflow = '';
  }

  window.closeMobileNav = closeMobileNav;
  window.openMobileNav = openMobileNav;

  if (menuToggle) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (mobileNav && mobileNav.classList.contains('open')) closeMobileNav();
      else openMobileNav();
    });
  }
  if (mobileNavClose) mobileNavClose.addEventListener('click', closeMobileNav);
  if (mobileNavBackdrop) mobileNavBackdrop.addEventListener('click', closeMobileNav);
  mobileNavLinks.forEach((link) => link.addEventListener('click', closeMobileNav));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav && mobileNav.classList.contains('open')) {
      closeMobileNav();
    }
  });

  // 6. SYNC LIVE PLATFORM SIZES FROM /api/info
  fetch('/api/info?t=' + Date.now(), { cache: 'no-store' })
    .then((res) => res.json())
    .then((data) => {
      if (data.platform && data.platform.android && data.platform.android.fileSize) {
        document.querySelectorAll('[data-apk-size]').forEach((el) => {
          el.textContent = data.platform.android.fileSize;
        });
      }
      const ipaSizeEl = document.getElementById('ipaFileSize');
      if (ipaSizeEl && data.platform && data.platform.ios && data.platform.ios.fileSize) {
        ipaSizeEl.textContent = data.platform.ios.fileSize;
      }
      const winSizeEl = document.getElementById('winFileSize');
      if (winSizeEl && data.platform && data.platform.windows && data.platform.windows.fileSize) {
        winSizeEl.textContent = data.platform.windows.fileSize;
      }
    })
    .catch(() => {});
});
