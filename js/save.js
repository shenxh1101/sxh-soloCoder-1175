window.SaveSystem = {
  saveToLocal() {
    const state = window.GameState;
    const saveData = {
      day: state.day,
      cash: state.cash,
      shopLevel: state.shopLevel,
      shopName: state.shopName,
      reputation: state.reputation,
      inventory: JSON.parse(JSON.stringify(state.inventory)),
      employees: JSON.parse(JSON.stringify(state.employees)),
      recipes: JSON.parse(JSON.stringify(state.recipes)),
      hiddenRecipes: state.hiddenRecipes,
      labHistory: state.labHistory.slice(0, 20),
      loans: JSON.parse(JSON.stringify(state.loans)),
      financeHistory: state.financeHistory,
      activeEvents: state.activeEvents,
      dailyRevenue: state.dailyRevenue,
      dailyCost: state.dailyCost,
      dailyCustomers: state.dailyCustomers,
      customerSatisfaction: state.customerSatisfaction,
      dayProcessed: state.dayProcessed,
      gameOver: state.gameOver,
      gameOverReason: state.gameOverReason
    };

    try {
      localStorage.setItem('boba_tea_save', JSON.stringify(saveData));
      return true;
    } catch (e) {
      return false;
    }
  },

  loadFromLocal() {
    try {
      const raw = localStorage.getItem('boba_tea_save');
      if (!raw) return false;

      const data = JSON.parse(raw);
      const state = window.GameState;

      state.day = data.day;
      state.cash = data.cash;
      state.shopLevel = data.shopLevel || 1;
      state.shopName = data.shopName || '我的奶茶店';
      state.reputation = data.reputation || 50;
      state.dailyRevenue = data.dailyRevenue || 0;
      state.dailyCost = data.dailyCost || 0;
      state.dailyCustomers = data.dailyCustomers || 0;
      state.customerSatisfaction = data.customerSatisfaction || 70;
      state.dayProcessed = data.dayProcessed !== undefined ? data.dayProcessed : false;
      state.gameOver = data.gameOver || false;
      state.gameOverReason = data.gameOverReason || '';

      if (data.inventory) {
        for (const key in data.inventory) {
          if (state.inventory[key]) {
            state.inventory[key].amount = data.inventory[key].amount;
            state.inventory[key].price = data.inventory[key].price;
          }
        }
      }

      if (data.employees) state.employees = data.employees;
      if (data.recipes) state.recipes = data.recipes;
      if (data.loans) state.loans = data.loans;
      if (data.financeHistory) state.financeHistory = data.financeHistory;
      if (data.activeEvents) state.activeEvents = data.activeEvents;
      if (data.labHistory) state.labHistory = data.labHistory;

      return true;
    } catch (e) {
      return false;
    }
  },

  exportToJSON() {
    const state = window.GameState;
    const saveData = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      data: {
        day: state.day,
        cash: state.cash,
        shopLevel: state.shopLevel,
        shopName: state.shopName,
        reputation: state.reputation,
        inventory: JSON.parse(JSON.stringify(state.inventory)),
        employees: JSON.parse(JSON.stringify(state.employees)),
        recipes: JSON.parse(JSON.stringify(state.recipes)),
        loans: JSON.parse(JSON.stringify(state.loans)),
        financeHistory: state.financeHistory,
        labHistory: state.labHistory,
        customerSatisfaction: state.customerSatisfaction,
        dailyCustomers: state.dailyCustomers,
        gameOver: state.gameOver
      }
    };

    const blob = new Blob([JSON.stringify(saveData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'boba_tea_save_' + state.shopName + '_day' + state.day + '.json';
    a.click();
    URL.revokeObjectURL(url);

    return true;
  },

  importFromJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const saveData = JSON.parse(e.target.result);
          const data = saveData.data || saveData;

          if (!data.day || !data.inventory) {
            reject(new Error('无效的存档文件格式'));
            return;
          }

          const state = window.GameState;
          state.day = data.day || 1;
          state.cash = data.cash || 5000;
          state.shopLevel = data.shopLevel || 1;
          state.shopName = data.shopName || '我的奶茶店';
          state.reputation = data.reputation || 50;
          state.dailyRevenue = data.dailyRevenue || 0;
          state.dailyCost = data.dailyCost || 0;
          state.dailyCustomers = data.dailyCustomers || 0;
          state.customerSatisfaction = data.customerSatisfaction || 70;
          state.dayProcessed = false;
          state.gameOver = data.gameOver || false;
          state.gameOverReason = data.gameOverReason || '';

          if (data.inventory) {
            for (const key in data.inventory) {
              if (state.inventory[key]) {
                state.inventory[key].amount = data.inventory[key].amount || 0;
                state.inventory[key].price = data.inventory[key].price || state.basePrices[key];
              }
            }
          }

          if (data.employees && data.employees.length > 0) state.employees = data.employees;
          if (data.recipes) state.recipes = data.recipes;
          if (data.loans) state.loans = data.loans;
          if (data.financeHistory) state.financeHistory = data.financeHistory;
          if (data.labHistory) state.labHistory = data.labHistory;
          if (data.activeEvents) state.activeEvents = data.activeEvents;
          state.dailyCustomers = state.customerSatisfaction > 0 ?
            window.CustomerSystem.calculateDailyCustomers() : 0;

          resolve(true);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsText(file);
    });
  }
};