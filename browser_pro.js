/* Dark OS Browser Pro — Multi-Tab, Bookmarks, History, Speed-Dial, Smart Embed + Instant Chrome/Popup Fallback */
(function () {
  const BOOKMARKS_KEY = 'd4_bp_bookmarks_v1';
  const SPEED_DIAL = [
    { name: 'ويكيبيديا عربي', url: 'https://ar.m.wikipedia.org/', icon: '📖' },
    { name: 'خرائط مفتوحة', url: 'https://www.openstreetmap.org/export/embed.html', icon: '🗺️' },
    { name: 'Dark AI v58', url: './dark_ai.html', icon: '🧠' },
    { name: 'ABYSS VOID', url: './abyss_void.html', icon: '⚡' },
    { name: 'Archive.org', url: 'https://archive.org/', icon: '🏛️' },
    { name: 'MDN عربي', url: 'https://developer.mozilla.org/ar/', icon: '💻' },
    { name: 'أكاديمية خان', url: 'https://ar.khanacademy.org/', icon: '🎓' },
    { name: 'بنك المعرفة', url: 'https://www.ekb.eg/', icon: '📚' },
    { name: 'قاموس المعاني', url: 'https://www.almaany.com/', icon: '🔤' },
  ];
  const BLOCKED = ['google.com','accounts.google.com','facebook.com','instagram.com','tiktok.com','twitter.com','x.com','github.com','discord.com','whatsapp.com','telegram.org','chatgpt.com','netflix.com'];

  let tabs = [{ id: 1, title: 'صفحة البداية', url: '', hist: [''], idx: 0 }];
  let activeId = 1;
  let nextId = 2;

  function loadBookmarks() { try { return JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]'); } catch (e) { return []; } }
  function saveBookmarks(arr) { try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(arr)); } catch (e) {} }

  function normalizeInput(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    // YouTube auto-embed
    const yt = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/);
    if (yt) return `https://www.youtube.com/embed/${yt[1]}?enablejsapi=1&autoplay=1&playsinline=1&rel=0`;
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(s)) return 'https://' + s;
    return 'https://ar.m.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(s);
  }

  function isBlocked(url) {
    try {
      const h = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
      return BLOCKED.some(d => h === d || h.endsWith('.' + d));
    } catch (e) { return false; }
  }

  // Create window HTML if absent
  if (!document.getElementById('d4w-browser-pro')) {
    const win = document.createElement('div');
    win.id = 'd4w-browser-pro';
    win.className = 'd4-win hidden';
    win.dir = 'rtl';
    win.style.cssText = 'width:min(820px,97vw);height:min(580px,86vh);';
    win.innerHTML = `
      <div class="d4-win-hdr">
        <span class="font-extrabold text-sky-300 text-xs">🌐 متصفح Dark OS الكامل (متعدد التبويبات)</span>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="window.d4Snap('browser-pro','left')" class="d4-cap-btn">◧</button>
          <button type="button" onclick="window.d4Snap('browser-pro','right')" class="d4-cap-btn">◨</button>
          <button type="button" onclick="window.d4Full('browser-pro')" class="d4-cap-btn">□</button>
          <button type="button" onclick="window.d4Min('browser-pro')" class="d4-cap-btn">_</button>
          <button type="button" onclick="window.d4Close('browser-pro')" class="d4-cap-btn d4-cap-close">✕</button>
        </div>
      </div>
      <div class="d4-win-body p-0 flex flex-col bg-[#030305]">
        <!-- Tab Bar -->
        <div class="flex items-center gap-1 px-2 pt-1.5 bg-[#08080c] border-b border-white/10 overflow-x-auto">
          <div id="d4-bp-tabs" class="flex items-center gap-1 flex-1 overflow-x-auto"></div>
          <button type="button" onclick="window.d4BpNewTab()" title="تبويب جديد" class="px-2.5 py-1 rounded-t-lg bg-white/10 hover:bg-sky-600/40 text-white text-xs font-extrabold shrink-0">＋</button>
        </div>
        <!-- Toolbar -->
        <div class="flex items-center gap-1.5 px-2 py-1.5 bg-[#0a0a10] border-b border-white/10 text-xs">
          <button type="button" onclick="window.d4BpBack()" title="رجوع" class="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-100">◀</button>
          <button type="button" onclick="window.d4BpFwd()" title="تقدم" class="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-100">▶</button>
          <button type="button" onclick="window.d4BpReload()" title="تحديث" class="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-100">↺</button>
          <button type="button" onclick="window.d4BpHome()" title="الرئيسية" class="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-100">⌂</button>
          <input id="d4-bp-url" type="text" dir="ltr" onkeydown="if(event.key==='Enter')window.d4BpGo(this.value)" placeholder="اكتب رابط أو ابحث في ويكيبيديا..." class="flex-1 bg-black border border-white/15 rounded-xl px-3 py-1.5 text-white text-[11px] focus:outline-none focus:border-sky-400">
          <button type="button" onclick="window.d4BpGo()" class="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold">دخول</button>
          <button type="button" onclick="window.d4BpStar()" title="إضافة للمفضلة" class="px-2 py-1 rounded-lg bg-amber-600/25 hover:bg-amber-600/45 text-amber-200">★</button>
          <button type="button" onclick="window.d4BpPinCurrent()" title="تثبيت على سطح المكتب" class="px-2 py-1 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/45 text-emerald-200 font-bold text-[10.5px]">＋</button>
          <button type="button" onclick="window.d4BpOpenExt()" title="فتح في Chrome" class="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 text-[10.5px] font-bold">↗</button>
        </div>
        <!-- Stage -->
        <div id="d4-bp-stage" class="flex-1 relative flex flex-col overflow-hidden">
          <div id="d4-bp-home" class="flex-1 overflow-y-auto p-4 space-y-4">
            <div class="text-center space-y-1 pt-2">
              <div class="text-lg font-extrabold text-white">متصفح Dark OS</div>
              <div class="text-[11px] text-zinc-400">اكتب أي رابط فوق أو اختر موقع جاهز — وبدوسة ＋ ثبّت أي موقع على شاشة Dark OS</div>
            </div>
            <div id="d4-bp-dial" class="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-xl mx-auto"></div>
            <div class="max-w-xl mx-auto space-y-1.5">
              <div class="text-[11px] font-extrabold text-amber-200">★ المفضلة المحفوظة</div>
              <div id="d4-bp-bm" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]"></div>
            </div>
          </div>
          <div id="d4-bp-blocked" class="hidden flex-1 flex-col items-center justify-center p-6 text-center gap-3 bg-[#030305]">
            <div class="text-4xl">🛡️</div>
            <div class="text-sm font-extrabold text-white">الموقع ده يمنع العرض جوّا المتصفح المضمّن</div>
            <div id="d4-bp-burl" class="text-[11px] font-mono text-sky-300 break-all max-w-md"></div>
            <div class="flex flex-wrap justify-center gap-2 text-xs font-bold">
              <button type="button" onclick="window.d4BpOpenPopup()" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white">🪟 نافذة تطبيق مستقلة</button>
              <button type="button" onclick="window.d4BpOpenExt()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white">↗ فتح في Chrome</button>
            </div>
          </div>
          <iframe id="d4-bp-frame" class="hidden w-full flex-1 border-0 bg-[#050608]" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; gamepad; clipboard-read; clipboard-write" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        </div>
      </div>`;
    document.body.appendChild(win);
    if (window.d4BindWin) window.d4BindWin(win);
  }

  function getTab() { return tabs.find(t => t.id === activeId) || tabs[0]; }

  function renderTabs() {
    const box = document.getElementById('d4-bp-tabs'); if (!box) return;
    box.innerHTML = tabs.map(t => `
      <div class="flex items-center gap-1 px-2.5 py-1 rounded-t-lg text-[10.5px] font-bold shrink-0 cursor-pointer ${t.id===activeId ? 'bg-[#0a0a10] text-sky-200 border-t border-x border-sky-400/40' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}">
        <span onclick="window.d4BpSwitch(${t.id})" class="max-w-[110px] truncate">${t.title || 'تبويب'}</span>
        ${tabs.length > 1 ? `<button type="button" onclick="window.d4BpCloseTab(${t.id})" class="text-rose-300 hover:text-rose-100 text-[10px]">✕</button>` : ''}
      </div>`).join('');
  }

  function renderHome() {
    const dial = document.getElementById('d4-bp-dial');
    if (dial) dial.innerHTML = SPEED_DIAL.map(s => `<button type="button" onclick="window.d4BpGo('${s.url}')" class="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 text-[11px] font-bold text-zinc-100"><span class="text-xl">${s.icon}</span><span class="truncate w-full text-center">${s.name}</span></button>`).join('');
    const bmBox = document.getElementById('d4-bp-bm');
    if (bmBox) {
      const bms = loadBookmarks();
      if (!bms.length) bmBox.innerHTML = '<div class="text-zinc-500 text-[10.5px]">لا توجد مواقع مفضلة بعد — اضغط ★ لإضافة أي موقع.</div>';
      else bmBox.innerHTML = bms.map((b, i) => `<div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/5 border border-white/10"><button type="button" onclick="window.d4BpGo('${b.url.replace(/'/g,"\\'")}')" class="truncate text-right text-sky-200 font-bold flex-1">★ ${b.name}</button><button type="button" onclick="window.d4BpDelBm(${i})" class="text-rose-300 text-[10px]">حذف</button></div>`).join('');
    }
  }

  function showTabView() {
    const t = getTab();
    const inp = document.getElementById('d4-bp-url'); if (inp) inp.value = t.url || '';
    const home = document.getElementById('d4-bp-home');
    const blk = document.getElementById('d4-bp-blocked');
    const fr = document.getElementById('d4-bp-frame');
    if (!t.url) {
      home.classList.remove('hidden'); blk.classList.add('hidden'); blk.classList.remove('flex'); fr.classList.add('hidden'); fr.src = 'about:blank';
      renderHome();
    } else if (isBlocked(t.url)) {
      home.classList.add('hidden'); fr.classList.add('hidden'); fr.src = 'about:blank';
      blk.classList.remove('hidden'); blk.classList.add('flex');
      const bu = document.getElementById('d4-bp-burl'); if (bu) bu.textContent = t.url;
    } else {
      home.classList.add('hidden'); blk.classList.add('hidden'); blk.classList.remove('flex');
      fr.classList.remove('hidden');
      if (fr.src !== t.url) fr.src = t.url;
    }
    renderTabs();
  }

  window.d4BpNewTab = function () { tabs.push({ id: nextId, title: 'صفحة البداية', url: '', hist: [''], idx: 0 }); activeId = nextId++; showTabView(); };
  window.d4BpSwitch = function (id) { activeId = id; showTabView(); };
  window.d4BpCloseTab = function (id) {
    if (tabs.length <= 1) return;
    tabs = tabs.filter(t => t.id !== id);
    if (activeId === id) activeId = tabs[tabs.length - 1].id;
    showTabView();
  };
  window.d4BpGo = function (raw) {
    const url = normalizeInput(raw !== undefined ? raw : document.getElementById('d4-bp-url')?.value);
    const t = getTab();
    t.url = url;
    try { t.title = url ? new URL(url).hostname.replace(/^www\./, '') : 'صفحة البداية'; } catch (e) { t.title = 'موقع'; }
    t.hist = t.hist.slice(0, t.idx + 1);
    t.hist.push(url); t.idx = t.hist.length - 1;
    showTabView();
  };
  window.d4BpBack = function () { const t = getTab(); if (t.idx > 0) { t.idx--; t.url = t.hist[t.idx]; showTabView(); } };
  window.d4BpFwd = function () { const t = getTab(); if (t.idx < t.hist.length - 1) { t.idx++; t.url = t.hist[t.idx]; showTabView(); } };
  window.d4BpReload = function () { const fr = document.getElementById('d4-bp-frame'); if (fr && !fr.classList.contains('hidden')) fr.src = fr.src; };
  window.d4BpHome = function () { const t = getTab(); t.url = ''; t.title = 'صفحة البداية'; showTabView(); };
  window.d4BpOpenExt = function () { const u = getTab().url; if (u) window.open(u, '_blank', 'noopener'); };
  window.d4BpOpenPopup = function () { const u = getTab().url; if (u) window.open(u, '_blank', 'popup=yes,width=1024,height=720,noopener'); };
  window.d4BpStar = function () {
    const t = getTab(); if (!t.url) return;
    const arr = loadBookmarks();
    arr.unshift({ name: t.title || t.url.slice(0, 24), url: t.url });
    saveBookmarks(arr);
    renderHome();
    if (window.d4PushNotif) window.d4PushNotif('المفضلة', `تم حفظ "${t.title}" ★`);
  };
  window.d4BpDelBm = function (i) { const arr = loadBookmarks(); arr.splice(i, 1); saveBookmarks(arr); renderHome(); };
  window.d4BpPinCurrent = function () {
    const t = getTab(); if (!t.url) return;
    try {
      const pins = JSON.parse(localStorage.getItem('d4_pinned_apps_v2') || '[]');
      pins.push({ name: t.title || 'موقع', url: t.url, icon: '🌐', mode: isBlocked(t.url) ? 'external' : 'iframe' });
      localStorage.setItem('d4_pinned_apps_v2', JSON.stringify(pins));
      if (window.d4RenderPinnedApps) window.d4RenderPinnedApps();
      if (window.d4PushNotif) window.d4PushNotif('سطح المكتب', `تم تثبيت "${t.title}" على شاشة Dark OS ✅`);
    } catch (e) {}
  };

  // Add Browser Pro Desktop Icon
  const grid = document.querySelector('#d4-desktop .d4-grid');
  if (grid && !document.getElementById('d4-icon-bpro')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'd4-icon-bpro';
    b.dataset.iconId = 'browser-pro';
    b.className = 'd4-icon';
    b.onclick = () => { if (window.d4Open) window.d4Open('browser-pro'); showTabView(); };
    b.innerHTML = `<img src="./app-browser.png" class="w-12 h-12 rounded-2xl object-cover border border-sky-400/60 shadow-lg"><span class="text-[10.5px] font-extrabold text-sky-100">المتصفح الكامل</span>`;
    grid.insertBefore(b, grid.firstChild);
  }
  renderHome();
})();

