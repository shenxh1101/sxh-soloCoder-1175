window.GameState = {
  day: 1,
  cash: 5000,
  shopLevel: 1,
  shopName: '我的奶茶店',
  reputation: 50,

  inventory: {
    tea:   { amount: 100, price: 5, emoji: '🍵', name: '茶底' },
    milk:  { amount: 100, price: 4, emoji: '🥛', name: '牛奶' },
    pearl: { amount: 50,  price: 3, emoji: '🫧', name: '珍珠' },
    syrup: { amount: 80,  price: 2, emoji: '🍯', name: '糖浆' }
  },

  employees: [
    { id: 'emp_1', name: '阿强', role: 'manager', level: 1, exp: 0, salary: 100, efficiency: 0.74, avatar: '👨‍💼' },
    { id: 'emp_2', name: '小美', role: 'brewer',  level: 1, exp: 0, salary: 80,  efficiency: 0.74, avatar: '👩‍🍳' },
    { id: 'emp_3', name: '阿杰', role: 'cashier', level: 1, exp: 0, salary: 70,  efficiency: 0.74, avatar: '🧑‍💻' }
  ],

  recipes: [
    { id: 'rec_1', name: '经典奶茶', ratios: { tea: 60, milk: 30, pearl: 5, syrup: 5 }, price: 15, active: true, popularity: 70, todaySold: 0, totalSold: 0, discovered: true, emoji: '🧋' }
  ],

  hiddenRecipes: [
    { name: '经典奶茶', ratios: { tea: 60, milk: 30, pearl: 5, syrup: 5 }, quality: 80 },
    { name: '珍珠奶茶', ratios: { tea: 50, milk: 35, pearl: 12, syrup: 3 }, quality: 75 },
    { name: '抹茶拿铁', ratios: { tea: 40, milk: 50, pearl: 0, syrup: 10 }, quality: 85 },
    { name: '焦糖奶茶', ratios: { tea: 55, milk: 25, pearl: 5, syrup: 15 }, quality: 78 },
    { name: '黑糖珍珠', ratios: { tea: 45, milk: 25, pearl: 20, syrup: 10 }, quality: 82 },
    { name: '轻乳茶',   ratios: { tea: 70, milk: 15, pearl: 5, syrup: 10 }, quality: 72 },
    { name: '芋泥啵啵', ratios: { tea: 35, milk: 45, pearl: 10, syrup: 10 }, quality: 88 }
  ],

  labHistory: [],
  loans: [],
  financeHistory: [],
  activeEvents: [],
  dailyRevenue: 0,
  dailyCost: 0,
  dailyCustomers: 0,
  customerSatisfaction: 70,
  employeeExpToday: 0,
  dayProcessed: false,
  gameOver: false,
  gameOverReason: '',

  basePrices: {
    tea: 5, milk: 4, pearl: 3, syrup: 2
  },

  initData: null
};

window.EMP_NAMES = [
  '阿强','阿明','阿辉','阿杰','阿豪','小美','小芳','小琳','小莉','小雅',
  '志伟','明哲','俊杰','嘉诚','浩然','子涵','雨桐','思雅','婉清','若曦'
];

window.EMP_AVATARS = {
  manager: ['👨‍💼','👩‍💼','🧑‍💼'],
  brewer:  ['👩‍🍳','👨‍🍳','🧑‍🍳'],
  cashier: ['🧑‍💻','👩‍💻','👨‍💻']
};

window.EVENT_POOL = [
  {
    id: 'pearl_shortage',
    title: '珍珠短缺！',
    desc: '供应商传来消息，珍珠产区遭遇台风，珍珠价格将翻倍持续3天。',
    icon: '🌪️',
    choices: [
      { text: '无奈接受', effect: { type: 'price_mult', ingredient: 'pearl', multiplier: 2, days: 3 } }
    ]
  },
  {
    id: 'influencer',
    title: '网红探店！',
    desc: '一位美食博主来到你的店里！今天的客流量将翻倍！',
    icon: '📱',
    choices: [
      { text: '热烈欢迎！', effect: { type: 'customer_mult', multiplier: 2, days: 1 } }
    ]
  },
  {
    id: 'tea_festival',
    title: '奶茶文化节',
    desc: '城市举办奶茶文化节，所有饮品需求量大增50%！持续2天。',
    icon: '🎉',
    choices: [
      { text: '参与庆祝！', effect: { type: 'demand_mult', multiplier: 1.5, days: 2 } }
    ]
  },
  {
    id: 'quality_check',
    title: '原材料抽检',
    desc: '质检部门突击抽检，发现一批原料不合格需要销毁。',
    icon: '🔍',
    effect: { type: 'lose_inventory', loss: 0.2 },
    choices: [
      { text: '配合销毁', effect: { type: 'lose_inventory', loss: 0.2 } }
    ]
  },
  {
    id: 'competitor',
    title: '竞争对手开业',
    desc: '对面新开了一家茶饮店，你的客流量下降了30%。',
    icon: '🏪',
    choices: [
      { text: '加强经营', effect: { type: 'customer_mult', multiplier: 0.7, days: 3 } }
    ]
  },
  {
    id: 'hot_weather',
    title: '高温预警！',
    desc: '气温飙升到38°C，冰饮需求暴增30%！持续2天。',
    icon: '☀️',
    choices: [
      { text: '加大供应', effect: { type: 'demand_mult', multiplier: 1.3, days: 2 } }
    ]
  },
  {
    id: 'supplier_promo',
    title: '供应商大促销',
    desc: '老供应商周年庆，随机一种原料今日半价！赶快囤货吧！',
    icon: '🎊',
    effect: { type: 'price_discount', discount: 0.5, days: 1 },
    choices: [
      { text: '趁机采购！', effect: { type: 'price_discount', discount: 0.5, days: 1 } }
    ]
  },
  {
    id: 'equipment_failure',
    title: '设备故障',
    desc: '封口机突然坏了！制作效率下降，客人需要等待更久。',
    icon: '🔧',
    choices: [
      { text: '加急维修($300)', effect: { cost: 300, type: 'none' } },
      { text: '暂时忍耐', effect: { type: 'efficiency_penalty', penalty: 0.5, days: 2 } }
    ]
  },
  {
    id: 'social_media',
    title: '社交媒体爆火',
    desc: '你的奶茶店在朋友圈刷屏了！店铺声望大幅提升。',
    icon: '🔥',
    choices: [
      { text: '太棒了！', effect: { type: 'reputation_boost', amount: 15 } }
    ]
  }
];

window.UPGRADE_COSTS = [0, 2000, 5000, 12000, 25000];