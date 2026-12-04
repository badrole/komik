// Mihon Web enhancements: SPA global search button + PWA install button
// Injected into the Suwayomi WebUI shell by nginx sub_filter
(function () {
  if (document.documentElement.dataset.mihonRedesigned === '1') return;
  var ACCENT = '#3181C0';
  var STYLE_ID = 'mihon-enhance-style';
  var SEARCH_PATH = '/sources/all/search';
  var READER_ROUTE_RE = /\/manga\/\d+\/chapter\//;

  if (!document.getElementById(STYLE_ID)) {
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent =
      '.mihon-fab{' +
      'position:fixed;right:16px;z-index:1200;display:inline-flex;align-items:center;gap:8px;' +
      'min-height:44px;padding:0 16px;border:0;border-radius:999px;background:' + ACCENT + ';color:#fff;' +
      'font:600 14px/1 system-ui,-apple-system,sans-serif;text-decoration:none;cursor:pointer;' +
      'box-shadow:0 4px 14px rgba(0,0,0,.32);transition:transform .15s ease,opacity .15s ease;' +
      '}' +
      '.mihon-fab:hover{filter:brightness(1.08);}' +
      '.mihon-fab:active{transform:scale(.97);}' +
      '.mihon-fab:focus-visible{outline:2px solid #fff;outline-offset:2px;}' +
      '.mihon-fab[hidden]{display:none !important;}' +
      '@media (prefers-reduced-motion:reduce){.mihon-fab{transition:none;}}';
    document.head.appendChild(style);
  }

  function createIcon(pathD) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', pathD);
    svg.appendChild(p);
    return svg;
  }

  function isHiddenRoute() {
    var path = window.location.pathname;
    return path === SEARCH_PATH || READER_ROUTE_RE.test(path);
  }

  // 1) Global search button with SPA navigation (avoids full page reload)
  var searchBtn = document.createElement('a');
  searchBtn.id = 'mihon-search-btn';
  searchBtn.className = 'mihon-fab';
  searchBtn.href = SEARCH_PATH;
  searchBtn.style.bottom = 'calc(84px + env(safe-area-inset-bottom))';
  searchBtn.appendChild(createIcon('M21 21l-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0z'));
  var searchLabel = document.createElement('span');
  searchLabel.textContent = 'Cari Komik';
  searchBtn.appendChild(searchLabel);
  searchBtn.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (window.location.pathname !== SEARCH_PATH) {
      window.history.pushState(null, '', SEARCH_PATH);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  });
  document.body.appendChild(searchBtn);

  // 2) PWA install button - shown only when browser signals installability and outside Reader
  var deferredPrompt = null;
  var installBtn = null;

  function syncVisibility() {
    var hideAll = isHiddenRoute();
    searchBtn.hidden = hideAll;
    if (installBtn) {
      installBtn.hidden = hideAll || !deferredPrompt;
    }
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (!installBtn) {
      installBtn = document.createElement('button');
      installBtn.id = 'mihon-install-btn';
      installBtn.className = 'mihon-fab';
      installBtn.type = 'button';
      installBtn.style.bottom = 'calc(138px + env(safe-area-inset-bottom))';
      installBtn.appendChild(createIcon('M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2'));
      var installLabel = document.createElement('span');
      installLabel.textContent = 'Install App';
      installBtn.appendChild(installLabel);
      installBtn.addEventListener('click', function () {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () {
          deferredPrompt = null;
          if (installBtn) {
            installBtn.remove();
            installBtn = null;
          }
        });
      });
      document.body.appendChild(installBtn);
    }
    syncVisibility();
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    if (installBtn) {
      installBtn.remove();
      installBtn = null;
    }
  });

  // Track SPA route changes via History API and popstate
  ['pushState', 'replaceState'].forEach(function (method) {
    var orig = window.history[method];
    window.history[method] = function () {
      var res = orig.apply(this, arguments);
      syncVisibility();
      return res;
    };
  });
  window.addEventListener('popstate', syncVisibility);
  syncVisibility();
})();