/* d4-favicon-google-v165 */
(function () {
  // 1. Add real Google Search launch bar at top of Browser Pro Home
  const home = document.getElementById('d4-bp-home');
  if (home && !document.getElementById('d4-bp-google-box')) {
    const gbox = document.createElement('div');
    gbox.id = 'd4-bp-google-box';
    gbox.className = 'max-w-xl mx-auto p-3 rounded-2xl bg-white/5 border border-sky-400/35 space-y-2';
    gbox.innerHTML = `
      <div class="text-[11px] font-extrabold text-sky-200 text-center">🔍 بحث Google المباشر (يفتح فورًا في Chrome)</div>
      <div class="flex gap-1.5">
        <input id="d4-bp-gq" type="search" onkeydown="if(event.key==='Enter')window.d4BpGoogleSearch()" placeholder="ابحث في جوجل أو اكتب أي موقع..." class="flex-1 bg-black border border-white/15 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-sky-400">
        <button type="button" onclick="window.d4BpGoogleSearch()" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold shrink-0">بحث Google</button>
      </div>
      <div class="flex flex-wrap justify-center gap-1.5 text-[10px] font-bold">
        <button type="button" onclick="window.open('https://www.google.com/','_blank','noopener')" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-100">Google</button>
        <button type="button" onclick="window.open('https://www.youtube.com/','_blank','noopener')" class="px-2.5 py-1 rounded-lg bg-rose-600/25 hover:bg-rose-600/45 text-rose-100">YouTube</button>
        <button type="button" onclick="window.open('https://www.facebook.com/','_blank','noopener')" class="px-2.5 py-1 rounded-lg bg-blue-600/25 hover:bg-blue-600/45 text-blue-100">Facebook</button>
        <button type="button" onclick="window.open('https://chatgpt.com/','_blank','noopener')" class="px-2.5 py-1 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/45 text-emerald-100">ChatGPT</button>
        <button type="button" onclick="window.open('https://github.com/','_blank','noopener')" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-100">GitHub</button>
      </div>`;
    home.insertBefore(gbox, home.children[1] || null);
  }

  window.d4BpGoogleSearch = function () {
    const q = (document.getElementById('d4-bp-gq')?.value || '').trim();
    const url = !q
      ? 'https://www.google.com/'
      : (/^https?:\/\//i.test(q) ? q : (/^[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(q) ? 'https://' + q : 'https://www.google.com/search?q=' + encodeURIComponent(q)));
    window.open(url, '_blank', 'noopener');
  };

  // 2. Real Favicon Icon Auto-Fetch for pinned Dark OS desktop apps (opens cleanly as Chrome/PWA!)
  function getFavicon(url) {
    try {
      const host = new URL(/^https?:\/\//i.test(url) ? url : ('https://' + url)).hostname;
      return `https://www.google.com/s2/favicons?sz=128&domain=${encodeURIComponent(host)}`;
    } catch (e) { return ''; }
  }

  const _origRenderPins = window.d4RenderPinnedApps;
  window.d4RenderPinnedApps = function () {
    if (typeof _origRenderPins === 'function') _origRenderPins();
    try {
      const pins = JSON.parse(localStorage.getItem('d4_pinned_apps_v2') || '[]');
      const grid = document.querySelector('#d4-desktop .d4-grid');
      if (!grid) return;
      const cards = [...grid.querySelectorAll('.d4-user-pin-icon')];
      cards.forEach((btn, i) => {
        const p = pins[i];
        if (!p || !p.url) return;
        const fav = getFavicon(p.url);
        if (fav) {
          const box = btn.querySelector('div');
          if (box) {
            box.innerHTML = `<img src="${fav}" onerror="this.parentElement.textContent='${p.icon || '🌐'}'" class="w-10 h-10 rounded-xl object-contain">`;
          }
        }
        // Subtle delete badge on top-left corner
        if (!btn.querySelector('.d4-pin-del')) {
          const del = document.createElement('span');
          del.className = 'd4-pin-del absolute -top-1 -left-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow';
          del.textContent = '×';
          del.title = 'حذف الاختصار';
          del.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (window.d4RemovePin) window.d4RemovePin(i);
          };
          btn.appendChild(del);
        }
      });
    } catch (e) {}
  };
  window.d4RenderPinnedApps();
})();
