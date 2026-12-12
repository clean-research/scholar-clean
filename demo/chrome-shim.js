// Minimal stand-in for the chrome.* APIs the extension uses, so demo/index.html works as a plain web page.
// Settings are kept in localStorage. The quartiles below are illustrative values for the demo only.
(() => {
  const DEMO_SJR = {
    'nature communications': ['Q1', ''], 'ieee access': ['Q1', ''], 'scientometrics': ['Q1', ''],
    'computers in human behavior': ['Q1', ''], 'expert systems with applications': ['Q1', ''],
    'journal of cleaner production': ['Q1', ''], 'plos one': ['Q1', ''],
    'lecture notes in computer science': ['Q2', ''], 'frontiers in psychology': ['Q2', 'frontiers'],
    'sensors': ['Q1', 'mdpi'], 'sustainability': ['Q1', 'mdpi'], 'electronics': ['Q2', 'mdpi'],
    'applied sciences': ['Q2', 'mdpi'], 'water': ['Q1', 'mdpi'],
    'mathematical problems in engineering': ['Q3', 'hindawi'],
  };
  const area = (prefix, defaults) => ({
    get(key, cb) {
      const raw = localStorage.getItem(prefix + key);
      cb({ [key]: raw === null ? defaults[key] : JSON.parse(raw) });
    },
    set(items) { for (const k in items) localStorage.setItem(prefix + k, JSON.stringify(items[k])); },
    remove(key) { localStorage.setItem(prefix + key, 'null'); },
  });
  window.chrome = window.chrome || {};
  window.chrome.storage = {
    sync: area('scholar-clean-demo:sync:', {}),
    local: area('scholar-clean-demo:local:', { slSjr: DEMO_SJR }),
  };
  window.chrome.runtime = window.chrome.runtime || { getManifest: () => ({ version: 'demo' }) };
})();
