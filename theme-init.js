// Synchronous Zero-FOUC Theme Initializer & Safe Fallback Handler
(function () {
  var THEME_KEY = 'portfolio-theme';
  var saved = null;

  try {
    saved = window.localStorage.getItem(THEME_KEY);
  } catch (e) {
    saved = null;
  }

  var systemDark = false;
  try {
    systemDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  } catch (e) {
    systemDark = false;
  }

  var isDark = saved === 'dark' || (saved !== 'light' && systemDark);
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  // Pre-declare global toggleTheme so clicks before DOM ready never throw ReferenceError
  window.toggleTheme = function () {
    var currentDark = document.documentElement.classList.contains('dark');
    var next = currentDark ? 'light' : 'dark';
    if (typeof window.applyTheme === 'function') {
      window.applyTheme(next);
    } else {
      if (next === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
    }
  };
})();
