window.EmployeeSystem = {
  hire(role) {
    const state = window.GameState;
    const hireCost = 300;
    if (state.cash < hireCost) return { success: false, error: '资金不足，招聘需要¥' + hireCost };

    const name = window.EMP_NAMES[Math.floor(Math.random() * window.EMP_NAMES.length)];
    const avatars = window.EMP_AVATARS[role];
    const avatar = avatars[Math.floor(Math.random() * avatars.length)];

    const baseSalaries = { manager: 100, brewer: 80, cashier: 70 };

    const emp = {
      id: 'emp_' + Date.now(),
      name: name,
      role: role,
      level: 1,
      exp: 0,
      salary: baseSalaries[role],
      efficiency: 0.74,
      avatar: avatar
    };

    state.cash -= hireCost;
    state.employees.push(emp);
    return { success: true, employee: emp };
  },

  fire(empId) {
    const state = window.GameState;
    const idx = state.employees.findIndex(e => e.id === empId);
    if (idx === -1) return { success: false, error: '员工不存在' };

    const emp = state.employees[idx];
    const severancePay = emp.salary * emp.level * 2;

    if (state.cash < severancePay) return { success: false, error: '资金不足，遣散费需要¥' + severancePay };

    state.cash -= severancePay;
    state.employees.splice(idx, 1);
    return { success: true, name: emp.name, cost: severancePay };
  },

  gainExp() {
    const state = window.GameState;
    const customersToday = state.dailyCustomers;
    if (customersToday <= 0) return;

    for (const emp of state.employees) {
      emp.exp += customersToday;
      const expNeeded = emp.level * 50;
      while (emp.exp >= expNeeded && emp.level < 10) {
        emp.exp -= expNeeded;
        emp.level++;
        emp.efficiency = Math.round((0.6 + emp.level * 0.14) * 100) / 100;
        emp.salary = Math.round(emp.salary * (1 + emp.level * 0.15));

        window.UIManager.toast('🎉 ' + emp.name + '升级到Lv.' + emp.level + '！效率提升至' + emp.efficiency);
      }
    }
  },

  getTotalSalary() {
    return window.GameState.employees.reduce((sum, e) => sum + e.salary, 0);
  },

  getAvgEfficiency() {
    const emps = window.GameState.employees;
    if (emps.length === 0) return 0.5;
    return emps.reduce((sum, e) => sum + e.efficiency, 0) / emps.length;
  },

  getManagerLevel() {
    const mgr = window.GameState.employees.find(e => e.role === 'manager');
    return mgr ? mgr.level : 0;
  },

  getBrewerEfficiency() {
    const brewer = window.GameState.employees.find(e => e.role === 'brewer');
    return brewer ? brewer.efficiency : 0.5;
  },

  getCashierEfficiency() {
    const cashier = window.GameState.employees.find(e => e.role === 'cashier');
    return cashier ? cashier.efficiency : 0.5;
  }
};