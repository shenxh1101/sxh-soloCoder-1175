## 1. 架构设计

本项目为纯前端单文件应用，所有游戏逻辑运行在浏览器端，无需后端服务。

```mermaid
graph TD
    A["HTML 入口文件"] --> B["CSS 样式层"]
    A --> C["JavaScript 游戏引擎"]
    C --> D["状态管理模块<br/>GameState"]
    C --> E["UI渲染模块<br/>UIManager"]
    C --> F["游戏逻辑模块"]
    F --> G["配方系统<br/>RecipeSystem"]
    F --> H["员工系统<br/>EmployeeSystem"]
    F --> I["顾客系统<br/>CustomerSystem"]
    F --> J["事件系统<br/>EventSystem"]
    F --> K["财务系统<br/>FinanceSystem"]
    F --> L["存档系统<br/>SaveSystem"]
    D --> M["LocalStorage<br/>自动存档"]
    D --> N["JSON 文件<br/>导入/导出"]
```

## 2. 技术说明

- **前端技术栈**：HTML5 + CSS3 + 原生 JavaScript (ES6+)
- **无框架依赖**：不使用任何前端框架或库
- **数据持久化**：LocalStorage 自动存档 + JSON文件手动导出/导入
- **图表绘制**：使用 Canvas API 绘制折线图和饼图
- **初始化方式**：直接用浏览器打开 index.html

## 3. 文件结构

```
/index.html          - 主HTML文件（包含所有页面结构）
/css/
  /style.css         - 全局样式
/js/
  /main.js           - 入口文件，初始化与主循环
  /state.js          - 游戏状态管理与数据结构
  /ui.js             - UI渲染管理器（页面切换、DOM更新）
  /lab.js            - 配方实验室系统
  /employee.js       - 员工管理系统
  /customer.js       - 顾客满意度与客流系统
  /finance.js        - 财务报表系统
  /events.js         - 随机事件系统
  /save.js           - 存档导入导出
  /chart.js          - Canvas图表绘制
  /shop.js           - 店铺升级系统
```

## 4. 数据模型

### 4.1 核心数据结构

```javascript
// 游戏状态
GameState = {
  day: 1,                          // 当前天数
  cash: 5000,                      // 现金余额
  shopLevel: 1,                    // 店铺装修等级(1-5)
  shopName: "我的奶茶店",
  reputation: 50,                  // 店铺声望(0-100)

  inventory: {                     // 原料库存
    tea:     { amount: 100, price: 5 },
    milk:    { amount: 100, price: 4 },
    pearl:   { amount: 50,  price: 3 },
    syrup:   { amount: 80,  price: 2 }
  },

  employees: [                     // 员工列表
    {
      id: "emp_1",
      name: "小李",
      role: "manager",             // manager | brewer | cashier
      level: 1,
      exp: 0,
      salary: 100,
      efficiency: 1.0,
      avatar: "👨‍💼"
    }
  ],

  recipes: [                       // 已研发饮品
    {
      id: "rec_1",
      name: "经典奶茶",
      ratios: { tea: 60, milk: 30, pearl: 5, syrup: 5 },
      price: 15,
      active: true,                // 是否上架
      popularity: 70,              // 受欢迎度(0-100)
      todaySold: 0,
      totalSold: 0,
      discovered: true
    }
  ],

  hiddenRecipes: [                 // 隐藏配方（预设目标）
    {
      name: "经典奶茶",
      ratios: { tea: 60, milk: 30, pearl: 5, syrup: 5 },
      quality: 80                  // 品质分
    },
    {
      name: "珍珠奶茶",
      ratios: { tea: 50, milk: 35, pearl: 12, syrup: 3 },
      quality: 75
    },
    {
      name: "抹茶拿铁",
      ratios: { tea: 40, milk: 50, pearl: 0, syrup: 10 },
      quality: 85
    },
    {
      name: "焦糖奶茶",
      ratios: { tea: 55, milk: 25, pearl: 5, syrup: 15 },
      quality: 78
    },
    {
      name: "黑糖珍珠",
      ratios: { tea: 45, milk: 25, pearl: 20, syrup: 10 },
      quality: 82
    },
    {
      name: "轻乳茶",
      ratios: { tea: 70, milk: 15, pearl: 5, syrup: 10 },
      quality: 72
    },
    {
      name: "芋泥奶茶",
      ratios: { tea: 35, milk: 45, pearl: 10, syrup: 10 },
      quality: 88
    }
  ],

  labHistory: [],                  // 研发历史记录

  loans: [                         // 贷款记录
    {
      id: "loan_1",
      amount: 5000,
      remaining: 3000,             // 剩余待还
      dailyInterest: 25,
      day: 3
    }
  ],

  financeHistory: [],              // 财务历史(最近30天)
  activeEvents: [],                // 当前生效的事件效果
  dailyRevenue: 0,
  dailyCost: 0,
  dailyCustomers: 0,
  customerSatisfaction: 70         // 顾客满意度(0-100)
}
```

