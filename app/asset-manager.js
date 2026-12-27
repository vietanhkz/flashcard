(() => {
  'use strict';

  // Local-only visual asset registry. It deliberately has no storage or gameplay
  // dependencies: resolving or preloading art must never alter a player save.
  const VERSION = '4.0.0-visual.7';
  const FALLBACK = './assets/challenge-arena.svg';
  const registry = Object.freeze({
    'arena.background': './assets/challenge-arena.svg',
    'arena.hero': './assets/arena/hero-spirit-premium.png',
    'arena.boss.dragon': './assets/arena/boss-dragon-premium.png',
    'arena.monster': './assets/arena/monster-slime-premium.png',
    'arena.monster.slime': './assets/arena/monster-slime-premium.png',
    'arena.monster.wolf': './assets/arena/monster-wolf-premium.png',
    'arena.monster.guardian': './assets/arena/monster-guardian-premium.png',
    'arena.monster.knight': './assets/arena/monster-knight-premium.png',
    'world.vuonLua': './assets/shops/vuon-lua-bg.svg',
    'item.heart': './assets/items/heart-premium.png',
    'item.help': './assets/items/help-premium.png',
    'item.skip': './assets/items/skip-premium.png',
    'item.time30': './assets/items/time30-premium.png',
    'item.time60': './assets/items/time60-premium.png',
    'item.time300': './assets/items/time300-premium.png',
    'item.doubleGold': './assets/items/double-gold-premium.png',
    'item.xpPotion': './assets/items/xp-potion-premium.png',
    'item.xpBoost': './assets/items/xp-boost-premium.png',
    'item.streakShield': './assets/items/streak-shield-premium.png',
    'item.fireCharm': './assets/items/fire-charm-premium.png',
    'item.phoenixFeather': './assets/items/phoenix-feather-premium.png',
    'item.reviveHeart': './assets/items/fire-heart-premium.png',
    'spirit.cat': './assets/spirits/cat-stage-1-premium.png',
    'spirit.cat.1': './assets/spirits/cat-stage-1-premium.png',
    'spirit.cat.2': './assets/spirits/cat-stage-2-premium.png',
    'spirit.cat.3': './assets/spirits/cat-stage-3-premium.png',
    'spirit.cat.4': './assets/spirits/cat-stage-4-premium.png',
    'spirit.dog': './assets/spirits/dog-stage-1-premium.png',
    'spirit.dog.1': './assets/spirits/dog-stage-1-premium.png',
    'spirit.dog.2': './assets/spirits/dog-stage-2-premium.png',
    'spirit.dog.3': './assets/spirits/dog-stage-3-premium.png',
    'spirit.dog.4': './assets/spirits/dog-stage-4-premium.png',
    'spirit.dragon': './assets/spirits/dragon-stage-1-premium.png',
    'spirit.dragon.1': './assets/spirits/dragon-stage-1-premium.png',
    'spirit.dragon.2': './assets/spirits/dragon-stage-2-premium.png',
    'spirit.dragon.3': './assets/spirits/dragon-stage-3-premium.png',
    'spirit.dragon.4': './assets/spirits/dragon-stage-4-premium.png',
    'spirit.phoenix': './assets/spirits/phoenix-stage-1-premium.png',
    'spirit.phoenix.1': './assets/spirits/phoenix-stage-1-premium.png',
    'spirit.phoenix.2': './assets/spirits/phoenix-stage-2-premium.png',
    'spirit.phoenix.3': './assets/spirits/phoenix-stage-3-premium.png',
    'spirit.phoenix.4': './assets/spirits/phoenix-stage-4-premium.png'
  });

  const cache = new Map();
  const isSafeLocalPath = value =>
    typeof value === 'string' &&
    value.startsWith('./assets/') &&
    !value.includes('..') &&
    !/^(?:https?:|data:|blob:|file:|\\\\)/i.test(value);

  function resolve(id, options = {}) {
    const candidate = registry[id];
    if (isSafeLocalPath(candidate)) return candidate;
    const fallback = options.fallback;
    return isSafeLocalPath(fallback) ? fallback : FALLBACK;
  }

  function prefersReducedMotion() {
    try {
      return !!(globalThis.matchMedia &&
        globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function fallbackFor(src) {
    if (src.includes('/items/')) return './assets/items/heart.svg';
    if (src.endsWith('/arena/hero-spirit.svg') || src.endsWith('/arena/hero-spirit-premium.png')) return './assets/spirits/phoenix-stage-1.svg';
    if (src.endsWith('/arena/boss-dragon.svg') || src.endsWith('/arena/boss-dragon-premium.png')) return './assets/arena/boss-dragon.svg';
    const spiritPrefix = './assets/spirits/';
    if (src.startsWith(spiritPrefix)) {
      const species = src.slice(spiritPrefix.length).split('-stage-')[0];
      if (['cat', 'dog', 'dragon', 'phoenix'].includes(species)) return spiritPrefix + species + '-stage-1.svg';
    }
    return FALLBACK;
  }

  function installImageFallbacks() {
    const doc = globalThis.document;
    if (!doc || typeof doc.addEventListener !== 'function') return;
    doc.addEventListener('error', event => {
      const target = event.target;
      if (!target || String(target.tagName).toUpperCase() !== 'IMG') return;
      const src = typeof target.getAttribute === 'function' ? target.getAttribute('src') : target.src;
      if (!isSafeLocalPath(src)) return;
      const fallback = fallbackFor(src);
      if (src === fallback || (target.getAttribute && target.getAttribute('data-remind-fallback') === '1')) return;
      if (typeof target.setAttribute === 'function') target.setAttribute('data-remind-fallback', '1');
      target.src = fallback;
    }, true);
  }

  function preload(ids) {
    const list = Array.isArray(ids) ? ids : [ids];
    if (typeof globalThis.Image !== 'function') {
      return Promise.resolve(list.map(id => ({ id, status: 'skipped' })));
    }
    return Promise.all(list.map(id => {
      const src = resolve(id);
      if (cache.has(src)) return cache.get(src);
      const task = new Promise(resolveResult => {
        const image = new globalThis.Image();
        image.onload = () => resolveResult({ id, src, status: 'loaded' });
        image.onerror = () => {
          const fallback = fallbackFor(src);
          if (fallback === src) {
            resolveResult({ id, src, status: 'missing' });
            return;
          }
          const fallbackImage = new globalThis.Image();
          fallbackImage.onload = () => resolveResult({ id, src: fallback, status: 'fallback' });
          fallbackImage.onerror = () => resolveResult({ id, src: fallback, status: 'missing' });
          fallbackImage.src = fallback;
        };
        image.src = src;
      });
      cache.set(src, task);
      return task;
    }));
  }

  function imageAttributes(id, options = {}) {
    const src = resolve(id, options);
    const alt = typeof options.alt === 'string' ? options.alt : '';
    const loading = options.loading === 'eager' ? 'eager' : 'lazy';
    return { src, alt, loading, decoding: 'async' };
  }

  function list() {
    return Object.freeze(Object.entries(registry).map(([id, src]) => Object.freeze({ id, src })));
  }

  function getInfo() {
    return Object.freeze({
      version: VERSION,
      count: Object.keys(registry).length,
      cached: cache.size,
      reducedMotion: prefersReducedMotion(),
      localOnly: true
    });
  }

  installImageFallbacks();

  globalThis.ReMindAssets = Object.freeze({
    version: VERSION,
    resolve,
    preload,
    imageAttributes,
    list,
    prefersReducedMotion,
    getInfo
  });
})();
