window.UIManager = {
  currentPage: 'dashboard',

  init() {
    this.setupNav();
    this.setupEventListeners();
    this.switchPage('dashboard');
    this.refreshAll();
    window.ChartSystem.drawFinanceChart('finance-chart');
  },

  setupNav() {
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;
        if (page) this.switchPage(page);
      });
    });
  },

  setupEventListeners() {
    const nextDayBtn = document.getElementById('btn-next-day');
    if (nextDayBtn) {
      nextDayBtn.addEventListener('click', () => this.handleNextDay());
    }

    const buyTea = document.getElementById('btn-buy-tea');
    const buyMilk = document.getElementById('btn-buy-milk');
    const buyPearl = document.getElementById('btn-buy-pearl');
    const buySyrup = document.getElementById('btn-buy-syrup');
    if (buyTea) buyTea.addEventListener('click', () => this.buyIngredient('tea', 10));
    if (buyMilk) buyMilk.addEventListener('click', () => this.buyIngredient('milk', 10));
    if (buyPearl) buyPearl.addEventListener('click', () => this.buyIngredient('pearl', 10));
    if (buySyrup) buySyrup.addEventListener('click', () => this.buyIngredient('syrup', 10));

    const hireManager = document.getElementById('btn-hire-manager');
    const hireBrewer = document.getElementById('btn-hire-brewer');
    const hireCashier = document.getElementById('btn-hire-cashier');
    if (hireManager) hireManager.addEventListener('click', () => this.hireEmployee('manager'));
    if (hireBrewer) hireBrewer.addEventListener('click', () => this.hireEmployee('brewer'));
    if (hireCashier) hireCashier.addEventListener('click', () => this.hireEmployee('cashier'));

    const brewBtn = document.getElementById('btn-brew');
    if (brewBtn) brewBtn.addEventListener('click', () => this.attemptBrew());

    const loanBtn = document.getElementById('btn-take-loan');
    if (loanBtn) loanBtn.addEventListener('click', () => this.takeLoan());

    const repayBtn = document.getElementById('btn-repay-loan');
    if (repayBtn) repayBtn.addEventListener('click', () => this.repayLoan());

    const upgradeBtn = document.getElementById('btn-upgrade');
    if (upgradeBtn) upgradeBtn.addEventListener('click', () => this.upgradeShop());

    const exportBtn = document.getElementById('btn-export');
    if (exportBtn) exportBtn.addEventListener('click', () => {
      window.SaveSystem.exportToJSON();
      this.toast('存档已导出！');
    });

    const importBtn = document.getElementById('btn-import');
    if (importBtn) importBtn.addEventListener('click', () => {
      const input = document.getElementById('import-file');
      if (input) input.click();
    });

    const importFile = document.getElementById('import-file');
    if (importFile) {
      importFile.addEventListener('change', async (e) => {
        if (e.target.files[0]) {
          try {
            await window.SaveSystem.importFromJSON(e.target.files[0]);
            this.refreshAll();
            window.SaveSystem.saveToLocal();
            this.toast('存档加载成功！');
          } catch (err) {
            this.toast('加载失败：' + err.message, 'error');
          }
          e.target.value = '';
        }
      });
    }

    const resetBtn = document.getElementById('btn-reset');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      if (confirm('确定要重置游戏吗？所有进度将丢失！')) {
        this.resetGame();
      }
    });

    document.querySelectorAll('.lab-slider').forEach(slider => {
      slider.addEventListener('input', () => this.updateLabRatios());
    });
  },

  switchPage(page) {
    this.currentPage = page;
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const pageEl = document.getElementById('page-' + page);
    if (pageEl) pageEl.classList.add('active');

    document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
    const navLink = document.querySelector('.nav-links a[data-page="' + page + '"]');
    if (navLink) navLink.classList.add('active');

    this.refreshPage(page);

    setTimeout(() => {
      if (page === 'finance') {
        window.ChartSystem.drawFinanceChart('finance-chart');
      }
    }, 100);
  },

  refreshPage(page) {
    switch (page) {
      case 'dashboard': this.renderDashboard(); break;
      case 'inventory': this.renderInventory(); break;
      case 'employees': this.renderEmployees(); break;
      case 'lab': this.renderLab(); break;
      case 'menu': this.renderMenu(); break;
      case 'finance': this.renderFinance(); break;
      case 'loan': this.renderLoan(); break;
      case 'upgrade': this.renderUpgrade(); break;
    }
  },

  refreshAll() {
    this.updateHeaderStats();
    this.refreshPage(this.currentPage);
  },

  updateHeaderStats() {
    const state = window.GameState;
    const cashEl = document.getElementById('stat-cash');
    const dayEl = document.getElementById('stat-day');
    const repEl = document.getElementById('stat-reputation');
    const satEl = document.getElementById('stat-satisfaction');

    if (cashEl) cashEl.textContent = '¥' + state.cash.toLocaleString();
    if (dayEl) dayEl.textContent = state.day;
    if (repEl) repEl.textContent = state.reputation + '/100';
    if (satEl) satEl.textContent = state.customerSatisfaction + '%';
  },

  renderDashboard() {
    const state = window.GameState;

    const statsHtml = `
      <div class="card">
        <div class="flex-between mb-16">
          <div>
            <h3 style="font-size:18px;">${state.shopName} 🏪</h3>
            <span class="text-muted" style="font-size:13px;">第 ${state.day} 天 · 等级 Lv.${state.shopLevel} · 声望 ${state.reputation}</span>
          </div>
          <span class="badge badge-primary">${state.shopLevel >= 5 ? '✨ 满级' : 'Lv.' + state.shopLevel}</span>
        </div>
        <div class="grid-4">
          <div class="stat-card">
            <div class="stat-icon">💰</div>
            <div class="stat-value">¥${state.cash.toLocaleString()}</div>
            <div class="stat-label">现金余额</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-value">${state.dailyCustomers}</div>
            <div class="stat-label">预计今日客流</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">😊</div>
            <div class="stat-value">${state.customerSatisfaction}%</div>
            <div class="stat-label">顾客满意度</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⭐</div>
            <div class="stat-value">${state.reputation}</div>
            <div class="stat-label">店铺声望</div>
          </div>
        </div>
      </div>
    `;

    const activeRecipes = state.recipes.filter(r => r.active && r.discovered);
    const recipeSold = activeRecipes.map(r => {
      const actualSold = state.dayProcessed ? r.todaySold : Math.round(r.popularity * state.dailyCustomers / 200);
      return { name: r.name, sold: state.dayProcessed ? r.todaySold : actualSold, emoji: r.emoji };
    }).sort((a, b) => b.sold - a.sold);

    const maxSold = Math.max(1, ...recipeSold.map(r => r.sold));

    const drinksHtml = recipeSold.length > 0 ? recipeSold.map(r => `
      <div class="flex-between mb-8" style="align-items:center;">
        <span style="font-size:14px;">${r.emoji} ${r.name}</span>
        <div style="flex:1;margin:0 12px;">
          <div class="progress-bar">
            <div class="progress-fill primary" style="width:${(r.sold / maxSold) * 100}%;"></div>
          </div>
        </div>
        <span style="font-weight:700;font-size:13px;min-width:36px;text-align:right;">${r.sold}杯</span>
      </div>
    `).join('') : '<p class="text-muted text-center">暂无已上架饮品</p>';

    const eventsHtml = state.activeEvents.length > 0 ? state.activeEvents.map(e => `
      <div class="alert alert-warning" style="margin-bottom:6px;">
        ⚡ ${e.title || e.id} - 剩余 ${e.remainingDays} 天
      </div>
    `).join('') : '<p class="text-muted text-center">暂无活跃事件</p>';

    document.getElementById('dashboard-stats').innerHTML = statsHtml;
    document.getElementById('dashboard-drinks').innerHTML = drinksHtml;
    document.getElementById('dashboard-events').innerHTML = eventsHtml;
    document.getElementById('dashboard-actions').innerHTML = this.getActionButtons();

    this.updateHeaderStats();
  },

  getActionButtons() {
    const state = window.GameState;
    return `
      <div class="flex-between">
        <button class="btn btn-primary btn-lg" id="btn-next-day" ${state.gameOver ? 'disabled' : ''}>
          ➡️ 进入下一天
        </button>
        ${state.activeEvents.length > 0 ? '<span class="event-dot" style="margin-left:8px;" title="有活跃事件"></span>' : ''}
      </div>
      <div class="grid-4 mt-16">
        <div class="stat-card" style="cursor:pointer;" onclick="window.UIManager.switchPage('inventory')">
          <div class="stat-icon">🛒</div>
          <div class="stat-label">采购原料</div>
        </div>
        <div class="stat-card" style="cursor:pointer;" onclick="window.UIManager.switchPage('lab')">
          <div class="stat-icon">🧪</div>
          <div class="stat-label">配方实验室</div>
        </div>
        <div class="stat-card" style="cursor:pointer;" onclick="window.UIManager.switchPage('employees')">
          <div class="stat-icon">👥</div>
          <div class="stat-label">员工管理</div>
        </div>
        <div class="stat-card" style="cursor:pointer;" onclick="window.UIManager.switchPage('finance')">
          <div class="stat-icon">📊</div>
          <div class="stat-label">财务报表</div>
        </div>
      </div>
    `;
  },

  renderInventory() {
    const state = window.GameState;
    const items = [];
    for (const key in state.inventory) {
      const item = state.inventory[key];
      items.push({ key, ...item });
    }

    const html = items.map(item => `
      <div class="card text-center">
        <div style="font-size:40px;margin-bottom:8px;">${item.emoji}</div>
        <h4 style="margin-bottom:4px;">${item.name}</h4>
        <div style="font-size:24px;font-weight:800;color:var(--text);">${Math.floor(item.amount)}</div>
        <div class="text-muted" style="font-size:12px;">库存量</div>
        <div style="margin:4px 0;font-size:13px;">单价：<b>¥${item.price}</b></div>
        <div class="flex-between mt-12">
          <button class="btn btn-outline btn-sm" style="border:2px solid var(--border);background:#FFF;" onclick="window.UIManager.buyIngredient('${item.key}', 1)">
            +1
          </button>
          <button class="btn btn-primary btn-sm" onclick="window.UIManager.buyIngredient('${item.key}', 5)">
            +5 (¥${item.price * 5})
          </button>
          <button class="btn btn-accent btn-sm" onclick="window.UIManager.buyIngredient('${item.key}', 10)">
            +10 (¥${item.price * 10})
          </button>
        </div>
        ${state.activeEvents.find(e => e.type === 'price_mult' && e.ingredient === item.key && e.multiplier > 1) ?
          '<div class="mt-8"><span class="badge badge-accent">⚠ 价格上涨</span></div>' : ''}
        ${state.activeEvents.find(e => e.type === 'price_discount' && e.ingredient === item.key) ?
          '<div class="mt-8"><span class="badge badge-success">🎉 特价中</span></div>' : ''}
      </div>
    `).join('');

    document.getElementById('inventory-grid').innerHTML = html;
  },

  buyIngredient(ingredient, quantity) {
    const state = window.GameState;
    const item = state.inventory[ingredient];
    if (!item) return;

    const cost = item.price * quantity;
    if (state.cash < cost) {
      this.toast('资金不足！需要¥' + cost, 'error');
      return;
    }

    state.cash -= cost;
    item.amount += quantity;
    this.refreshAll();
    window.SaveSystem.saveToLocal();
    this.toast(`已采购 ${quantity} 份${item.name}，花费 ¥${cost}`, 'success');
  },

  renderEmployees() {
    const state = window.GameState;
    const roleLabels = { manager: '店长', brewer: '调茶师', cashier: '收银员' };
    const roleIcons = { manager: '🏪', brewer: '🍳', cashier: '💳' };

    const hasAllRoles = (role) => {
      return state.employees.filter(e => e.role === role).length;
    };

    const html = state.employees.map(emp => {
      const expNeeded = emp.level * 50;
      const progress = Math.round((emp.exp / expNeeded) * 100);
      const lvClass = emp.level <= 3 ? 'lv-1-3' : emp.level <= 6 ? 'lv-4-6' : emp.level <= 9 ? 'lv-7-9' : 'lv-10';

      return `
      <div class="card">
        <div class="text-center mb-12">
          <div style="font-size:40px;">${emp.avatar}</div>
          <h4 style="margin:4px 0;">${emp.name} <span class="badge badge-primary">${roleLabels[emp.role]}</span></h4>
          <span class="level-badge ${lvClass}">${emp.level}</span>
        </div>
        <div class="mb-8">
          <div class="flex-between" style="font-size:12px;margin-bottom:2px;">
            <span class="text-muted">经验</span>
            <span>${emp.exp}/${expNeeded}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill primary" style="width:${progress}%;"></div>
          </div>
        </div>
        <div class="flex-between" style="font-size:12px;">
          <span class="text-muted">效率：<b>${emp.efficiency.toFixed(2)}x</b></span>
          <span class="text-muted">工资：<b>¥${emp.salary}/天</b></span>
        </div>
        <button class="btn btn-danger btn-sm mt-12" style="width:100%;" onclick="window.UIManager.fireEmployee('${emp.id}')">
          解雇 (遣散费 ¥${emp.salary * emp.level * 2})
        </button>
      </div>
    `;
    }).join('');

    const hireButtons = `
      <div class="grid-3 mt-16">
        <div class="card text-center">
          <div style="font-size:36px;">👨‍💼</div>
          <h5>雇佣店长</h5>
          <p class="text-muted" style="font-size:12px;margin:4px 0;">招聘费 ¥300</p>
          <p class="text-muted" style="font-size:11px;">当前 ${hasAllRoles('manager')} 位</p>
          <button class="btn btn-primary btn-sm mt-8" onclick="window.UIManager.hireEmployee('manager')">📋 招聘</button>
        </div>
        <div class="card text-center">
          <div style="font-size:36px;">👩‍🍳</div>
          <h5>雇佣调茶师</h5>
          <p class="text-muted" style="font-size:12px;margin:4px 0;">招聘费 ¥300</p>
          <p class="text-muted" style="font-size:11px;">当前 ${hasAllRoles('brewer')} 位</p>
          <button class="btn btn-primary btn-sm mt-8" onclick="window.UIManager.hireEmployee('brewer')">📋 招聘</button>
        </div>
        <div class="card text-center">
          <div style="font-size:36px;">🧑‍💻</div>
          <h5>雇佣收银员</h5>
          <p class="text-muted" style="font-size:12px;margin:4px 0;">招聘费 ¥300</p>
          <p class="text-muted" style="font-size:11px;">当前 ${hasAllRoles('cashier')} 位</p>
          <button class="btn btn-primary btn-sm mt-8" onclick="window.UIManager.hireEmployee('cashier')">📋 招聘</button>
        </div>
      </div>
    `;

    document.getElementById('employee-list').innerHTML = html || '<p class="text-muted text-center">暂无员工</p>';
    document.getElementById('hire-section').innerHTML = hireButtons;
  },

  hireEmployee(role) {
    const result = window.EmployeeSystem.hire(role);
    if (result.success) {
      this.toast('成功雇佣 ' + result.employee.name + ' 作为新员工！', 'success');
      this.refreshAll();
      window.SaveSystem.saveToLocal();
    } else {
      this.toast(result.error || '雇佣失败', 'error');
    }
  },

  fireEmployee(empId) {
    if (!confirm('确定要解雇该员工吗？需要支付遣散费。')) return;
    const result = window.EmployeeSystem.fire(empId);
    if (result.success) {
      this.toast('已解雇 ' + result.name + '，支付遣散费 ¥' + result.cost, 'info');
      this.refreshAll();
      window.SaveSystem.saveToLocal();
    } else {
      this.toast(result.error, 'error');
    }
  },

  renderLab() {
    const state = window.GameState;

    const labHtml = `
      <div class="card mb-16">
        <h4 style="margin-bottom:12px;">🧪 配方调试</h4>
        <div class="model-notice mb-16">调整四种原料的比例（总和必须等于100），尝试匹配隐藏配方！</div>

        <div class="mb-12">
          <label style="font-weight:600;font-size:13px;">茶底 🍵 <span id="lab-tea-val" style="float:right;">60</span></label>
          <input type="range" class="lab-slider" data-ingredient="tea" min="0" max="100" value="60">
        </div>
        <div class="mb-12">
          <label style="font-weight:600;font-size:13px;">牛奶 🥛 <span id="lab-milk-val" style="float:right;">30</span></label>
          <input type="range" class="lab-slider" data-ingredient="milk" min="0" max="100" value="30">
        </div>
        <div class="mb-12">
          <label style="font-weight:600;font-size:13px;">珍珠 🫧 <span id="lab-pearl-val" style="float:right;">5</span></label>
          <input type="range" class="lab-slider" data-ingredient="pearl" min="0" max="100" value="5">
        </div>
        <div class="mb-12">
          <label style="font-weight:600;font-size:13px;">糖浆 🍯 <span id="lab-syrup-val" style="float:right;">5</span></label>
          <input type="range" class="lab-slider" data-ingredient="syrup" min="0" max="100" value="5">
        </div>

        <div class="ratio-display">
          <div class="ratio-item" id="ratio-tea"><div class="ratio-val">60</div><div class="ratio-label">茶底</div></div>
          <div class="ratio-item" id="ratio-milk"><div class="ratio-val">30</div><div class="ratio-label">牛奶</div></div>
          <div class="ratio-item" id="ratio-pearl"><div class="ratio-val">5</div><div class="ratio-label">珍珠</div></div>
          <div class="ratio-item" id="ratio-syrup"><div class="ratio-val">5</div><div class="ratio-label">糖浆</div></div>
        </div>
        <div class="text-center mt-12">
          <span style="font-size:14px;font-weight:600;">总和：</span>
          <span id="lab-total" style="font-size:18px;font-weight:800;color:var(--primary-dark);">100</span>
          <span style="font-size:14px;">/ 100</span>
        </div>

        <div class="text-center mt-16">
          <button class="btn btn-accent btn-lg" id="btn-brew" style="font-size:18px;padding:14px 40px;">
            🧪 开始研发（消耗相应原料）
          </button>
        </div>
      </div>

      <div class="card" style="display:none;" id="lab-chart-container">
        <h4 style="margin-bottom:8px;">配方比例图</h4>
        <canvas id="lab-donut" style="width:100%;height:180px;"></canvas>
      </div>
    `;

    const historyHtml = state.labHistory.slice(0, 15).map((h, i) => {
      let badgeClass = 'badge-accent';
      let badgeText = '失败';
      if (h.result === 'success') { badgeClass = 'badge-success'; badgeText = '✅ 成功'; }
      else if (h.result === 'close') { badgeClass = 'badge-warning'; badgeText = '💡 接近'; }
      else if (h.result === 'duplicate') { badgeClass = 'badge-primary'; badgeText = '📋 已有'; }

      return `
        <div style="padding:8px 0;border-bottom:1px solid var(--border);${h.result === 'success' ? 'background:rgba(123,168,122,0.05);padding:8px;border-radius:4px;' : ''}">
          <div class="flex-between mb-4">
            <span style="font-size:12px;color:var(--text-light);">第${h.day}天</span>
            <span class="badge ${badgeClass}">${badgeText}</span>
          </div>
          <div style="font-size:12px;color:var(--text-light);">${h.message}</div>
          <div style="font-size:11px;color:var(--text-muted);">茶${h.ratios.tea}·奶${h.ratios.milk}·珠${h.ratios.pearl}·糖${h.ratios.syrup}</div>
        </div>
      `;
    }).join('');

    document.getElementById('lab-panel').innerHTML = labHtml;
    document.getElementById('lab-history').innerHTML = historyHtml || '<p class="text-muted text-center">暂无研发记录</p>';

    document.querySelectorAll('.lab-slider').forEach(slider => {
      slider.addEventListener('input', () => this.updateLabRatios());
    });

    const brewBtn = document.getElementById('btn-brew');
    if (brewBtn) brewBtn.addEventListener('click', () => this.attemptBrew());

    this.updateLabRatios();
  },

  updateLabRatios() {
    const ratios = {
      tea: parseInt(document.querySelector('.lab-slider[data-ingredient="tea"]')?.value || 60),
      milk: parseInt(document.querySelector('.lab-slider[data-ingredient="milk"]')?.value || 30),
      pearl: parseInt(document.querySelector('.lab-slider[data-ingredient="pearl"]')?.value || 5),
      syrup: parseInt(document.querySelector('.lab-slider[data-ingredient="syrup"]')?.value || 5)
    };

    document.getElementById('lab-tea-val').textContent = ratios.tea;
    document.getElementById('lab-milk-val').textContent = ratios.milk;
    document.getElementById('lab-pearl-val').textContent = ratios.pearl;
    document.getElementById('lab-syrup-val').textContent = ratios.syrup;

    document.getElementById('ratio-tea').querySelector('.ratio-val').textContent = ratios.tea;
    document.getElementById('ratio-milk').querySelector('.ratio-val').textContent = ratios.milk;
    document.getElementById('ratio-pearl').querySelector('.ratio-val').textContent = ratios.pearl;
    document.getElementById('ratio-syrup').querySelector('.ratio-val').textContent = ratios.syrup;

    const total = ratios.tea + ratios.milk + ratios.pearl + ratios.syrup;
    const totalEl = document.getElementById('lab-total');
    totalEl.textContent = total;
    totalEl.style.color = total === 100 ? 'var(--secondary-dark)' : 'var(--accent-dark)';

    ['tea', 'milk', 'pearl', 'syrup'].forEach(k => {
      const el = document.getElementById('ratio-' + k);
      if (total !== 100) el.classList.add('error');
      else el.classList.remove('error');
    });

    setTimeout(() => {
      window.ChartSystem.drawRatioDonut('lab-donut', ratios);
    }, 50);
  },

  attemptBrew() {
    const state = window.GameState;
    const ratios = {
      tea: parseInt(document.querySelector('.lab-slider[data-ingredient="tea"]')?.value || 60),
      milk: parseInt(document.querySelector('.lab-slider[data-ingredient="milk"]')?.value || 30),
      pearl: parseInt(document.querySelector('.lab-slider[data-ingredient="pearl"]')?.value || 5),
      syrup: parseInt(document.querySelector('.lab-slider[data-ingredient="syrup"]')?.value || 5)
    };

    const result = window.LabSystem.attemptDiscovery(ratios);

    if (result.error && !result.match) {
      this.toast(result.error, 'error');
      return;
    }

    if (result.result === 'success') {
      this.showModal({
        icon: '🎉',
        title: '研发成功！',
        message: result.message,
        buttons: [{ text: '太好了！', class: 'btn-success', action: () => {} }]
      });
      this.toast('新饮品解锁！', 'success');
    } else if (result.result === 'close') {
      this.toast(result.message, 'warning');
    } else {
      this.toast(result.message, 'info');
    }

    this.refreshAll();
    window.SaveSystem.saveToLocal();
  },

  renderMenu() {
    const state = window.GameState;
    const activeRecipes = state.recipes.filter(r => r.discovered);

    const html = activeRecipes.map(r => {
      const stars = Math.round(r.popularity / 20);
      const starStr = '⭐'.repeat(Math.max(1, stars)) + '☆'.repeat(Math.max(0, 5 - stars));

      return `
      <div class="card">
        <div class="text-center mb-8">
          <div style="font-size:40px;">${r.emoji}</div>
          <h4>${r.name}</h4>
          <div class="star-rating">${starStr} ${r.popularity}/100</div>
        </div>
        <div style="font-size:11px;color:var(--text-light);text-align:center;margin-bottom:12px;">
          配方：茶${r.ratios.tea}·奶${r.ratios.milk}·珠${r.ratios.pearl}·糖${r.ratios.syrup}
        </div>
        <div class="mb-8">
          <label style="font-size:12px;font-weight:600;color:var(--text-light);">售价</label>
          <div class="slider-with-value">
            <input type="range" min="1" max="100" value="${r.price}" oninput="window.UIManager.updateRecipePrice('${r.id}', this.value)">
            <span class="slider-val">¥${r.price}</span>
          </div>
        </div>
        <div class="flex-between" style="font-size:12px;">
          <span class="text-muted">今日销量：<b>${r.todaySold}</b> 杯</span>
          <span class="text-muted">累计：<b>${r.totalSold}</b> 杯</span>
        </div>
        <div class="flex-between mt-8">
          <button class="btn btn-sm ${r.active ? 'btn-success' : 'btn-secondary'}" onclick="window.UIManager.toggleRecipe('${r.id}')">
            ${r.active ? '✅ 上架中' : '📴 已下架'}
          </button>
          <span class="text-muted" style="font-size:11px;">日销约${Math.round(r.todaySold)}杯</span>
        </div>
      </div>
    `;
    }).join('');

    document.getElementById('menu-list').innerHTML = html || '<p class="text-muted text-center">暂无已研发饮品，去配方实验室研发吧！</p>';
  },

  updateRecipePrice(recipeId, price) {
    const state = window.GameState;
    const recipe = state.recipes.find(r => r.id === recipeId);
    if (recipe) {
      recipe.price = parseInt(price);
      window.SaveSystem.saveToLocal();
    }
  },

  toggleRecipe(recipeId) {
    const state = window.GameState;
    const recipe = state.recipes.find(r => r.id === recipeId);
    if (recipe) {
      recipe.active = !recipe.active;
      this.toast('「' + recipe.name + '」已' + (recipe.active ? '上架' : '下架'), 'info');
      this.renderMenu();
      window.SaveSystem.saveToLocal();
    }
  },

  renderFinance() {
    const state = window.GameState;
    const history = state.financeHistory;

    const todayHtml = `
      <div class="card mb-16">
        <h4 style="margin-bottom:16px;">📋 今日财务（第${state.day}天）</h4>
        ${state.dayProcessed ? `
          <div class="grid-2">
            <div class="stat-card">
              <div class="stat-icon">📈</div>
              <div class="stat-value" style="color:var(--secondary-dark);">¥${state.dailyRevenue.toLocaleString()}</div>
              <div class="stat-label">今日收入</div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">📉</div>
              <div class="stat-value" style="color:var(--accent-dark);">¥${state.dailyCost.toLocaleString()}</div>
              <div class="stat-label">今日支出</div>
            </div>
          </div>
          <div class="text-center mt-12">
            <span style="font-size:20px;font-weight:800;color:${state.dailyRevenue - state.dailyCost >= 0 ? 'var(--secondary-dark)' : 'var(--accent-dark)'};">
              ${state.dailyRevenue - state.dailyCost >= 0 ? '💰 净利润：¥' + (state.dailyRevenue - state.dailyCost).toLocaleString() : '📉 净亏损：¥' + Math.abs(state.dailyRevenue - state.dailyCost).toLocaleString()}
            </span>
          </div>
        ` : '<p class="text-muted text-center">今日尚未结算，点击"进入下一天"查看结果</p>'}
      </div>
    `;

    const tableHtml = `
      <div class="card mb-16">
        <h4 style="margin-bottom:12px;">📊 最近30天财务记录</h4>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>天数</th><th>收入</th><th>原料成本</th><th>工资</th><th>利息</th><th>净利润</th>
              </tr>
            </thead>
            <tbody>
              ${history.slice().reverse().map(h => `
                <tr>
                  <td>第${h.day}天</td>
                  <td style="color:var(--secondary-dark);">¥${h.revenue.toLocaleString()}</td>
                  <td>¥${h.materialCost.toLocaleString()}</td>
                  <td>¥${h.salaryCost.toLocaleString()}</td>
                  <td>¥${h.interestCost.toLocaleString()}</td>
                  <td style="color:${h.netProfit >= 0 ? 'var(--secondary-dark)' : 'var(--accent-dark)'};font-weight:700;">
                    ¥${h.netProfit.toLocaleString()}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ${history.length === 0 ? '<p class="text-muted text-center">暂无财务记录</p>' : ''}
      </div>
    `;

    const balanceHtml = `
      <div class="card">
        <h4 style="margin-bottom:12px;">💎 资产负债表</h4>
        <div class="grid-3">
          <div class="stat-card">
            <div class="stat-icon">💰</div>
            <div class="stat-value">¥${state.cash.toLocaleString()}</div>
            <div class="stat-label">现金余额</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">🏦</div>
            <div class="stat-value" style="color:var(--accent-dark);">¥${window.FinanceSystem.getTotalDebt().toLocaleString()}</div>
            <div class="stat-label">贷款余额</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">💎</div>
            <div class="stat-value" style="color:${state.cash - window.FinanceSystem.getTotalDebt() >= 0 ? 'var(--secondary-dark)' : 'var(--accent-dark)'};">¥${(state.cash - window.FinanceSystem.getTotalDebt()).toLocaleString()}</div>
            <div class="stat-label">净资产</div>
          </div>
        </div>
      </div>
    `;

    const chartHtml = `
      <div class="card mt-16">
        <h4 style="margin-bottom:12px;">📈 财务趋势图（最近30天）</h4>
        <canvas id="finance-chart" style="width:100%;height:280px;"></canvas>
      </div>
    `;

    document.getElementById('finance-today').innerHTML = todayHtml;
    document.getElementById('finance-table').innerHTML = tableHtml;
    document.getElementById('finance-balance').innerHTML = balanceHtml;
    document.getElementById('finance-chart-container').innerHTML = chartHtml;

    if (history.length >= 2) {
      setTimeout(() => window.ChartSystem.drawFinanceChart('finance-chart'), 150);
    }
  },

  renderLoan() {
    const state = window.GameState;
    const loansHtml = state.loans.map(l => {
      const progress = Math.round(((l.amount - l.remaining) / l.amount) * 100);
      return `
        <div class="card-flat mb-8">
          <div class="flex-between mb-4">
            <span style="font-weight:600;">贷款 ¥${l.amount.toLocaleString()}</span>
            <span class="text-muted" style="font-size:12px;">第${l.day}天借入</span>
          </div>
          <div class="mb-4">
            <div class="flex-between" style="font-size:12px;">
              <span>剩余 ¥${l.remaining.toLocaleString()}</span>
              <span>日息 ¥${l.dailyInterest}</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill success" style="width:${progress}%;"></div>
            </div>
          </div>
          <div class="flex-between">
            <input type="number" id="repay-${l.id}" placeholder="还款金额" style="width:120px;padding:6px 10px;font-size:12px;" min="1" max="${l.remaining}">
            <button class="btn btn-primary btn-sm" onclick="window.UIManager.repayLoanSpecific('${l.id}')">还款</button>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('loan-list').innerHTML = loansHtml || '<p class="text-muted text-center">暂无贷款记录</p>';

    const totalDebt = window.FinanceSystem.getTotalDebt();
    document.getElementById('loan-summary').innerHTML = `
      <div class="card-flat text-center">
        <div style="font-size:28px;font-weight:800;color:${totalDebt > 0 ? 'var(--accent-dark)' : 'var(--secondary-dark)'};">¥${totalDebt.toLocaleString()}</div>
        <div class="text-muted">当前总负债</div>
      </div>
    `;
  },

  takeLoan() {
    const state = window.GameState;
    const amountInput = document.getElementById('loan-amount');
    const amount = parseInt(amountInput?.value || 0);

    if (isNaN(amount) || amount < 1000 || amount > 50000) {
      this.toast('贷款金额需在1000-50000之间', 'error');
      return;
    }

    const result = window.FinanceSystem.takeLoan(amount);
    if (result.success) {
      this.toast('成功贷款 ¥' + amount.toLocaleString() + '！每日利息 ¥' + result.loan.dailyInterest, 'success');
      this.refreshAll();
      window.SaveSystem.saveToLocal();
    } else {
      this.toast(result.error, 'error');
    }
  },

  repayLoan() {
    this.toast('请在贷款列表中选择具体贷款进行还款', 'info');
  },

  repayLoanSpecific(loanId) {
    const amountInput = document.getElementById('repay-' + loanId);
    const amount = parseInt(amountInput?.value || 0);
    if (isNaN(amount) || amount <= 0) {
      this.toast('请输入有效的还款金额', 'error');
      return;
    }

    const result = window.FinanceSystem.repayLoan(loanId, amount);
    if (result.success) {
      this.toast('已还款 ¥' + result.repaid.toLocaleString(), 'success');
      this.refreshAll();
      window.SaveSystem.saveToLocal();
    } else {
      this.toast(result.error, 'error');
    }
  },

  renderUpgrade() {
    const state = window.GameState;
    const cost = window.ShopSystem.getUpgradeCost();

    const levels = [];
    for (let i = 1; i <= 5; i++) {
      const isUnlocked = i <= state.shopLevel;
      levels.push(`
        <div class="text-center" style="opacity:${isUnlocked ? 1 : 0.4};">
          <div style="font-size:32px;margin-bottom:4px;">${isUnlocked ? '🏪' : '🔒'}</div>
          <div style="font-weight:700;font-size:14px;">Lv.${i}</div>
          <div style="font-size:11px;color:var(--text-light);">客流量 +${(i-1)*10}/日</div>
          ${i > 1 ? `<div style="font-size:11px;color:var(--text-muted);">费用 ¥${window.UPGRADE_COSTS[i-1].toLocaleString()}</div>` : ''}
          ${isUnlocked ? '<span class="badge badge-success" style="margin-top:4px;">已解锁</span>' : ''}
        </div>
      `);
    }

    document.getElementById('upgrade-info').innerHTML = `
      <div class="card mb-16">
        <h4 style="margin-bottom:12px;">🏪 店铺装修等级</h4>
        <div class="flex-between" style="padding:0 20px;">
          ${levels.join('')}
        </div>
      </div>
      <div class="card text-center">
        <div style="font-size:48px;">🏪</div>
        <h3 style="margin:8px 0;">当前等级：Lv.${state.shopLevel}</h3>
        <p class="text-muted">基础客流量：${20 + (state.shopLevel - 1) * 10} 人/日</p>
        ${cost > 0 ? `
          <button class="btn btn-primary btn-lg mt-12" id="btn-upgrade" ${state.cash < cost ? 'disabled' : ''}>
            ⬆️ 升级到 Lv.${state.shopLevel + 1}（¥${cost.toLocaleString()}）
          </button>
          <p class="text-muted" style="font-size:12px;margin-top:4px;">升级后基础客流量 +10/日，店铺声望 +5</p>
        ` : `
          <div class="alert alert-success mt-12">🎉 已满级！你的店铺已达到最高装修等级。</div>
        `}
      </div>
    `;

    const upgradeBtn = document.getElementById('btn-upgrade');
    if (upgradeBtn) upgradeBtn.addEventListener('click', () => this.upgradeShop());
  },

  upgradeShop() {
    const result = window.ShopSystem.upgrade();
    if (result.success) {
      this.toast('店铺已升级到 Lv.' + result.newLevel + '！花费 ¥' + result.cost.toLocaleString(), 'success');
      this.refreshAll();
      window.SaveSystem.saveToLocal();
    } else {
      this.toast(result.error, 'error');
    }
  },

  handleNextDay() {
    const state = window.GameState;

    if (state.gameOver) {
      this.showModal({
        icon: '💔',
        title: '游戏结束',
        message: state.gameOverReason,
        buttons: [{ text: '重新开始', class: 'btn-primary', action: () => this.resetGame() }]
      });
      return;
    }

    const event = window.EventSystem.checkDailyEvent();
    if (event && !state.dayProcessed) {
      this.showEventModal(event);
      return;
    }

    this.processDayInternal();
  },

  processDayInternal() {
    const state = window.GameState;

    if (state.dayProcessed) {
      window.FinanceSystem.newDay();
      window.SaveSystem.saveToLocal();
      this.refreshAll();
      this.toast('☀️ 进入第' + state.day + '天！', 'info');

      setTimeout(() => {
        const event = window.EventSystem.checkDailyEvent();
        if (event) this.showEventModal(event);
      }, 500);

      return;
    }

    const prevReputation = state.reputation;
    const prevSatisfaction = state.customerSatisfaction;

    window.FinanceSystem.processDay();

    if (state.gameOver) {
      this.showModal({
        icon: '💔',
        title: '游戏结束',
        message: state.gameOverReason,
        buttons: [{ text: '重新开始', class: 'btn-primary', action: () => this.resetGame() }]
      });
      window.SaveSystem.saveToLocal();
      return;
    }

    window.SaveSystem.saveToLocal();
    this.refreshAll();

    const netProfit = state.dailyRevenue - state.dailyCost;
    this.toast(
      `📊 第${state.day}天结算：收入¥${state.dailyRevenue.toLocaleString()} | 支出¥${state.dailyCost.toLocaleString()} | ${netProfit >= 0 ? '盈利' : '亏损'}¥${Math.abs(netProfit).toLocaleString()}`,
      netProfit >= 0 ? 'success' : 'error'
    );
  },

  showEventModal(event) {
    const state = window.GameState;
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const choicesHtml = event.choices.map((choice, idx) => `
      <button class="btn ${idx === 0 ? 'btn-primary' : 'btn-secondary'} btn-sm choice-btn" data-idx="${idx}">
        ${choice.text}
      </button>
    `).join('');

    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-icon">${event.icon}</div>
        <h3>${event.title}</h3>
        <p>${event.desc}</p>
        <div class="modal-actions">
          ${choicesHtml}
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const cleanup = () => {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      this.processDayInternal();
    };

    overlay.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx);
        const effect = event.choices[idx].effect;

        if (effect.type === 'price_discount') {
          const ingredients = ['tea', 'milk', 'pearl', 'syrup'];
          const chosen = event._ingredient || ingredients[Math.floor(Math.random() * ingredients.length)];
          effect.ingredient = chosen;
        }

        if (effect.cost && state.cash < effect.cost) {
          this.toast('资金不足以支付维修费用！', 'error');
          overlay.remove();
          this.processDayInternal();
          return;
        }

        if (effect.cost) state.cash -= effect.cost;

        if (effect.type !== 'none') {
          const activeEvent = {
            ...effect,
            id: event.id,
            title: event.title,
            remainingDays: effect.days || 1
          };
          state.activeEvents.push(activeEvent);
        }

        if (effect.type === 'reputation_boost') {
          state.reputation = Math.min(100, state.reputation + (effect.amount || 0));
        }

        this.toast('📢 ' + event.title + '：已选择「' + event.choices[idx].text + '」', 'warning');
        cleanup();
      });
    });
  },

  showModal({ icon, title, message, buttons }) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const buttonsHtml = (buttons || [{ text: '确定', class: 'btn-primary', action: () => {} }]).map(b => `
      <button class="btn ${b.class || 'btn-primary'} btn-sm modal-btn">${b.text}</button>
    `).join('');

    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-icon">${icon}</div>
        <h3>${title}</h3>
        <p>${message}</p>
        <div class="modal-actions">${buttonsHtml}</div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelectorAll('.modal-btn').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        overlay.remove();
        if (buttons[idx]?.action) buttons[idx].action();
      });
    });
  },

  toast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 2500);
  },

  resetGame() {
    localStorage.removeItem('boba_tea_save');
    location.reload();
  }
};