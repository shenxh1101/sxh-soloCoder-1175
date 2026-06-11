window.LabSystem = {
  calculateMatch(playerRatios, targetRatios) {
    const keys = ['tea', 'milk', 'pearl', 'syrup'];
    let dotProduct = 0, normA = 0, normB = 0;
    for (const k of keys) {
      dotProduct += playerRatios[k] * targetRatios[k];
      normA += playerRatios[k] ** 2;
      normB += targetRatios[k] ** 2;
    }
    return Math.round((dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))) * 100);
  },

  attemptDiscovery(ratios) {
    const state = window.GameState;
    const total = ratios.tea + ratios.milk + ratios.pearl + ratios.syrup;
    if (total !== 100) return { success: false, error: '四种原料比例之和必须等于100！当前和为' + total };

    if (state.inventory.tea.amount < ratios.tea ||
        state.inventory.milk.amount < ratios.milk ||
        state.inventory.pearl.amount < ratios.pearl ||
        state.inventory.syrup.amount < ratios.syrup) {
      return { success: false, error: '原料库存不足，无法进行研发！' };
    }

    state.inventory.tea.amount -= ratios.tea;
    state.inventory.milk.amount -= ratios.milk;
    state.inventory.pearl.amount -= ratios.pearl;
    state.inventory.syrup.amount -= ratios.syrup;

    let bestMatch = 0;
    let bestRecipe = null;
    for (const hr of state.hiddenRecipes) {
      const match = this.calculateMatch(ratios, hr.ratios);
      if (match > bestMatch) {
        bestMatch = match;
        bestRecipe = hr;
      }
    }

    const alreadyDiscovered = state.recipes.find(r => r.name === bestRecipe.name);
    if (alreadyDiscovered && bestMatch >= 90) {
      const record = {
        day: state.day,
        ratios: { ...ratios },
        match: bestMatch,
        matchedRecipe: bestRecipe.name,
        result: alreadyDiscovered.id === 'rec_1' ? 'started' : 'duplicate',
        message: '你已经研发过「' + bestRecipe.name + '」了，尝试不同的配方吧！'
      };
      if (alreadyDiscovered.id !== 'rec_1') {
        state.labHistory.unshift(record);
      }
      return { success: false, error: record.message, match: bestMatch, matchedRecipe: bestRecipe.name };
    }

    const record = {
      day: state.day,
      ratios: { ...ratios },
      match: bestMatch,
      matchedRecipe: bestRecipe.name,
      result: '',
      message: ''
    };

    if (bestMatch >= 90) {
      const newRecipe = {
        id: 'rec_' + (state.recipes.length + 1),
        name: bestRecipe.name,
        ratios: { ...bestRecipe.ratios },
        price: Math.round(10 + bestRecipe.quality * 0.1),
        active: true,
        popularity: bestRecipe.quality,
        todaySold: 0,
        totalSold: 0,
        discovered: true,
        emoji: this.getDrinkEmoji(bestRecipe.name)
      };
      state.recipes.push(newRecipe);
      record.result = 'success';
      record.message = '研发成功！解锁新饮品：「' + bestRecipe.name + '」（匹配度' + bestMatch + '%）';
      state.reputation = Math.min(100, state.reputation + 3);
    } else if (bestMatch >= 70) {
      record.result = 'close';
      record.message = '接近成功！（匹配度' + bestMatch + '%）与「' + bestRecipe.name + '」很接近，微调配比试试！';
    } else {
      record.result = 'fail';
      record.message = '研发失败...（匹配度' + bestMatch + '%）与最近配方的差距较大，换个思路试试。';
    }

    state.labHistory.unshift(record);
    if (state.labHistory.length > 50) state.labHistory.length = 50;

    return record;
  },

  getDrinkEmoji(name) {
    const map = {
      '经典奶茶': '🧋', '珍珠奶茶': '🧋', '抹茶拿铁': '🍵',
      '焦糖奶茶': '🍮', '黑糖珍珠': '🫧', '轻乳茶': '🥛', '芋泥啵啵': '💜'
    };
    return map[name] || '🥤';
  }
};