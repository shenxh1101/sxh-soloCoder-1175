window.ShopSystem = {
  getUpgradeCost() {
    const state = window.GameState;
    if (state.shopLevel >= 5) return -1;
    return window.UPGRADE_COSTS[state.shopLevel];
  },

  upgrade() {
    const state = window.GameState;
    if (state.shopLevel >= 5) return { success: false, error: '已达最高等级！' };

    const cost = this.getUpgradeCost();
    if (state.cash < cost) return { success: false, error: '资金不足，升级需要¥' + cost };

    state.cash -= cost;
    state.shopLevel++;
    state.reputation = Math.min(100, state.reputation + 5);
    state.dailyCustomers = window.CustomerSystem.calculateDailyCustomers();

    return { success: true, newLevel: state.shopLevel, cost: cost };
  },

  getShopLevelBonus() {
    return (window.GameState.shopLevel - 1) * 10;
  }
};