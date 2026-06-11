window.ChartSystem = {
  drawFinanceChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);

    const history = window.GameState.financeHistory;
    if (history.length < 2) {
      ctx.fillStyle = '#B5A595';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('数据不足，至少需要2天数据', w / 2, h / 2);
      return;
    }

    const padding = { top: 20, right: 24, bottom: 40, left: 50 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    const allValues = [];
    history.forEach(d => {
      allValues.push(d.revenue, d.materialCost + d.salaryCost + d.interestCost, d.netProfit);
    });
    const maxVal = Math.max(...allValues, 1);
    const minVal = Math.min(...allValues, 0);
    const range = maxVal - minVal || 1;
    const yMin = minVal - range * 0.1;
    const yMax = maxVal + range * 0.1;
    const yRange = yMax - yMin;

    ctx.strokeStyle = '#E8D5C4';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      const val = yMax - (yRange * i) / 4;
      ctx.fillStyle = '#B5A595';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('¥' + Math.round(val), padding.left - 6, y + 3);
    }
    ctx.setLineDash([]);

    const drawLine = (dataKey, color, label) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();

      for (let i = 0; i < history.length; i++) {
        const x = padding.left + (chartW * i) / Math.max(1, history.length - 1);
        let val;
        if (dataKey === 'netProfit') {
          val = history[i].netProfit;
        } else if (dataKey === 'revenue') {
          val = history[i].revenue;
        } else if (dataKey === 'cost') {
          val = history[i].materialCost + history[i].salaryCost + history[i].interestCost;
        }
        const y = padding.top + chartH - ((val - yMin) / yRange) * chartH;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const last = history[history.length - 1];
      let lastVal;
      if (dataKey === 'netProfit') lastVal = last.netProfit;
      else if (dataKey === 'revenue') lastVal = last.revenue;
      else if (dataKey === 'cost') lastVal = last.materialCost + last.salaryCost + last.interestCost;

      const lx = padding.left + chartW;
      const ly = padding.top + chartH - ((lastVal - yMin) / yRange) * chartH;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(lx, ly, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = color;
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 8, ly);
    };

    drawLine('revenue', '#7BA87A', '收入');
    drawLine('cost', '#E8A0A0', '支出');
    drawLine('netProfit', '#C87941', '净利润');

    ctx.fillStyle = '#B5A595';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < history.length; i++) {
      const x = padding.left + (chartW * i) / Math.max(1, history.length - 1);
      if (i % Math.ceil(history.length / 10) === 0 || i === history.length - 1) {
        ctx.fillText('D' + history[i].day, x, h - padding.bottom + 16);
      }
    }
  },

  drawRatioDonut(canvasId, ratios) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const size = Math.min(rect.width, rect.height);
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const radius = size * 0.38;

    ctx.clearRect(0, 0, rect.width, rect.height);

    const data = [
      { label: '茶底', value: ratios.tea, color: '#C87941' },
      { label: '牛奶', value: ratios.milk, color: '#F5E6D3' },
      { label: '珍珠', value: ratios.pearl, color: '#E8A0A0' },
      { label: '糖浆', value: ratios.syrup, color: '#D4A843' }
    ];

    const total = data.reduce((s, d) => s + d.value, 0);
    if (total === 0) {
      ctx.fillStyle = '#B5A595';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('请设置配方比例', cx, cy);
      return;
    }

    let startAngle = -Math.PI / 2;
    for (const d of data) {
      if (d.value === 0) continue;
      const sliceAngle = (d.value / total) * Math.PI * 2;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = d.color;
      ctx.fill();
      ctx.strokeStyle = '#FFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      const midAngle = startAngle + sliceAngle / 2;
      const labelR = radius * 0.65;
      const lx = cx + Math.cos(midAngle) * labelR;
      const ly = cy + Math.sin(midAngle) * labelR;
      if (d.value >= 10) {
        ctx.fillStyle = d.label === '牛奶' ? '#7A6655' : '#FFF';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.value + '%', lx, ly);
      }

      startAngle += sliceAngle;
    }
  }
};