(() => {
'use strict';

const PRICE_STEPS = Object.freeze([
  { minimumCoins: 3000, multiplier: 5 },
  { minimumCoins: 2000, multiplier: 4 },
  { minimumCoins: 1000, multiplier: 2 },
  { minimumCoins: 0, multiplier: 1 }
]);

function priceMultiplier(coins) {
  const balance = Math.max(0, Number(coins) || 0);
  return PRICE_STEPS.find(step => balance >= step.minimumCoins).multiplier;
}

function calculatePrice(basePrice, coins) {
  const base = Math.max(0, Number(basePrice) || 0);
  return Math.ceil(base * priceMultiplier(coins));
}

const api = Object.freeze({ priceMultiplier, calculatePrice });
if (typeof window !== 'undefined') window.ReMindEconomy = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
