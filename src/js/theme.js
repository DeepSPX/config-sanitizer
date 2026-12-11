// 提前应用主题，避免闪烁（在 <head> 中以普通脚本同步加载）
(function () {
  try {
    var m = localStorage.getItem('cs-theme') || 'auto';
    var dark = m === 'dark' || (m === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
