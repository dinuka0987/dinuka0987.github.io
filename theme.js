'use strict';

(() => {
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const storageKey = 'portfolio.theme';
  let selected;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') selected = saved;
  } catch {
    // The toggle still works for the current page when storage is unavailable.
  }

  function applyTheme() {
    const dark = selected ? selected === 'dark' : preference.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#11101c' : '#f8f8ff');
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.hidden = false;
    });
  }

  applyTheme();
  preference.addEventListener('change', () => { if (!selected) applyTheme(); });
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    selected = event.newValue === 'dark' || event.newValue === 'light' ? event.newValue : undefined;
    applyTheme();
  });

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.addEventListener('click', () => {
        selected = root.dataset.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem(storageKey, selected); } catch { /* Storage is optional. */ }
        applyTheme();
      });
    });
  });
})();
