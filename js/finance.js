window.FinanceSystem = {
  processDay() {
    const state = window.GameState;

    const dailyRate = 0.005;
    let totalInterest = 0;
    for (const loan of state.loans) {
      const interest = Math.round(loan.remaining * dailyRate);
      totalInterest += interest;
      state.cash -= interest;
    }

    if (state.cash < 0 && state.loans.length === 0) {
      state.gameOver = true;
      state.gameOverReason = '现金枯竭，店铺破产！';
      return;
    }

    const salaryCost = window.EmployeeSystem.getTotalSalary();
    state.cash -= salaryCost;

    if (state.cash < 0 && state.loans.length === 0) {
      state.gameOver = true;
      state.gameOverReason = '无法支付员工工资，店铺破产！';
      return;
    }

    const salesResult = window.CustomerSystem.simulateSales();
    state.dailyRevenue = salesResult.revenue;
    state.dailyCost = salesResult.materialCost + salaryCost + totalInterest;
    state.cash += salesResult.revenue;

    if (state.cash < 0) {
      state.gameOver = true;
      state.gameOverReason = '持续亏损，店铺破产！';
      return;
    }

    const netProfit = state.dailyRevenue - state.dailyCost;
    const financeRecord = {
      day: state.day,
      revenue: state.dailyRevenue,
      materialCost: salesResult.materialCost,
      salaryCost: salaryCost,
      interestCost: totalInterest,
      netProfit: netProfit
    };

    state.financeHistory.push(financeRecord);
    if (state.financeHistory.length > 30) state.financeHistory.shift();

    window.CustomerSystem.updateSatisfaction();
    window.EmployeeSystem.gainExp();

    if (salesResult.totalSold > 0) {
      for (const r of state.recipes) {
        if (r.todaySold > 0) {
          r.totalSold += r.todaySold;
          r.popularity = Math.min(100, Math.round(r.popularity + r.todaySold * 0.1));
        } else if (r.active && r.discovered) {
          r.popularity = Math.max(10, Math.round(r.popularity - 1));
        }
      }
    }

    if (state.reputation < 40) {
      state.reputation = Math.max(0, state.reputation - 1);
    } else if (netProfit > 0) {
      state.reputation = Math.min(100, state.reputation + 1);
    }

    window.EventSystem.tickActiveEvents();
    state.dayProcessed = true;
  },

  newDay() {
    const state = window.GameState;
    state.day++;
    state.dailyRevenue = 0;
    state.dailyCost = 0;
    state.dailyCustomers = state.customerSatisfaction > 0 ?
      window.CustomerSystem.calculateDailyCustomers() : 0;
    state.employeeExpToday = 0;
    state.dayProcessed = false;

    for (const r of state.recipes) r.todaySold = 0;
  },

  takeLoan(amount) {
    const state = window.GameState;
    if (amount < 1000 || amount > 50000) return { success: false, error: '贷款金额需在1000-50000之间' };

    const dailyRate = 0.005;
    const dailyInterest = Math.round(amount * dailyRate);

    const loan = {
      id: 'loan_' + Date.now(),
      amount: amount,
      remaining: amount,
      dailyInterest: dailyInterest,
      day: state.day
    };

    state.loans.push(loan);
    state.cash += amount;

    return { success: true, loan: loan };
  },

  repayLoan(loanId, amount) {
    const state = window.GameState;
    const loan = state.loans.find(l => l.id === loanId);
    if (!loan) return { success: false, error: '贷款记录不存在' };

    if (amount > state.cash) return { success: false, error: '资金不足' };
    if (amount > loan.remaining) amount = loan.remaining;

    state.cash -= amount;
    loan.remaining -= amount;

    if (loan.remaining <= 0) {
      state.loans = state.loans.filter(l => l.id !== loanId);
    }

    return { success: true, repaid: amount, remaining: loan.remaining };
  },

  getTotalDebt() {
    return window.GameState.loans.reduce((sum, l) => sum + l.remaining, 0);
  }
};