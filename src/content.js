// Content script: adds the Scholar Clean panel to a Google Scholar profile page.
(() => {
  const SC = globalThis.ScholarClean;
  const I18N = globalThis.ScholarCleanI18n;
  const table = document.getElementById('gsc_a_t');
  const tbody = document.getElementById('gsc_a_b');
  if (!table || !tbody || document.getElementById('sl-panel')) return; // not a profile page

  const COLORS = {
    mdpi: '#e0574f', hindawi: '#f29d49', beall: '#b5489b', otros: '#9b6bd1',
    frontiers: '#4a90d9', custom: '#6b7780', clean: '#8fd67c',
  };
  const LOGO = '<svg class="sl-logo" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#3fae5a"/>'
    + '<path d="M16 16 L16 2 A14 14 0 0 1 30 16 Z" fill="#e0574f"/><circle cx="16" cy="16" r="5.5" fill="#fff"/></svg>';

  const cfg = { cats: {}, hide: false, autoLoad: true, custom: '', lang: 'auto' };
  for (const k in SC.CATS) cfg.cats[k] = SC.CATS[k].on;
  let sjr = null;      // { normalizedTitle: [quartile, publisherCategory] } once a SCImago CSV is loaded
  let custom = [];     // parsed user list
  let selYear = 0;     // 0 = all years
  let optsOpen = false;
  let sjrMsg = '';
  let loadingAll = false;
  let lang = 'en';
  let t = I18N.make(lang);

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = (id) => document.getElementById(id);
  const label = (k) => (k === 'custom' ? t('catCustom') : SC.CATS[k].label || t(SC.CATS[k].labelKey));
  const save = () => chrome.storage.sync.set({ slCfg: cfg });

  const panel = document.createElement('div');
  panel.id = 'sl-panel';
  table.parentNode.insertBefore(panel, table);

  // ---------- Static part of the panel (rebuilt when the language changes) ----------
  function renderShell() {
    lang = I18N.resolve(cfg.lang);
    t = I18N.make(lang);
    panel.lang = lang;

    const langOptions = [['auto', t('auto')]].concat(Object.entries(I18N.NAMES))
      .map(([code, name]) => `<option value="${code}" ${cfg.lang === code ? 'selected' : ''}>${esc(name)}</option>`).join('');
    const cats = Object.keys(SC.CATS).map((k) =>
      `<label><input type="checkbox" data-cat="${k}" ${cfg.cats[k] ? 'checked' : ''}> ${esc(label(k))}</label>`).join(' ');
    const sources = I18N.SOURCES.map((s) =>
      `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>${s.tag ? ` <i>(${esc(t(s.tag))})</i>` : ''}`).join(' · ');
    const nSjr = sjr ? Object.keys(sjr).length : 0;

    panel.innerHTML = `
      <div class="sl-head">
        ${LOGO}
        <span class="sl-title">Scholar Clean</span>
        <span class="sl-beta">BETA</span>
        <span class="sl-sub">${esc(t('subtitle'))}</span>
        <select id="sl-lang" title="${esc(t('language'))}" aria-label="${esc(t('language'))}">${langOptions}</select>
        <a href="#" id="sl-toggle-opts">${esc(t('options'))}</a>
      </div>
      <div id="sl-out"></div>
      <div id="sl-opts" ${optsOpen ? '' : 'hidden'}>
        <div class="sl-row">${esc(t('exclude'))} ${cats}</div>
        <div class="sl-row"><label class="sl-wrap"><input type="checkbox" id="sl-hide" ${cfg.hide ? 'checked' : ''}> ${esc(t('hide'))}</label></div>
        <div class="sl-row"><label class="sl-wrap"><input type="checkbox" id="sl-auto" ${cfg.autoLoad ? 'checked' : ''}> ${esc(t('autoLoad'))}</label></div>
        <div class="sl-row">
          <div>${esc(t('customList'))}</div>
          <textarea id="sl-custom" rows="3" placeholder="heliyon&#10;cureus&#10;frontiers in *">${esc(cfg.custom)}</textarea>
        </div>
        <div class="sl-row">
          <div>${esc(t('sjrHelp'))}</div>
          <input type="file" id="sl-sjr" accept=".csv,text/csv">
          <span id="sl-sjr-status">${esc(sjrMsg || (nSjr ? t('sjrLoaded', { n: nSjr.toLocaleString(lang) }) : ''))}</span>
          <a href="#" id="sl-sjr-clear" ${nSjr ? '' : 'hidden'}>${esc(t('remove'))}</a>
        </div>
        <div class="sl-row sl-sources"><b>${esc(t('sources'))}:</b> ${sources}</div>
        <div class="sl-row sl-disclaimer">${esc(t('disclaimer'))}</div>
      </div>`;
  }

  panel.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'sl-year') { selYear = +el.value; return update(); }
    if (el.id === 'sl-sjr') return loadSJR(el.files[0]);
    if (el.id === 'sl-lang') { cfg.lang = el.value; save(); renderShell(); return update(); }
    if (el.dataset.cat) cfg.cats[el.dataset.cat] = el.checked;
    else if (el.id === 'sl-hide') cfg.hide = el.checked;
    else if (el.id === 'sl-auto') { cfg.autoLoad = el.checked; if (cfg.autoLoad) loadAll(); }
    else if (el.id === 'sl-custom') { cfg.custom = el.value; custom = SC.parseCustom(cfg.custom); }
    else return;
    save();
    update();
  });

  panel.addEventListener('click', (e) => {
    const id = e.target.id;
    if (id === 'sl-toggle-opts') { e.preventDefault(); optsOpen = !optsOpen; $('sl-opts').hidden = !optsOpen; }
    else if (id === 'sl-sjr-clear') { e.preventDefault(); sjr = null; sjrMsg = ''; chrome.storage.local.remove('slSjr'); renderShell(); update(); }
    else if (id === 'sl-loadall') { e.preventDefault(); loadAll(); }
  });

  function loadSJR(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        sjr = SC.parseSJR(String(reader.result));
        sjrMsg = '';
        chrome.storage.local.set({ slSjr: sjr });
      } catch (err) {
        sjrMsg = t(err.message);
      }
      renderShell();
      update();
    };
    reader.readAsText(file);
  }

  // Scholar shows 20 papers at first. Press its "Show more" button, wait for the new rows,
  // and repeat until the button is disabled. Stops if a click brings nothing within 5 seconds.
  function loadAll() {
    const more = $('gsc_bpf_more');
    if (!more || more.disabled || loadingAll) return;
    const countRows = () => tbody.querySelectorAll('tr.gsc_a_tr').length;
    const finish = () => { loadingAll = false; update(); };
    let clicks = 0;
    loadingAll = true;
    const step = () => {
      if (more.disabled || clicks >= 60) return finish();
      const before = countRows();
      let waited = 0;
      more.click();
      clicks++;
      const wait = () => {
        if (countRows() !== before || more.disabled) return setTimeout(step, 300);
        if (waited >= 5000) return finish();
        waited += 200;
        setTimeout(wait, 200);
      };
      setTimeout(wait, 200);
    };
    step();
    update();
  }

  // ---------- Metrics (recomputed whenever rows or settings change) ----------
  function update() {
    const rows = [...tbody.querySelectorAll('tr.gsc_a_tr')];
    const all = [], clean = [], recs = [];
    const excluded = {};
    const quart = { Q1: 0, Q2: 0, Q3: 0, Q4: 0, NA: 0 };

    for (const tr of rows) {
      const cell = tr.querySelector('td.gsc_a_t');
      if (!cell) continue;
      const gray = cell.querySelectorAll('.gs_gray');
      const name = SC.venueName(gray[1] ? gray[1].textContent : '');
      const cites = parseInt((tr.querySelector('.gsc_a_ac') || {}).textContent, 10) || 0;
      const year = parseInt((tr.querySelector('.gsc_a_y') || {}).textContent, 10) || 0;
      const entry = sjr ? sjr[SC.normalize(name)] : null;
      const cat = SC.classify(name, cfg.cats, custom, entry);

      all.push(cites);
      recs.push({ cat, year });
      let badge = cell.querySelector('.sl-badge');
      if (cat) {
        excluded[cat] = (excluded[cat] || 0) + 1;
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'sl-badge';
          cell.appendChild(badge);
        }
        badge.textContent = t('badge', { cat: label(cat) });
      } else {
        clean.push(cites);
        if (badge) badge.remove();
        quart[entry && /^Q[1-4]$/.test(entry[0]) ? entry[0] : 'NA']++;
      }
      tr.classList.toggle('sl-flag', !!cat);
      tr.classList.toggle('sl-hidden', !!cat && cfg.hide);
    }

    const sum = (a) => a.reduce((x, y) => x + y, 0);
    const i10 = (a) => a.filter((c) => c >= 10).length;
    const num = (n) => n.toLocaleString(lang);
    const nExcluded = all.length - clean.length;
    const more = $('gsc_bpf_more');
    const partial = more && !more.disabled;

    // Trust-index = 100 x (share of papers not excluded) x (h-index without excluded / h-index of all papers)
    const hAll = SC.hIndex(all), hClean = SC.hIndex(clean);
    const trust = all.length ? Math.round(100 * (clean.length / all.length) * (hAll ? hClean / hAll : 1)) : null;
    const trustClass = trust === null ? '' : trust >= 80 ? 'sl-t-hi' : trust >= 60 ? 'sl-t-mid' : 'sl-t-lo';

    // Pie chart: all years or one year
    const years = [...new Set(recs.map((r) => r.year).filter(Boolean))].sort((a, b) => b - a);
    if (selYear && !years.includes(selYear)) selYear = 0;
    const scope = selYear ? recs.filter((r) => r.year === selYear) : recs;
    const count = {};
    for (const r of scope) { const k = r.cat || 'clean'; count[k] = (count[k] || 0) + 1; }
    const keys = Object.keys(COLORS).filter((k) => count[k]);
    let acc = 0;
    const stops = keys.map((k) => {
      const from = acc;
      acc += (100 * count[k]) / scope.length;
      return `${COLORS[k]} ${from.toFixed(2)}% ${acc.toFixed(2)}%`;
    });
    const nBad = scope.length - (count.clean || 0);
    const pctBad = scope.length ? Math.round((100 * nBad) / scope.length) : 0;

    const pie = `<div class="sl-pie-box">
      <select id="sl-year"><option value="0">${esc(t('allYears'))}</option>${years.map((y) =>
        `<option value="${y}" ${y === selYear ? 'selected' : ''}>${y}</option>`).join('')}</select>
      <div class="sl-pie-row">
        <div class="sl-pie" style="background:${scope.length ? `conic-gradient(${stops.join(',')})` : '#ececec'}"></div>
        <div class="sl-legend">
          <div class="sl-pct">${pctBad}%</div>
          <div>${esc(t('inFlagged'))}<br>(${esc(t('nOfN', { a: nBad, b: scope.length }))})</div>
          ${keys.map((k) => `<div><i style="background:${COLORS[k]}"></i>${esc(k === 'clean' ? t('clean') : label(k))} ${count[k]}</div>`).join('')}
        </div>
      </div>
    </div>`;

    let html = '<div class="sl-flex"><div class="sl-main">';
    if (sjr && clean.length) {
      html += `<div class="sl-bar" title="${esc(t('quartiles'))}">` + ['Q1', 'Q2', 'Q3', 'Q4', 'NA'].map((q) => {
        const n = quart[q];
        if (!n) return '';
        return `<div class="sl-seg sl-${q}" style="flex:${n}"><b>${q}</b><span>${Math.round((100 * n) / clean.length)}% <i>${n}</i></span></div>`;
      }).join('') + '</div>';
    }
    html += `<table class="sl-metrics">
      <tr><th></th><th>${esc(t('colPapers'))}</th><th>${esc(t('colCites'))}</th><th>${esc(t('colH'))}</th><th>${esc(t('colI10'))}</th><th title="${esc(t('trustTip'))}">Trust-index</th></tr>
      <tr><td>${esc(t('rowAll'))}</td><td>${num(all.length)}</td><td>${num(sum(all))}</td><td>${hAll}</td><td>${i10(all)}</td><td>—</td></tr>
      <tr class="sl-clean"><td>${esc(t('rowClean'))}</td><td>${num(clean.length)}</td><td>${num(sum(clean))}</td><td>${hClean}</td><td>${i10(clean)}</td>
        <td><span class="sl-trust ${trustClass}" title="${esc(t('trustTip'))}">${trust === null ? '—' : trust + ' / 100'}</span></td></tr>
    </table>`;
    html += '<div class="sl-note">';
    html += nExcluded
      ? esc(t('excludedN', { n: nExcluded })) + ' ' + Object.keys(excluded).map((k) => `${esc(label(k))} ${excluded[k]}`).join(' · ')
      : esc(t('noneExcluded'));
    html += ' — ' + esc(t('computedOn', { n: all.length }));
    if (loadingAll) html += ` (${esc(t('loadingAll'))})`;
    else if (partial) html += ` (<a href="#" id="sl-loadall">${esc(t('loadAll'))}</a>)`;
    html += '</div></div>' + pie + '</div>';
    $('sl-out').innerHTML = html;
  }

  // ---------- Start ----------
  let timer;
  new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(update, 150); }).observe(tbody, { childList: true });

  // Language changed from the toolbar popup
  if (chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      const next = area === 'sync' && changes.slCfg && changes.slCfg.newValue;
      if (next && next.lang && next.lang !== cfg.lang) { cfg.lang = next.lang; renderShell(); update(); }
    });
  }

  chrome.storage.sync.get('slCfg', (a) => {
    const stored = (a && a.slCfg) || {};
    Object.assign(cfg.cats, stored.cats || {});
    cfg.hide = !!stored.hide;
    cfg.autoLoad = stored.autoLoad !== false;
    cfg.custom = stored.custom || '';
    cfg.lang = stored.lang || 'auto';
    custom = SC.parseCustom(cfg.custom);
    chrome.storage.local.get('slSjr', (b) => {
      sjr = (b && b.slSjr) || null;
      renderShell();
      update();
      if (cfg.autoLoad) loadAll();
    });
  });
})();
