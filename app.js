(() => {
  'use strict';

  const DEFAULT_GAS_URL =
    'https://script.google.com/macros/s/AKfycbxhzybH-dFBAnIGxDjN_jpTUmOk7WWGGnibDJM8ShHMNe7OaI6cuXUtxrhmtyrvi07sow/exec';

  const STORAGE_KEYS = {
    url: 'fpmsb_hasil2027_gas_url',
    mode: 'fpmsb_hasil2027_mode',
    noticeDismissed: 'fpmsb_hasil2027_notice_dismissed'
  };

  const elements = {
    statusDot: document.getElementById('status-dot'),
    statusText: document.getElementById('status-text'),
    btnInstall: document.getElementById('btn-install'),
    btnRefresh: document.getElementById('btn-refresh'),
    btnOpenExternal: document.getElementById('btn-open-external'),
    btnSettings: document.getElementById('btn-settings'),
    embedNotice: document.getElementById('embed-notice'),
    noticeOpenLink: document.getElementById('notice-open-link'),
    btnShowCode: document.getElementById('btn-show-code'),
    btnDismissNotice: document.getElementById('btn-dismiss-notice'),
    frame: document.getElementById('dashboard-frame'),
    loadingOverlay: document.getElementById('loading-overlay'),
    loadingFallbackActions: document.getElementById('loading-fallback-actions'),
    loadingOpenLink: document.getElementById('loading-open-link'),
    btnLoadingSettings: document.getElementById('btn-loading-settings'),
    directPanel: document.getElementById('direct-panel'),
    directOpenLink: document.getElementById('direct-open-link'),
    btnSwitchEmbed: document.getElementById('btn-switch-embed'),
    offlinePanel: document.getElementById('offline-panel'),
    btnRetryOnline: document.getElementById('btn-retry-online'),
    settingsBackdrop: document.getElementById('settings-backdrop'),
    btnCloseSettings: document.getElementById('btn-close-settings'),
    modeEmbedBtn: document.getElementById('mode-embed-btn'),
    modeDirectBtn: document.getElementById('mode-direct-btn'),
    appsScriptCodeSection: document.getElementById('apps-script-code-section'),
    gasSnippet: document.getElementById('gas-snippet'),
    btnCopyCode: document.getElementById('btn-copy-code'),
    gasUrlInput: document.getElementById('gas-url-input'),
    btnSaveUrl: document.getElementById('btn-save-url'),
    btnResetUrl: document.getElementById('btn-reset-url'),
    kvNetwork: document.getElementById('kv-network'),
    kvInstallState: document.getElementById('kv-install-state'),
    kvSwState: document.getElementById('kv-sw-state'),
    btnClearCache: document.getElementById('btn-clear-cache'),
    installBackdrop: document.getElementById('install-backdrop'),
    btnCloseInstall: document.getElementById('btn-close-install'),
    btnInstallNowModal: document.getElementById('btn-install-now-modal'),
    btnInstallDone: document.getElementById('btn-install-done'),
    toast: document.getElementById('toast')
  };

  let deferredInstallPrompt = null;
  let loadFallbackTimer = null;
  let toastTimer = null;

  function safeStorageGet(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  function isValidHttpsUrl(value) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function getGasUrl() {
    const saved = safeStorageGet(STORAGE_KEYS.url, DEFAULT_GAS_URL);
    return isValidHttpsUrl(saved) ? saved : DEFAULT_GAS_URL;
  }

  function getMode() {
    const saved = safeStorageGet(STORAGE_KEYS.mode, 'embed');
    return saved === 'direct' ? 'direct' : 'embed';
  }

  function isStandaloneMode() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add('is-visible');
    toastTimer = setTimeout(() => {
      elements.toast.classList.remove('is-visible');
    }, 2600);
  }

  function syncExternalLinks(url) {
    elements.btnOpenExternal.href = url;
    elements.noticeOpenLink.href = url;
    elements.loadingOpenLink.href = url;
    elements.directOpenLink.href = url;
    elements.gasUrlInput.value = url;
  }

  function updateNetworkUI() {
    const online = navigator.onLine;
    elements.statusDot.classList.toggle('is-offline', !online);
    elements.statusText.textContent = online
      ? 'FPMSB Wilayah Terengganu'
      : 'Luar talian · Tiada internet';
    elements.kvNetwork.textContent = online ? 'Dalam talian' : 'Luar talian';

    if (!online) {
      elements.offlinePanel.hidden = false;
      elements.directPanel.hidden = true;
      elements.loadingOverlay.classList.add('is-hidden');
    } else {
      elements.offlinePanel.hidden = true;
      renderMode(false);
    }
  }

  function updateInstallUI() {
    const standalone = isStandaloneMode();
    elements.kvInstallState.textContent = standalone
      ? 'Dipasang (Standalone)'
      : deferredInstallPrompt
        ? 'Sedia dipasang'
        : 'Mod Browser';

    elements.btnInstall.hidden = standalone;
    elements.btnInstallNowModal.hidden = !deferredInstallPrompt || standalone;
  }

  function updateNoticeVisibility() {
    const dismissed = safeStorageGet(STORAGE_KEYS.noticeDismissed, '0') === '1';
    const isDirect = getMode() === 'direct';
    elements.embedNotice.hidden = dismissed || isDirect || !navigator.onLine;
  }

  function loadDashboardFrame(forceReload = false) {
    const url = getGasUrl();
    syncExternalLinks(url);

    if (!navigator.onLine) {
      updateNetworkUI();
      return;
    }

    clearTimeout(loadFallbackTimer);
    elements.loadingOverlay.classList.remove('is-hidden');
    elements.loadingFallbackActions.classList.remove('is-visible');
    elements.frame.classList.remove('is-ready');

    if (forceReload) {
      elements.btnRefresh.classList.add('is-spinning');
      elements.frame.src = 'about:blank';
      requestAnimationFrame(() => {
        elements.frame.src = url;
      });
    } else if (elements.frame.getAttribute('src') !== url) {
      elements.frame.src = url;
    }

    loadFallbackTimer = setTimeout(() => {
      elements.loadingFallbackActions.classList.add('is-visible');
      elements.btnRefresh.classList.remove('is-spinning');
    }, 5500);
  }

  function renderMode(triggerLoad = true) {
    const mode = getMode();
    elements.modeEmbedBtn.classList.toggle('is-active', mode === 'embed');
    elements.modeDirectBtn.classList.toggle('is-active', mode === 'direct');
    syncExternalLinks(getGasUrl());
    updateNoticeVisibility();

    if (!navigator.onLine) {
      elements.offlinePanel.hidden = false;
      elements.directPanel.hidden = true;
      elements.loadingOverlay.classList.add('is-hidden');
      return;
    }

    elements.offlinePanel.hidden = true;

    if (mode === 'direct') {
      elements.directPanel.hidden = false;
      elements.loadingOverlay.classList.add('is-hidden');
      elements.frame.classList.remove('is-ready');
      elements.frame.removeAttribute('src');
    } else {
      elements.directPanel.hidden = true;
      if (triggerLoad || !elements.frame.getAttribute('src')) {
        loadDashboardFrame(false);
      }
    }
  }

  function openModal(backdrop) {
    backdrop.hidden = false;
  }

  function closeModal(backdrop) {
    backdrop.hidden = true;
  }

  async function triggerInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        showToast('Aplikasi sedang dipasang…');
      }
      deferredInstallPrompt = null;
      closeModal(elements.installBackdrop);
      updateInstallUI();
    } else {
      openModal(elements.installBackdrop);
    }
  }

  async function copyAppsScriptCode() {
    const code = elements.gasSnippet.textContent;
    try {
      await navigator.clipboard.writeText(code);
      showToast('Kod Apps Script disalin!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('Kod Apps Script disalin!');
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
      elements.kvSwState.textContent = 'Tidak disokong';
      return;
    }

    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .then((registration) => {
          elements.kvSwState.textContent = registration.active ? 'Aktif' : 'Memasang…';

          navigator.serviceWorker.ready.then(() => {
            elements.kvSwState.textContent = 'Aktif';
          });

          const trackWorker = (worker) => {
            if (!worker) return;
            worker.addEventListener('statechange', () => {
              if (worker.state === 'activated') {
                elements.kvSwState.textContent = 'Aktif';
              } else if (worker.state === 'installed' && navigator.serviceWorker.controller) {
                showToast('Versi baharu aplikasi tersedia — muat semula.');
              }
            });
          };

          trackWorker(registration.installing || registration.waiting);
          registration.addEventListener('updatefound', () => {
            trackWorker(registration.installing);
          });
        })
        .catch(() => {
          elements.kvSwState.textContent = 'Tidak aktif (perlu HTTPS)';
        });
    });
  }

  // Event bindings
  elements.frame.addEventListener('load', () => {
    clearTimeout(loadFallbackTimer);
    elements.btnRefresh.classList.remove('is-spinning');
    if (elements.frame.getAttribute('src') && elements.frame.getAttribute('src') !== 'about:blank') {
      elements.frame.classList.add('is-ready');
      elements.loadingOverlay.classList.add('is-hidden');
    }
  });

  elements.btnRefresh.addEventListener('click', () => {
    if (!navigator.onLine) {
      showToast('Tiada sambungan internet');
      return;
    }
    if (getMode() === 'direct') {
      showToast('Mod Buka Terus aktif');
      return;
    }
    loadDashboardFrame(true);
    showToast('Memuat semula dashboard…');
  });

  elements.btnInstall.addEventListener('click', triggerInstall);
  elements.btnInstallNowModal.addEventListener('click', triggerInstall);
  elements.btnCloseInstall.addEventListener('click', () => closeModal(elements.installBackdrop));
  elements.btnInstallDone.addEventListener('click', () => closeModal(elements.installBackdrop));

  elements.btnSettings.addEventListener('click', () => openModal(elements.settingsBackdrop));
  elements.btnCloseSettings.addEventListener('click', () => closeModal(elements.settingsBackdrop));

  elements.btnShowCode.addEventListener('click', () => {
    openModal(elements.settingsBackdrop);
    elements.appsScriptCodeSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  elements.btnLoadingSettings.addEventListener('click', () => {
    openModal(elements.settingsBackdrop);
    elements.appsScriptCodeSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  elements.btnDismissNotice.addEventListener('click', () => {
    safeStorageSet(STORAGE_KEYS.noticeDismissed, '1');
    updateNoticeVisibility();
  });

  elements.modeEmbedBtn.addEventListener('click', () => {
    safeStorageSet(STORAGE_KEYS.mode, 'embed');
    renderMode(true);
    showToast('Mod Embed diaktifkan');
  });

  elements.modeDirectBtn.addEventListener('click', () => {
    safeStorageSet(STORAGE_KEYS.mode, 'direct');
    renderMode(false);
    showToast('Mod Buka Terus diaktifkan');
  });

  elements.btnSwitchEmbed.addEventListener('click', () => {
    safeStorageSet(STORAGE_KEYS.mode, 'embed');
    renderMode(true);
    showToast('Ditukar ke Mod Embed');
  });

  elements.btnCopyCode.addEventListener('click', copyAppsScriptCode);

  elements.btnSaveUrl.addEventListener('click', () => {
    const raw = elements.gasUrlInput.value.trim();
    if (!isValidHttpsUrl(raw)) {
      showToast('Sila masukkan URL HTTPS yang sah');
      return;
    }
    safeStorageSet(STORAGE_KEYS.url, raw);
    syncExternalLinks(raw);
    if (getMode() === 'embed') {
      loadDashboardFrame(true);
    }
    showToast('URL berjaya disimpan');
  });

  elements.btnResetUrl.addEventListener('click', () => {
    safeStorageSet(STORAGE_KEYS.url, DEFAULT_GAS_URL);
    syncExternalLinks(DEFAULT_GAS_URL);
    if (getMode() === 'embed') {
      loadDashboardFrame(true);
    }
    showToast('URL ditetapkan semula ke asal');
  });

  elements.btnClearCache.addEventListener('click', async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      showToast('Cache PWA dikosongkan');
    } catch {
      showToast('Gagal mengosongkan cache');
    }
  });

  elements.btnRetryOnline.addEventListener('click', () => {
    if (navigator.onLine) {
      updateNetworkUI();
      showToast('Sambungan dipulihkan');
    } else {
      showToast('Masih tiada sambungan internet');
    }
  });

  // Close modals on backdrop click or Escape
  [elements.settingsBackdrop, elements.installBackdrop].forEach((backdrop) => {
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        closeModal(backdrop);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal(elements.settingsBackdrop);
      closeModal(elements.installBackdrop);
    }
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallUI();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateInstallUI();
    showToast('Anggaran Hasil 2027 berjaya dipasang!');
  });

  window.addEventListener('online', updateNetworkUI);
  window.addEventListener('offline', updateNetworkUI);

  // Initialize app
  syncExternalLinks(getGasUrl());
  updateInstallUI();
  updateNetworkUI();
  registerServiceWorker();

  // Support shortcut URL /?panel=settings
  const params = new URLSearchParams(window.location.search);
  if (params.get('panel') === 'settings') {
    openModal(elements.settingsBackdrop);
  }
})();
