(() => {
  const DEFAULT_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxI0lzY9G6Px6nLpEidbscTSNyUpIVpr3gTL9bZ4uv7voGR64puLTalfbdlSwcf6BvRRg/exec';

  const STORAGE_KEYS = {
    scriptUrl: 'pourover_script_url',
    cachedData: 'pourover_cached_data',
    pendingQueue: 'pourover_pending_queue',
    selectedBagKey: 'pourover_selected_bag_key',
    customBags: 'pourover_custom_bags',
  };

  const DEMO_DATA = {
    drippers: ['Hario V60-02', 'Hario Alpha-01'],
    grinders: ['Comandante C40 Mk 4', 'OXO Burr Grinder'],
    beans: [
      {
        key: '11/16/26|Onyx|||Heirloom|Guji|Ethiopia|Washed',
        roastDate: '11/16/26',
        roaster: 'Onyx',
        brand: '',
        farm: '',
        varietal: 'Heirloom',
        washingStation: 'Bishan Wate',
        region: 'Guji',
        country: 'Ethiopia',
        process: 'Washed',
        roast: 'Light',
        tastingNotes: 'Apricot, White Tea, Honeydew Melon',
        brewCount: 1,
        avgRating: 7,
        lastBrew: {
          date: '12/11/26',
          coffeeWeight: '18',
          waterWeight: '280',
          ratio: '15.6',
          dripper: 'Hario V60-02',
          temp: '204',
          bloomTime: '0:30',
          drawdownTime: '3:10',
          grindSize: '25',
          grinder: 'Comandante C40 Mk 4',
          pours: '4',
          rating: '7',
          notes: '',
        },
      },
      {
        key: '11/16/26|Onyx|||Selection 795|Chikmagular|India|Washed',
        roastDate: '11/16/26',
        roaster: 'Onyx',
        brand: '',
        farm: '',
        varietal: 'Selection 795',
        washingStation: '',
        region: 'Chikmagular',
        country: 'India',
        process: 'Washed',
        roast: 'Light',
        tastingNotes: 'Blood Orange, Caramel, Pineapple, Almond Pastry',
        brewCount: 2,
        avgRating: 5.5,
        lastBrew: {
          date: '12/11/26',
          coffeeWeight: '18',
          waterWeight: '280',
          ratio: '15.6',
          dripper: 'Hario V60-02',
          temp: '204',
          bloomTime: '0:30',
          drawdownTime: '2:30',
          grindSize: '22',
          grinder: 'Comandante C40 Mk 4',
          pours: '4',
          rating: '',
          notes: '',
        },
      },
      {
        key: '11/16/26|Onyx|||Catuai, Caturra|Central Valley|Costa Rica|Natural',
        roastDate: '11/16/26',
        roaster: 'Onyx',
        brand: '',
        farm: '',
        varietal: 'Catuai, Caturra',
        washingStation: '',
        region: 'Central Valley',
        country: 'Costa Rica',
        process: 'Natural',
        roast: 'Light',
        tastingNotes: 'Pineapple, Hibiscus, Blueberry, Milk Chocolate',
        brewCount: 2,
        avgRating: 7,
        lastBrew: {
          date: '12/10/26',
          coffeeWeight: '40',
          waterWeight: '640',
          ratio: '16.0',
          dripper: 'Hario V60-02',
          temp: '204',
          bloomTime: '0:30',
          drawdownTime: '4:00',
          grindSize: '23',
          grinder: 'Comandante C40 Mk 4',
          pours: '4',
          rating: '7.5',
          notes: '',
        },
      },
    ],
    recentBrews: [
      {
        rowNumber: 237,
        date: '12/11/26',
        coffeeWeight: '18',
        waterWeight: '280',
        ratio: '15.6',
        dripper: 'Hario V60-02',
        temp: '204',
        bloomTime: '0:30',
        drawdownTime: '3:10',
        grindSize: '25',
        grinder: 'Comandante C40 Mk 4',
        pours: '4',
        rating: '7',
        notes: '',
        beanKey: '11/16/26|Onyx|||Heirloom|Guji|Ethiopia|Washed',
        bean: {
          roastDate: '11/16/26',
          roaster: 'Onyx',
          region: 'Guji',
          country: 'Ethiopia',
          varietal: 'Heirloom',
          process: 'Washed',
        },
      },
      {
        rowNumber: 236,
        date: '12/11/26',
        coffeeWeight: '18',
        waterWeight: '280',
        ratio: '15.6',
        dripper: 'Hario V60-02',
        temp: '204',
        bloomTime: '0:30',
        drawdownTime: '2:30',
        grindSize: '22',
        grinder: 'Comandante C40 Mk 4',
        pours: '4',
        rating: '',
        notes: '',
        beanKey: '11/16/26|Onyx|||Selection 795|Chikmagular|India|Washed',
        bean: {
          roastDate: '11/16/26',
          roaster: 'Onyx',
          region: 'Chikmagular',
          country: 'India',
          varietal: 'Selection 795',
          process: 'Washed',
        },
      },
    ],
  };

  const state = {
    scriptUrl: localStorage.getItem(STORAGE_KEYS.scriptUrl) || DEFAULT_SCRIPT_URL,
    data: loadInitialData(),
    selectedBagKey: localStorage.getItem(STORAGE_KEYS.selectedBagKey) || '',
    selectedDripper: 'Hario V60-02',
    selectedGrinder: 'Comandante C40 Mk 4',
    editingBrew: null,
    editingBagKey: null,
    timer: {
      running: false,
      startMs: 0,
      elapsedMs: 0,
      intervalId: null,
    },
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function loadInitialData() {
    try {
      const cached = localStorage.getItem(STORAGE_KEYS.cachedData);
      if (cached) return JSON.parse(cached);
    } catch (_) { }
    return structuredClone(DEMO_DATA);
  }

  function getCustomBags() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.customBags) || '[]');
    } catch (_) {
      return [];
    }
  }

  function getAllBeans() {
    const custom = getCustomBags();
    const map = new Map();
    for (const b of custom) map.set(b.key, b);
    for (const b of state.data.beans || []) {
      if (!map.has(b.key)) map.set(b.key, b);
    }
    return Array.from(map.values());
  }

  function getPendingQueue() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.pendingQueue) || '[]');
    } catch (_) {
      return [];
    }
  }

  function setPendingQueue(q) {
    localStorage.setItem(STORAGE_KEYS.pendingQueue, JSON.stringify(q));
    updateQueueBadge();
  }

  function updateQueueBadge() {
    const q = getPendingQueue();
    const badge = $('queueBadge');
    if (q.length > 0) {
      badge.textContent = `${q.length} queued offline`;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  const REGION_TO_COUNTRY = [
    ['Ethiopia', ['guji', 'gedeb', 'yirgacheffe', 'sidama', 'sidamo', 'gera', 'anderacha', 'jimma', 'limu', 'harrar', 'kochere', 'worka', 'chelbesa', 'uraga', 'hambela', 'kaffa', 'bensa']],
    ['Colombia', ['huila', 'pitalito', 'palestina', 'acevedo', 'narino', 'nariño', 'aponte', 'cauca', 'antioquia', 'quindio', 'tolima', 'risaralda', 'caldas', 'valle del cauca', 'cundinamarca']],
    ['Kenya', ['nyeri', 'kirinyaga', 'muranga', "murang'a", 'kiambu', 'embu', 'meru', 'kericho', 'kisii']],
    ['Costa Rica', ['central valley', 'tarrazu', 'tarrazú', 'west valley', 'tres rios', 'brunca', 'orosi']],
    ['Guatemala', ['antigua', 'huehuetenango', 'acatenango', 'coban', 'cobán', 'fraijanes', 'atitlan', 'atitlán', 'san marcos']],
    ['Panama', ['boquete', 'volcan', 'volcán', 'renacimiento', 'chiriqui', 'chiriquí']],
    ['Peru', ['cajamarca', 'cusco', 'amazonas', 'junin', 'junín', 'san martin', 'san martín', 'puno']],
    ['Brazil', ['sul de minas', 'cerrado', 'mogiana', 'chapada diamantina', 'mantiqueira']],
    ['Rwanda', ['nyamasheke', 'karongi', 'gakenke', 'rulindo', 'huye', 'nyamagabe']],
    ['Burundi', ['kayanza', 'ngozi', 'muyinga', 'kirundo', 'muramvya']],
    ['India', ['chikmagalur', 'chikmagular', 'coorg', 'kodagu', 'bababudangiri', 'araku', 'nilgiris']],
    ['Thailand', ['chiang mai', 'chiang rai', 'mae hong son', 'doi chang']],
    ['Ecuador', ['loja', 'pichincha', 'imbabura', 'zamora']],
    ['El Salvador', ['santa ana', 'apanecca', 'ilamatepec', 'chalatenango', 'usulutan']],
    ['Honduras', ['copan', 'copán', 'marcala', 'intibuca', 'intibucá', 'comayagua', 'santa barbara']],
    ['Mexico', ['chiapas', 'oaxaca', 'veracruz', 'puebla', 'guerrero']],
    ['Indonesia', ['aceh', 'gayo', 'sumatra', 'java', 'bali', 'kintamani', 'flores', 'sulawesi', 'toraja']],
  ];

  const STATION_OR_FARM_RULES = [
    { match: 'chelbesa', region: 'Gedeb, Yirgacheffe', country: 'Ethiopia' },
    { match: 'bishan wate', region: 'Guji', country: 'Ethiopia' },
    { match: 'kiamwangi', region: 'Nyeri County', country: 'Kenya' },
    { match: 'el mirador', region: 'Pitalito, Huila', country: 'Colombia' },
    { match: 'finca betania', region: 'Palestina, Huila', country: 'Colombia' },
    { match: 'el paraiso', region: 'Cauca', country: 'Colombia' },
    { match: 'la palma', region: 'Cundinamarca', country: 'Colombia' },
    { match: 'el injerto', region: 'Huehuetenango', country: 'Guatemala' },
  ];

  const VARIETAL_TO_COUNTRY = [
    ['Kenya', ['sl-28', 'sl28', 'sl-34', 'sl34', 'ruiru 11', 'batian']],
    ['India', ['selection 795', 's795']],
    ['Colombia', ['pink bourbon']],
    ['Ethiopia', ['landrace', 'ethiopian heirloom']],
  ];

  function applyBagContextRules() {
    const farm = $('bagFarm').value.trim().toLowerCase();
    const station = $('bagStation').value.trim().toLowerCase();
    const region = $('bagRegion').value.trim().toLowerCase();
    const varietal = $('bagVarietal').value.trim().toLowerCase();
    const filled = [];

    const setIfBlank = (id, label, val) => {
      const el = $(id);
      if (val && !el.value.trim()) {
        el.value = val;
        filled.push(`${label}: ${val}`);
      }
    };

    const placeText = `${station} ${farm}`.trim();
    if (placeText) {
      for (const rule of STATION_OR_FARM_RULES) {
        if (placeText.includes(rule.match)) {
          setIfBlank('bagRegion', 'Region', rule.region);
          setIfBlank('bagCountry', 'Country', rule.country);
          break;
        }
      }
    }

    const regionNow = $('bagRegion').value.trim().toLowerCase() || region;
    if (regionNow && !$('bagCountry').value.trim()) {
      for (const [country, keywords] of REGION_TO_COUNTRY) {
        if (keywords.some((kw) => regionNow.includes(kw))) {
          setIfBlank('bagCountry', 'Country', country);
          break;
        }
      }
    }

    if (varietal && !$('bagCountry').value.trim()) {
      for (const [country, keywords] of VARIETAL_TO_COUNTRY) {
        if (keywords.some((kw) => varietal.includes(kw))) {
          setIfBlank('bagCountry', 'Country', country);
          break;
        }
      }
    }

    if (filled.length > 0) {
      const hint = $('bagAutoHint');
      hint.textContent = `Auto-filled ${filled.join(' · ')}`;
      hint.classList.remove('hidden');
    }
  }

  function formatDuration(ms) {
    const totalSec = Math.floor(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function formatShortDate(d) {
    return `${d.getMonth() + 1}/${d.getDate()}/${String(d.getFullYear()).slice(-2)}`;
  }

  function bagTitle(b) {
    const parts = [b.roaster, b.brand || b.country || b.region].filter(Boolean);
    return parts.join(' · ') || 'Unnamed Bag';
  }

  function bagSubtitle(b) {
    return [b.varietal, b.process, b.roastDate ? `Roasted ${b.roastDate}` : ''].filter(Boolean).join(' · ');
  }

  // Rendering
  function renderStatus() {
    const pill = $('syncStatusBtn');
    if (state.scriptUrl) {
      pill.textContent = 'Connected to Sheet';
      pill.classList.add('connected');
    } else {
      pill.textContent = 'Demo Mode · Tap to connect';
      pill.classList.remove('connected');
    }
  }

  function renderBagChips() {
    const beans = getAllBeans();
    if (!state.selectedBagKey && beans.length > 0) {
      state.selectedBagKey = beans[0].key;
    }

    const container = $('bagChips');
    container.innerHTML = beans
      .slice(0, 12)
      .map((b) => {
        const active = b.key === state.selectedBagKey ? 'active' : '';
        return `
          <button type="button" class="bag-chip ${active}" data-key="${escapeHtml(b.key)}">
            <span class="bag-chip-title">${escapeHtml(bagTitle(b))}</span>
            <span class="bag-chip-sub">${escapeHtml(bagSubtitle(b))}</span>
          </button>
        `;
      })
      .join('');

    container.querySelectorAll('.bag-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedBagKey = btn.dataset.key;
        localStorage.setItem(STORAGE_KEYS.selectedBagKey, state.selectedBagKey);
        renderBagChips();
      });
    });

    const selected = beans.find((b) => b.key === state.selectedBagKey);
    const metaEl = $('selectedBagMeta');
    const bannerEl = $('lastBrewBanner');

    if (selected) {
      const notes = selected.tastingNotes ? `Notes: ${selected.tastingNotes}` : '';
      const region = [selected.region, selected.country].filter(Boolean).join(', ');
      metaEl.textContent = [region, selected.farm, notes].filter(Boolean).join(' · ');

      if (selected.lastBrew) {
        const lb = selected.lastBrew;
        const ratingStr = lb.rating ? ` · ★ ${lb.rating}` : '';
        $('lastBrewSummary').textContent = `${lb.coffeeWeight}g/${lb.waterWeight}g · Grind ${lb.grindSize} · ${lb.temp}°F · ${lb.drawdownTime || '—'}${ratingStr}`;
        bannerEl.classList.remove('hidden');
      } else {
        bannerEl.classList.add('hidden');
      }
    } else {
      metaEl.textContent = 'Tap + New Bag to add your coffee beans.';
      bannerEl.classList.add('hidden');
    }
  }

  function renderParamPills() {
    const drippers = state.data.drippers?.length ? state.data.drippers : DEMO_DATA.drippers;
    const grinders = state.data.grinders?.length ? state.data.grinders : DEMO_DATA.grinders;

    $('dripperChips').innerHTML = drippers
      .map((d) => `<button type="button" class="pill-btn ${d === state.selectedDripper ? 'active' : ''}" data-val="${escapeHtml(d)}">${escapeHtml(d)}</button>`)
      .join('');

    $('dripperChips').querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedDripper = btn.dataset.val;
        renderParamPills();
      });
    });

    $('grinderChips').innerHTML = grinders
      .map((g) => `<button type="button" class="pill-btn ${g === state.selectedGrinder ? 'active' : ''}" data-val="${escapeHtml(g)}">${escapeHtml(g)}</button>`)
      .join('');

    $('grinderChips').querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedGrinder = btn.dataset.val;
        renderParamPills();
      });
    });
  }

  function updateRatio() {
    const coffee = parseFloat($('coffeeWeight').value);
    const water = parseFloat($('waterWeight').value);
    if (coffee > 0 && water > 0) {
      $('ratioBadge').textContent = `${(water / coffee).toFixed(1)} : 1`;
    } else {
      $('ratioBadge').textContent = '— : 1';
    }
  }

  function renderHistory() {
    const list = $('historyList');
    const brews = state.data.recentBrews || [];
    if (brews.length === 0) {
      list.innerHTML = '<div class="item-card"><div class="item-sub">No brews yet.</div></div>';
      return;
    }
    list.innerHTML = brews
      .map((b, idx) => {
        const title = bagTitle(b.bean || {});
        const ratingBadge = b.rating ? `<span class="stat-tag">★ ${escapeHtml(b.rating)}</span>` : '<span class="stat-tag">Unrated</span>';
        const notesHtml = b.notes ? `<div class="item-sub" style="margin-top:6px;">"${escapeHtml(b.notes)}"</div>` : '';
        return `
          <div class="item-card">
            <div class="item-top">
              <div>
                <div class="item-title">${escapeHtml(title)}</div>
                <div class="item-sub">${escapeHtml(b.date)} · ${escapeHtml(b.dripper)} · ${escapeHtml(b.grinder)}</div>
              </div>
              ${ratingBadge}
            </div>
            <div class="item-stats">
              <span class="stat-tag">${escapeHtml(b.coffeeWeight)}g / ${escapeHtml(b.waterWeight)}g (${escapeHtml(b.ratio)}:1)</span>
              <span class="stat-tag">Grind ${escapeHtml(b.grindSize)}</span>
              <span class="stat-tag">${escapeHtml(b.temp)}°F</span>
              <span class="stat-tag">${escapeHtml(b.drawdownTime || '—')}</span>
            </div>
            ${notesHtml}
            <div class="item-actions">
              <button type="button" class="btn btn-secondary btn-sm rate-brew-btn" data-idx="${idx}">Rate / Notes</button>
              <button type="button" class="btn btn-ghost btn-sm repeat-brew-btn" data-idx="${idx}">Brew Again</button>
            </div>
          </div>
        `;
      })
      .join('');

    list.querySelectorAll('.rate-brew-btn').forEach((btn) => {
      btn.addEventListener('click', () => openRateModal(brews[Number(btn.dataset.idx)]));
    });

    list.querySelectorAll('.repeat-brew-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = brews[Number(btn.dataset.idx)];
        if (b.beanKey) state.selectedBagKey = b.beanKey;
        loadBrewParams(b);
        switchTab('brew');
        showToast('Loaded brew parameters');
      });
    });
  }

  function renderBags() {
    const list = $('bagsList');
    const beans = getAllBeans();
    list.innerHTML = beans
      .map((b) => {
        const avg = b.avgRating ? `<span class="stat-tag">Avg ★ ${b.avgRating}</span>` : '';
        const count = b.brewCount ? `<span class="stat-tag">${b.brewCount} brews</span>` : '<span class="stat-tag">New bag</span>';
        return `
          <div class="item-card">
            <div class="item-top">
              <div>
                <div class="item-title">${escapeHtml(bagTitle(b))}</div>
                <div class="item-sub">${escapeHtml(bagSubtitle(b))}</div>
              </div>
            </div>
            ${b.tastingNotes ? `<div class="item-sub" style="margin-top:6px;">${escapeHtml(b.tastingNotes)}</div>` : ''}
            <div class="item-stats">${count}${avg}</div>
            <div class="item-actions">
              <button type="button" class="btn btn-primary btn-sm select-bag-btn" data-key="${escapeHtml(b.key)}">Brew This Bag</button>
              <button type="button" class="btn btn-secondary btn-sm edit-bag-btn" data-key="${escapeHtml(b.key)}">Edit</button>
            </div>
          </div>
        `;
      })
      .join('');

    list.querySelectorAll('.select-bag-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedBagKey = btn.dataset.key;
        localStorage.setItem(STORAGE_KEYS.selectedBagKey, state.selectedBagKey);
        renderBagChips();
        switchTab('brew');
      });
    });

    list.querySelectorAll('.edit-bag-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bag = getAllBeans().find((b) => b.key === btn.dataset.key);
        if (bag) openBagModal(bag);
      });
    });
  }

  function loadBrewParams(lb) {
    if (!lb) return;
    if (lb.coffeeWeight) $('coffeeWeight').value = lb.coffeeWeight;
    if (lb.waterWeight) $('waterWeight').value = lb.waterWeight;
    if (lb.grindSize) $('grindSize').value = lb.grindSize;
    if (lb.temp) $('tempF').value = lb.temp;
    if (lb.pours) $('poursCount').value = lb.pours;
    if (lb.bloomTime) $('bloomTime').value = lb.bloomTime;
    if (lb.dripper) state.selectedDripper = lb.dripper;
    if (lb.grinder) state.selectedGrinder = lb.grinder;
    renderBagChips();
    renderParamPills();
    updateRatio();
  }

  // Timer logic
  function tickTimer() {
    const now = Date.now();
    const total = state.timer.elapsedMs + (state.timer.running ? now - state.timer.startMs : 0);
    const formatted = formatDuration(total);
    $('timerDisplay').textContent = formatted;
    if (state.timer.running) {
      $('drawdownTime').value = formatted;
    }
  }

  function toggleTimer() {
    if (state.timer.running) {
      state.timer.elapsedMs += Date.now() - state.timer.startMs;
      state.timer.running = false;
      clearInterval(state.timer.intervalId);
      $('timerStartBtn').textContent = 'Resume';
      tickTimer();
    } else {
      state.timer.startMs = Date.now();
      state.timer.running = true;
      state.timer.intervalId = setInterval(tickTimer, 200);
      $('timerStartBtn').textContent = 'Pause';
    }
  }

  function markBloom() {
    const total = state.timer.elapsedMs + (state.timer.running ? Date.now() - state.timer.startMs : 0);
    $('bloomTime').value = formatDuration(total);
    showToast(`Bloom marked at ${$('bloomTime').value}`);
  }

  function resetTimer() {
    state.timer.running = false;
    state.timer.elapsedMs = 0;
    clearInterval(state.timer.intervalId);
    $('timerStartBtn').textContent = 'Start';
    $('timerDisplay').textContent = '0:00';
    $('drawdownTime').value = '';
  }

  // Navigation & Modals
  function switchTab(tabName) {
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    $(`tab-${tabName}`).classList.add('active');
    document.querySelector(`.nav-btn[data-tab="${tabName}"]`).classList.add('active');
    $('brewActionBar').classList.toggle('hidden', tabName !== 'brew');
  }

  function openModal(id) {
    $(id).classList.remove('hidden');
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
  }

  function openBagModal(bag = null) {
    $('bagAutoHint').classList.add('hidden');
    if (bag) {
      state.editingBagKey = bag.key;
      $('bagModalTitle').textContent = 'Edit Coffee Bag';
      $('bagModalSubmitBtn').textContent = 'Save Bag';
      $('bagRoastDate').value = bag.roastDate || '';
      $('bagRoaster').value = bag.roaster || '';
      $('bagBrand').value = bag.brand || '';
      $('bagFarm').value = bag.farm || '';
      $('bagVarietal').value = bag.varietal || '';
      $('bagStation').value = bag.washingStation || '';
      $('bagRegion').value = bag.region || '';
      $('bagCountry').value = bag.country || '';
      $('bagProcess').value = bag.process || '';
      $('bagRoast').value = bag.roast || 'Light';
      $('bagNotes').value = bag.tastingNotes || '';
    } else {
      state.editingBagKey = null;
      $('newBagForm').reset();
      $('bagRoast').value = 'Light';
      $('bagModalTitle').textContent = 'Add Coffee Bag';
      $('bagModalSubmitBtn').textContent = 'Use This Bag';
    }
    openModal('newBagModal');
  }

  function openRateModal(brew) {
    state.editingBrew = brew;
    $('rateBrewSubtitle').textContent = `${bagTitle(brew.bean || {})} · ${brew.date} · ${brew.coffeeWeight}g/${brew.waterWeight}g`;
    $('editRatingInput').value = brew.rating || '';
    $('editNotesInput').value = brew.notes || '';
    openModal('rateModal');
  }

  // Sync & API
  async function syncFromSheet() {
    if (!state.scriptUrl) {
      renderStatus();
      return;
    }
    try {
      showToast('Syncing with Google Sheet...');
      const res = await fetch(`${state.scriptUrl}?action=init`);
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || 'Sync failed');
      state.data = json;
      localStorage.setItem(STORAGE_KEYS.cachedData, JSON.stringify(json));
      renderAll();
      await flushPendingQueue();
      showToast('Synced with Sheet');
    } catch (err) {
      showToast(`Sync error: ${err.message}`);
    }
  }

  async function postToScript(payload) {
    const res = await fetch(state.scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Request failed');
    return json;
  }

  async function flushPendingQueue() {
    const q = getPendingQueue();
    if (!state.scriptUrl || q.length === 0) return;
    const remaining = [];
    for (const item of q) {
      try {
        await postToScript(item);
      } catch (_) {
        remaining.push(item);
      }
    }
    setPendingQueue(remaining);
    if (remaining.length === 0) {
      showToast('Synced offline brews!');
    }
  }

  async function handleLogBrew() {
    const beans = getAllBeans();
    const selectedBean = beans.find((b) => b.key === state.selectedBagKey) || {};
    const coffeeWeight = $('coffeeWeight').value;
    const waterWeight = $('waterWeight').value;
    const ratio = coffeeWeight > 0 && waterWeight > 0 ? (waterWeight / coffeeWeight).toFixed(1) : '';
    const ratingVal = $('ratingInput').value.trim();

    const brew = {
      date: formatShortDate(new Date()),
      coffeeWeight,
      waterWeight,
      ratio,
      dripper: state.selectedDripper,
      temp: $('tempF').value,
      bloomTime: $('bloomTime').value.trim(),
      drawdownTime: $('drawdownTime').value.trim(),
      grindSize: $('grindSize').value,
      grinder: state.selectedGrinder,
      pours: $('poursCount').value,
      rating: ratingVal,
      notes: $('brewNotes').value.trim(),
      beanKey: selectedBean.key || '',
      bean: selectedBean,
    };

    // Optimistically prepend to local recentBrews
    state.data.recentBrews = [{ rowNumber: null, ...brew }, ...(state.data.recentBrews || [])];
    localStorage.setItem(STORAGE_KEYS.cachedData, JSON.stringify(state.data));
    renderHistory();

    if (!state.scriptUrl) {
      showToast('Logged in Demo Mode (connect Sheet in ⚙)');
      resetAfterLog();
      return;
    }

    const btn = $('logBrewBtn');
    btn.disabled = true;
    btn.textContent = 'Logging...';
    try {
      await postToScript({ action: 'log', brew });
      showToast('Brew logged to Google Sheet!');
      resetAfterLog();
      await syncFromSheet();
    } catch (err) {
      const q = getPendingQueue();
      q.push({ action: 'log', brew });
      setPendingQueue(q);
      showToast('Offline — saved to queue');
      resetAfterLog();
    } finally {
      btn.disabled = false;
      btn.textContent = 'Log Brew to Sheet';
    }
  }

  function resetAfterLog() {
    resetTimer();
    $('brewNotes').value = '';
    $('ratingInput').value = '';
  }

  async function handleSaveRating() {
    const brew = state.editingBrew;
    if (!brew) return;
    const rating = $('editRatingInput').value.trim();
    const notes = $('editNotesInput').value.trim();

    brew.rating = rating;
    brew.notes = notes;
    localStorage.setItem(STORAGE_KEYS.cachedData, JSON.stringify(state.data));
    renderHistory();
    closeModal('rateModal');

    if (!state.scriptUrl || !brew.rowNumber) {
      showToast('Updated locally');
      return;
    }
    try {
      await postToScript({ action: 'rate', rowNumber: brew.rowNumber, rating, notes });
      showToast('Rating saved to Sheet');
    } catch (err) {
      showToast(`Could not sync rating: ${err.message}`);
    }
  }

  function parseTimeToSec(str) {
    if (!str) return null;
    const parts = String(str).trim().split(':');
    if (parts.length !== 2) return null;
    const m = parseInt(parts[0] || '0', 10);
    const s = parseInt(parts[1], 10);
    return (!isNaN(m) && !isNaN(s)) ? m * 60 + s : null;
  }

  function renderAnalytics() {
    const el = $('analyticsContent');
    if (!el) return;
    const beans = state.data.beans || [];
    const brews = state.data.recentBrews || [];

    const totalBrews = beans.reduce((sum, b) => sum + (b.brewCount || 0), 0) || brews.length;
    let ratingSum = 0;
    let ratingCount = 0;
    for (const b of beans) {
      if (b.ratingSum && b.ratingCount) {
        ratingSum += b.ratingSum;
        ratingCount += b.ratingCount;
      }
    }
    if (ratingCount === 0) {
      for (const br of brews) {
        const r = parseFloat(br.rating);
        if (!isNaN(r)) {
          ratingSum += r;
          ratingCount += 1;
        }
      }
    }
    const avgRating = ratingCount > 0 ? (ratingSum / ratingCount).toFixed(1) : '—';

    const ratedBeans = beans.filter((b) => b.avgRating !== null && b.avgRating !== undefined);
    ratedBeans.sort((a, b) => (b.avgRating - a.avgRating) || (b.brewCount - a.brewCount));
    const topBag = ratedBeans[0];

    // Group by Roaster and Country (all-time from beans)
    const groupStats = (field) => {
      const map = new Map();
      for (const b of beans) {
        const key = (b[field] || '').trim() || 'Unknown';
        if (!map.has(key)) map.set(key, { name: key, brews: 0, rSum: 0, rCnt: 0 });
        const entry = map.get(key);
        entry.brews += b.brewCount || 0;
        entry.rSum += b.ratingSum || 0;
        entry.rCnt += b.ratingCount || 0;
      }
      return Array.from(map.values())
        .filter((x) => x.brews > 0)
        .sort((a, b) => b.brews - a.brews)
        .slice(0, 6);
    };

    const renderBarGroup = (title, items) => {
      if (!items.length) return '';
      const maxBrews = Math.max(...items.map((i) => i.brews), 1);
      return `
        <div class="card">
          <span class="card-label">${title}</span>
          <div class="bar-list">
            ${items.map((item) => {
              const pct = Math.round((item.brews / maxBrews) * 100);
              const avg = item.rCnt > 0 ? ` · ★ ${(item.rSum / item.rCnt).toFixed(1)}` : '';
              return `
                <div>
                  <div class="bar-row-head">
                    <span>${escapeHtml(item.name)}</span>
                    <span class="muted">${item.brews} brews${avg}</span>
                  </div>
                  <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    };

    // Recent Rating Trend Sparkline
    const ratedRecent = brews
      .filter((b) => !isNaN(parseFloat(b.rating)))
      .slice(0, 20)
      .reverse();

    let sparkHtml = '';
    if (ratedRecent.length >= 2) {
      const vals = ratedRecent.map((b) => parseFloat(b.rating));
      const minV = Math.min(...vals, 4);
      const maxV = Math.max(...vals, 9);
      const span = maxV - minV || 1;
      const w = 300;
      const h = 64;
      const pts = vals.map((v, i) => {
        const x = (i / (vals.length - 1)) * (w - 16) + 8;
        const y = h - 8 - ((v - minV) / span) * (h - 16);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      sparkHtml = `
        <div class="card">
          <div class="card-header" style="margin-bottom:2px;">
            <span class="card-label">Recent Rating Trend (Last ${vals.length} Rated)</span>
            <span class="muted">Latest ★ ${vals[vals.length - 1]}</span>
          </div>
          <svg class="sparkline-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
            <polyline fill="none" stroke="#e2a86b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${pts}" />
          </svg>
        </div>
      `;
    }

    // Sweet spot from recent brews rated >= 7
    const goodBrews = brews.filter((b) => parseFloat(b.rating) >= 7);
    const avgNum = (arr, fn) => {
      const nums = arr.map(fn).filter((n) => n !== null && !isNaN(n));
      return nums.length ? (nums.reduce((a, b) => a + b, 0) / nums.length) : null;
    };
    let sweetHtml = '';
    if (goodBrews.length > 0) {
      const avgRatio = avgNum(goodBrews, (b) => parseFloat(b.ratio));
      const avgGrind = avgNum(goodBrews, (b) => parseFloat(b.grindSize));
      const avgTemp = avgNum(goodBrews, (b) => parseFloat(b.temp));
      const avgSec = avgNum(goodBrews, (b) => parseTimeToSec(b.drawdownTime));
      const avgDraw = avgSec !== null ? formatDuration(avgSec * 1000) : '—';
      sweetHtml = `
        <div class="card">
          <div class="card-header" style="margin-bottom:2px;">
            <span class="card-label">Sweet Spot (Rated ★ 7+)</span>
            <span class="muted">${goodBrews.length} recent brews</span>
          </div>
          <div class="sweet-grid">
            <div class="sweet-box"><div class="sweet-box-title">Avg Ratio</div><div class="sweet-box-val">${avgRatio ? avgRatio.toFixed(1) + ':1' : '—'}</div></div>
            <div class="sweet-box"><div class="sweet-box-title">Avg Grind</div><div class="sweet-box-val">${avgGrind ? avgGrind.toFixed(1) : '—'}</div></div>
            <div class="sweet-box"><div class="sweet-box-title">Avg Temp</div><div class="sweet-box-val">${avgTemp ? Math.round(avgTemp) + '°F' : '—'}</div></div>
            <div class="sweet-box"><div class="sweet-box-title">Avg Total Brew Time</div><div class="sweet-box-val">${avgDraw}</div></div>
          </div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-value">${totalBrews}</div>
          <div class="kpi-label">Total Brews</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${beans.length}</div>
          <div class="kpi-label">Coffee Bags</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${avgRating === '—' ? '—' : '★ ' + avgRating}</div>
          <div class="kpi-label">Overall Avg Rating</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-value">${topBag ? '★ ' + topBag.avgRating : '—'}</div>
          <div class="kpi-label">Top Rated Bag</div>
          <div class="kpi-sub">${topBag ? escapeHtml(bagTitle(topBag)) : ''}</div>
        </div>
      </div>
      ${sparkHtml}
      ${sweetHtml}
      ${renderBarGroup('Top Roasters (All-Time)', groupStats('roaster'))}
      ${renderBarGroup('Top Origins (All-Time)', groupStats('country'))}
    `;
  }

  function renderAll() {
    renderStatus();
    renderBagChips();
    renderParamPills();
    updateRatio();
    renderHistory();
    renderBags();
    renderAnalytics();
    updateQueueBadge();
  }

  // Event bindings
  function init() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll('.close-modal').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });

    document.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = $(btn.dataset.target);
        const delta = parseFloat(btn.dataset.delta);
        const cur = parseFloat(input.value) || 0;
        const next = Math.max(0, Number((cur + delta).toFixed(1)));
        input.value = next;
        updateRatio();
      });
    });

    $('coffeeWeight').addEventListener('input', updateRatio);
    $('waterWeight').addEventListener('input', updateRatio);

    $('timerStartBtn').addEventListener('click', toggleTimer);
    $('timerBloomBtn').addEventListener('click', markBloom);
    $('timerResetBtn').addEventListener('click', resetTimer);

    $('loadLastBtn').addEventListener('click', () => {
      const bag = getAllBeans().find((b) => b.key === state.selectedBagKey);
      if (bag?.lastBrew) {
        loadBrewParams(bag.lastBrew);
        showToast('Loaded last brew settings');
      }
    });

    $('logBrewBtn').addEventListener('click', handleLogBrew);
    $('saveRatingBtn').addEventListener('click', handleSaveRating);

    $('settingsBtn').addEventListener('click', () => {
      $('scriptUrlInput').value = state.scriptUrl;
      openModal('settingsModal');
    });
    $('syncStatusBtn').addEventListener('click', () => {
      $('scriptUrlInput').value = state.scriptUrl;
      openModal('settingsModal');
    });
    $('refreshBtn').addEventListener('click', syncFromSheet);

    $('saveSettingsBtn').addEventListener('click', () => {
      state.scriptUrl = $('scriptUrlInput').value.trim();
      localStorage.setItem(STORAGE_KEYS.scriptUrl, state.scriptUrl);
      closeModal('settingsModal');
      syncFromSheet();
    });

    $('resetDemoBtn').addEventListener('click', () => {
      state.scriptUrl = '';
      localStorage.removeItem(STORAGE_KEYS.scriptUrl);
      localStorage.removeItem(STORAGE_KEYS.cachedData);
      state.data = structuredClone(DEMO_DATA);
      closeModal('settingsModal');
      renderAll();
      showToast('Switched to Demo Mode');
    });

    $('newBagBtn').addEventListener('click', () => openBagModal());
    $('newBagTabBtn').addEventListener('click', () => openBagModal());
    $('editBagBtn').addEventListener('click', () => {
      const bag = getAllBeans().find((b) => b.key === state.selectedBagKey);
      if (bag) openBagModal(bag);
      else showToast('Select or add a bag first');
    });

    ['bagFarm', 'bagVarietal', 'bagStation', 'bagRegion'].forEach((id) => {
      $(id).addEventListener('change', applyBagContextRules);
    });

    $('newBagForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const bag = {
        roastDate: $('bagRoastDate').value.trim(),
        roaster: $('bagRoaster').value.trim(),
        brand: $('bagBrand').value.trim(),
        farm: $('bagFarm').value.trim(),
        varietal: $('bagVarietal').value.trim(),
        washingStation: $('bagStation').value.trim(),
        region: $('bagRegion').value.trim(),
        country: $('bagCountry').value.trim(),
        process: $('bagProcess').value.trim(),
        roast: $('bagRoast').value.trim() || 'Light',
        tastingNotes: $('bagNotes').value.trim(),
        brewCount: 0,
        avgRating: null,
      };
      bag.key = [bag.roastDate, bag.roaster, bag.brand, bag.farm, bag.varietal, bag.region, bag.country, bag.process].join('|');

      const oldKey = state.editingBagKey;
      state.editingBagKey = null;

      if (oldKey) {
        const custom = getCustomBags().map((b) => (b.key === oldKey ? { ...b, ...bag } : b));
        localStorage.setItem(STORAGE_KEYS.customBags, JSON.stringify(custom));

        state.data.beans = (state.data.beans || []).map((b) => (b.key === oldKey ? { ...b, ...bag } : b));
        state.data.recentBrews = (state.data.recentBrews || []).map((br) =>
          br.beanKey === oldKey ? { ...br, beanKey: bag.key, bean: { ...br.bean, ...bag } } : br
        );
        localStorage.setItem(STORAGE_KEYS.cachedData, JSON.stringify(state.data));

        if (state.selectedBagKey === oldKey) {
          state.selectedBagKey = bag.key;
          localStorage.setItem(STORAGE_KEYS.selectedBagKey, bag.key);
        }

        closeModal('newBagModal');
        renderAll();

        if (!state.scriptUrl) {
          showToast('Bag updated locally');
          return;
        }
        try {
          const res = await postToScript({ action: 'updateBag', oldKey, bag });
          showToast(res.updatedRows ? `Updated bag (${res.updatedRows} rows in Sheet)` : 'Bag updated');
        } catch (err) {
          showToast(`Sheet update failed: ${err.message}`);
        }
        return;
      }

      const custom = getCustomBags().filter((b) => b.key !== bag.key);
      custom.unshift(bag);
      localStorage.setItem(STORAGE_KEYS.customBags, JSON.stringify(custom));
      state.selectedBagKey = bag.key;
      localStorage.setItem(STORAGE_KEYS.selectedBagKey, bag.key);
      $('newBagForm').reset();
      $('bagRoast').value = 'Light';
      $('bagAutoHint').classList.add('hidden');
      closeModal('newBagModal');
      renderAll();
      showToast('Bag added & selected');
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => { });
    }

    renderAll();
    if (state.scriptUrl) {
      syncFromSheet();
    }
  }

  init();
})();
