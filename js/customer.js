window.CustomerSystem = {
  calculateDailyCustomers() {
    const state = window.GameState;

    const baseCustomers = 20 + (state.shopLevel - 1) * 10;
    const popularityFactor = 1 + (state.reputation - 50) / 100;
    const satisfactionFactor = state.customerSatisfaction > 80 ? 1.1 :
                                state.customerSatisfaction < 60 ? 0.8 : 1.0;

    let eventFactor = 1;
    for (const evt of state.activeEvents) {
      if (evt.type === 'customer_mult') {
        eventFactor *= evt.multiplier;
      }
    }

    const total = Math.round(baseCustomers * popularityFactor * satisfactionFactor * eventFactor);
    return Math.max(1, total);
  },

  simulateSales() {
    const state = window.GameState;
    const activeRecipes = state.recipes.filter(r => r.active && r.discovered);
    if (activeRecipes.length === 0) return { revenue: 0, materialCost: 0, totalSold: 0 };

    activeRecipes.forEach(r => r.todaySold = 0);

    const totalCustomers = state.dailyCustomers;

    let demandMultiplier = 1;
    for (const evt of state.activeEvents) {
      if (evt.type === 'demand_mult') demandMultiplier *= evt.multiplier;
    }

    let totalDemandScore = 0;
    const scores = [];
    for (const r of activeRecipes) {
      const score = r.popularity * (1 / Math.sqrt(Math.max(1, r.price))) * demandMultiplier;
      scores.push({ recipe: r, score: score });
      totalDemandScore += score;
    }

    if (totalDemandScore <= 0) return { revenue: 0, materialCost: 0, totalSold: 0 };

    const avgEfficiency = window.EmployeeSystem.getAvgEfficiency();
    const maxCustomersServed = Math.round(totalCustomers * Math.min(avgEfficiency, 2));
    const served = Math.min(totalCustomers, maxCustomersServed);

    let totalRevenue = 0;
    let totalMaterialCost = 0;
    let totalSold = 0;

    const perDrinkMaterialCost = 2;
    const efficiencyPenalty = state.activeEvents.find(e => e.type === 'efficiency_penalty');
    const effectiveEfficiency = efficiencyPenalty ? avgEfficiency * (1 - efficiencyPenalty.penalty) : avgEfficiency;

    for (const s of scores) {
      const sold = Math.round((s.score / totalDemandScore) * served);
      const materialForDrink = perDrinkMaterialCost * (0.8 + effectiveEfficiency * 0.2);

      s.recipe.todaySold = sold;
      totalSold += sold;

      const drinkRevenue = sold * s.recipe.price;
      totalRevenue += drinkRevenue;

      const drinkCost = Math.round(sold * materialForDrink);
      totalMaterialCost += drinkCost;
    }

    const actualSold = Math.min(totalSold, served);
    return {
      revenue: Math.round(totalRevenue),
      materialCost: Math.round(totalMaterialCost),
      totalSold: actualSold,
      efficiency: effectiveEfficiency
    };
  },

  updateSatisfaction() {
    const state = window.GameState;
    const managerLevel = window.EmployeeSystem.getManagerLevel();
    const avgEfficiency = window.EmployeeSystem.getAvgEfficiency();

    const qualityScore = state.recipes.filter(r => r.active && r.discovered)
      .reduce((sum, r) => sum + r.popularity, 0) /
      Math.max(1, state.recipes.filter(r => r.active && r.discovered).length);

    const waitScore = Math.min(100, avgEfficiency * 50);
    const serviceScore = Math.min(100, managerLevel * 10 + 40);

    const newSatisfaction = Math.round(qualityScore * 0.4 + waitScore * 0.3 + serviceScore * 0.3);

    state.customerSatisfaction = Math.round(state.customerSatisfaction * 0.7 + newSatisfaction * 0.3);
    state.customerSatisfaction = Math.max(0, Math.min(100, state.customerSatisfaction));
  }
};