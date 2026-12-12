(() => {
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
    scriptUrl: localStorage.getItem(STORAGE_KEYS.scriptUrl) || '',
    data: loadInitialData(),
    selectedBagKey: localStorage.getItem(STORAGE_KEYS.selectedBagKey) || '',
    selectedDripper: 'Hario V60-02',
    selectedGrinder: 'Comandante C40 Mk 4',
    ratingTouched: false,
    editingBrew: null,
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
    } catch (_) {}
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

  function openRateModal(brew) {
    state.editingBrew = brew;
    $('rateBrewSubtitle').textContent = `${bagTitle(brew.bean || {})} · ${brew.date} · ${brew.coffeeWeight}g/${brew.waterWeight}g`;
    const r = parseFloat(brew.rating);
    if (!isNaN(r)) {
      $('editRatingSlider').value = r;
      $('editRatingDisplay').textContent = r.toFixed(1).replace(/\.0$/, '');
    } else {
      $('editRatingSlider').value = 0;
      $('editRatingDisplay').textContent = '—';
    }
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
    const ratingVal = state.ratingTouched ? $('ratingSlider').value : '';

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
    state.ratingTouched = false;
    $('ratingSlider').value = 0;
    $('ratingDisplay').textContent = '—';
  }

  async function handleSaveRating() {
    const brew = state.editingBrew;
    if (!brew) return;
    const rating = $('editRatingDisplay').textContent === '—' ? '' : $('editRatingSlider').value;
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

  function renderAll() {
    renderStatus();
    renderBagChips();
    renderParamPills();
    updateRatio();
    renderHistory();
    renderBags();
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

    $('ratingSlider').addEventListener('input', (e) => {
      state.ratingTouched = true;
      $('ratingDisplay').textContent = Number(e.target.value).toFixed(1).replace(/\.0$/, '');
    });
    $('clearRatingBtn').addEventListener('click', () => {
      state.ratingTouched = false;
      $('ratingSlider').value = 0;
      $('ratingDisplay').textContent = '—';
    });

    $('editRatingSlider').addEventListener('input', (e) => {
      $('editRatingDisplay').textContent = Number(e.target.value).toFixed(1).replace(/\.0$/, '');
    });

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

    $('newBagBtn').addEventListener('click', () => openModal('newBagModal'));
    $('newBagTabBtn').addEventListener('click', () => openModal('newBagModal'));

    $('newBagForm').addEventListener('submit', (e) => {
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
      const custom = getCustomBags().filter((b) => b.key !== bag.key);
      custom.unshift(bag);
      localStorage.setItem(STORAGE_KEYS.customBags, JSON.stringify(custom));
      state.selectedBagKey = bag.key;
      localStorage.setItem(STORAGE_KEYS.selectedBagKey, bag.key);
      $('newBagForm').reset();
      $('bagRoast').value = 'Light';
      closeModal('newBagModal');
      renderAll();
      showToast('Bag added & selected');
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    renderAll();
    if (state.scriptUrl) {
      syncFromSheet();
    }
  }

  init();
})();
