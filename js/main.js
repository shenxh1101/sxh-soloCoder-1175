window.addEventListener('DOMContentLoaded', () => {
  const hasSave = window.SaveSystem.loadFromLocal();

  window.GameState.dailyCustomers = window.CustomerSystem.calculateDailyCustomers();

  window.UIManager.init();
  window.UIManager.refreshAll();

  if (hasSave) {
    window.UIManager.toast('📂 已加载存档 - 第' + window.GameState.day + '天', 'info');
  }

  setInterval(() => {
    window.SaveSystem.saveToLocal();
  }, 30000);
});