### 4.2 ER 图

```mermaid
erDiagram
    GAME_STATE ||--o{ EMPLOYEE : has
    GAME_STATE ||--o{ RECIPE : has
    GAME_STATE ||--o{ LOAN : has
    GAME_STATE ||--o{ FINANCE_RECORD : has
    GAME_STATE ||--o{ LAB_RECORD : has
    GAME_STATE ||--|| INVENTORY : has
    GAME_STATE ||--o{ ACTIVE_EVENT : has

    EMPLOYEE {
        string id
        string name
        string role
        int level
        int exp
        int salary
        float efficiency
        string avatar
    }

    RECIPE {
        string id
        string name
        object ratios
        int price
        bool active
        int popularity
        int todaySold
        int totalSold
    }

    LOAN {
        string id
        int amount
        int remaining
        int dailyInterest
        int day
    }

    FINANCE_RECORD {
        int day
        int revenue
        int materialCost
        int salaryCost
        int interestCost
        int netProfit
    }

    INVENTORY {
        int tea_amount
        int tea_price
        int milk_amount
        int milk_price
        int pearl_amount
        int pearl_price
        int syrup_amount
        int syrup_price
    }
```

## 5. 核心算法

### 5.1 配方匹配度算法
```javascript
function calculateMatch(playerRatios, targetRatios) {
  // 使用余弦相似度计算比例向量的匹配程度
  const keys = ['tea', 'milk', 'pearl', 'syrup'];
  let dotProduct = 0, normA = 0, normB = 0;
  for (const k of keys) {
    dotProduct += playerRatios[k] * targetRatios[k];
    normA += playerRatios[k] ** 2;
    normB += targetRatios[k] ** 2;
  }
  // 转换为百分比
  return Math.round((dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))) * 100);
}
```

### 5.2 客流量计算
```
baseCustomers = 20 + (shopLevel - 1) * 10
popularityFactor = 1 + (reputation - 50) / 100
satisfactionFactor = satisfaction > 80 ? 1.1 : satisfaction < 60 ? 0.8 : 1.0
eventFactor = 所有事件乘数叠加
totalCustomers = Math.round(baseCustomers * popularityFactor * satisfactionFactor * eventFactor)
```

### 5.3 饮品销量模型
```
对于每款已上架饮品:
  demandScore = popularity * (1 / sqrt(price)) * qualityMultiplier
总需求 = 所有饮品 demandScore 之和
每款饮品销量 = (demandScore / 总需求) * totalCustomers
```

### 5.4 员工经验与升级
```
expPerCustomer = 1
expToLevelUp = level * 50
升级后: efficiency = 0.6 + level * 0.14 (范围 0.74 到 2.0)
```

## 6. 页面切换策略

使用单页面应用（SPA）模式，所有页面Tab预先存在于DOM中但隐藏，通过CSS `display: none/block` 和类名切换来控制可见页面。不使用URL路由。

```javascript
// 页面切换
function switchPage(pageName) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(`page-${pageName}`).classList.add('active');
  updatePageContent(pageName);
}
```