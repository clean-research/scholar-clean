// Toolbar popup: short help, language choice and links to the source databases.
(() => {
  const I18N = globalThis.ScholarCleanI18n;
  const $ = (id) => document.getElementById(id);
  let cfg = { lang: 'auto' };

  function render() {
    const lang = I18N.resolve(cfg.lang);
    const t = I18N.make(lang);
    document.documentElement.lang = lang;
    $('version').textContent = 'v' + chrome.runtime.getManifest().version;
    $('subtitle').textContent = t('subtitle');
    $('hint').textContent = t('popupHint');
    $('lang-label').textContent = t('language');
    $('sources-title').textContent = t('sources');
    $('disclaimer').textContent = t('disclaimer');

    const select = $('lang');
    select.textContent = '';
    for (const [code, name] of [['auto', t('auto')]].concat(Object.entries(I18N.NAMES))) {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = name;
      option.selected = cfg.lang === code;
      select.appendChild(option);
    }

    const list = $('sources');
    list.textContent = '';
    for (const s of I18N.SOURCES) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = s.name;
      li.appendChild(a);
      if (s.tag) {
        const tag = document.createElement('i');
        tag.textContent = ' (' + t(s.tag) + ')';
        li.appendChild(tag);
      }
      list.appendChild(li);
    }
  }

  $('lang').addEventListener('change', (e) => {
    cfg.lang = e.target.value;
    chrome.storage.sync.set({ slCfg: cfg });
    render();
  });

  chrome.storage.sync.get('slCfg', (a) => {
    cfg = Object.assign({ lang: 'auto' }, (a && a.slCfg) || {});
    render();
  });
})();
