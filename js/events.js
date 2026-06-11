window.EventSystem = {
  checkDailyEvent() {
    const roll = Math.random();
    if (roll > 0.3) return null;

    const state = window.GameState;
    const available = window.EVENT_POOL.filter(e => e.id !== 'supplier_promo');
    const event = available[Math.floor(Math.random() * (available.length - 1))];

    if (event && event.id === 'supplier_promo') {
      const ingredients = ['tea', 'milk', 'pearl', 'syrup'];
      const chosen = ingredients[Math.floor(Math.random() * ingredients.length)];
      const evt = JSON.parse(JSON.stringify(event));
      evt.desc = evt.desc.replace('随机一种原料', '「' + state.inventory[chosen].name + '」');
      evt.choices[0].effect.ingredient = chosen;
      evt._ingredient = chosen;
      return evt;
    }

    if (event && event.id === 'quality_check') {
      const ingredients = ['tea', 'milk', 'pearl', 'syrup'];
      const chosen = ingredients[Math.floor(Math.random() * ingredients.length)];
      const evt = JSON.parse(JSON.stringify(event));
      evt.desc = evt.desc + '（损失' + chosen + '的20%）';
      evt.choices[0].effect.lossIngredient = chosen;
      return evt;
    }

    if (event && event.id === 'equipment_failure') {
      return JSON.parse(JSON.stringify(event));
    }

    return event ? JSON.parse(JSON.stringify(event)) : null;
  },

  applyEffect(effect) {
    const state = window.GameState;

    switch (effect.type) {
      case 'price_discount': {
        const selectedIngredient = effect.ingredient || 'tea';
        if (state.inventory[selectedIngredient]) {
          state.inventory[selectedIngredient].price = Math.round(
            state.inventory[selectedIngredient].price * effect.discount
          );
          if (state.inventory[selectedIngredient].price < 1) state.inventory[selectedIngredient].price = 1;
        }
        break;
      }
      case 'price_mult': {
        if (effect.ingredient && state.inventory[effect.ingredient]) {
          state.inventory[effect.ingredient].price = Math.round(
            state.inventory[effect.ingredient].price * effect.multiplier
          );
        }
        break;
      }
      case 'lose_inventory': {
        if (effect.lossIngredient && state.inventory[effect.lossIngredient]) {
          const loss = Math.round(state.inventory[effect.lossIngredient].amount * effect.loss);
          state.inventory[effect.lossIngredient].amount = Math.max(0,
            state.inventory[effect.lossIngredient].amount - loss);
        } else {
          for (const key in state.inventory) {
            const loss = Math.round(state.inventory[key].amount * effect.loss);
            state.inventory[key].amount = Math.max(0, state.inventory[key].amount - loss);
          }
        }
        break;
      }
      case 'reputation_boost':
        state.reputation = Math.min(100, state.reputation + (effect.amount || 0));
        break;
      case 'none':
      case 'cost':
        break;
    }

    if (effect.cost) {
      state.cash -= effect.cost;
    }
  },

  removeEffect(effect) {
    const state = window.GameState;

    switch (effect.type) {
      case 'price_mult': {
        if (effect.ingredient && state.inventory[effect.ingredient]) {
          state.inventory[effect.ingredient].price = Math.round(
            state.inventory[effect.ingredient].price / effect.multiplier
          );
        }
        break;
      }
      case 'price_discount': {
        const selectedIngredient = effect.ingredient || 'tea';
        if (state.inventory[selectedIngredient]) {
          state.inventory[selectedIngredient].price = Math.round(
            state.inventory[selectedIngredient].price / effect.discount
          );
        }
        break;
      }
    }
  },

  tickActiveEvents() {
    const state = window.GameState;
    const toRemove = [];

    for (const evt of state.activeEvents) {
      evt.remainingDays--;
      if (evt.remainingDays <= 0) {
        toRemove.push(evt);
      }
    }

    for (const evt of toRemove) {
      window.EventSystem.removeEffect(evt);
      const idx = state.activeEvents.indexOf(evt);
      if (idx > -1) state.activeEvents.splice(idx, 1);
    }
  }
};