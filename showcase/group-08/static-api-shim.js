(function(){
  const LS_KEY = 'food_picker_data';
  const SEED = {
    locations: ['东海岸一饭', '东海岸二饭', '思源广场小吃', '校外周边外卖'],
    foods: [
      { id: 1, location: '东海岸一饭', name: '潮汕牛肉粿条汤', price: 15 },
      { id: 2, location: '东海岸一饭', name: '隆江猪脚饭', price: 16 },
      { id: 3, location: '东海岸一饭', name: '广式烧腊双拼饭', price: 18 },
      { id: 4, location: '东海岸一饭', name: '番茄鸡蛋面', price: 11 },
      { id: 5, location: '东海岸二饭', name: '麻辣香锅自选', price: 22 },
      { id: 6, location: '东海岸二饭', name: '铁板黑椒牛柳饭', price: 17 },
      { id: 7, location: '东海岸二饭', name: '石锅拌饭', price: 15 },
      { id: 8, location: '东海岸二饭', name: '鲜虾云吞面', price: 14 },
      { id: 9, location: '思源广场小吃', name: '烤冷面加蛋加肠', price: 10 },
      { id: 10, location: '思源广场小吃', name: '冰镇柠檬茶+鸡排', price: 16 },
      { id: 11, location: '思源广场小吃', name: '手工现包饺子', price: 13 },
      { id: 12, location: '思源广场小吃', name: '轻食鸡胸肉沙拉', price: 19 },
      { id: 13, location: '校外周边外卖', name: '麦当劳麦辣鸡腿堡套餐', price: 26 },
      { id: 14, location: '校外周边外卖', name: '潮汕砂锅海鲜粥', price: 24 },
      { id: 15, location: '校外周边外卖', name: '老坛酸菜鱼小份', price: 28 },
      { id: 16, location: '校外周边外卖', name: '杨国福自选麻辣烫', price: 21 }
    ],
    history: [
      { id: 1, food: '潮汕牛肉粿条汤', location: '东海岸一饭', price: 15, date: '2026-06-12 12:05:00' }
    ],
    favorites: [1, 5]
  };
  function load() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && Array.isArray(d.foods) && d.foods.length > 0) return d;
      }
    } catch(e) {}
    localStorage.setItem(LS_KEY, JSON.stringify(SEED));
    return JSON.parse(JSON.stringify(SEED));
  }
  function save(d) { localStorage.setItem(LS_KEY, JSON.stringify(d)); }
  load();

  const origFetch = window.fetch.bind(window);
  function jsonRes(obj, status) {
    return Promise.resolve(new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: {'Content-Type': 'application/json'}
    }));
  }
  window.fetch = async function(url, opts) {
    const u = String(url || '');
    if (u.indexOf('/api/') !== -1) {
      const d = load();
      const method = ((opts && opts.method) || 'GET').toUpperCase();
      let body = {};
      try { if (opts && opts.body) body = JSON.parse(opts.body); } catch(e) {}
      if (u.endsWith('/api/data') || u.endsWith('/api/export')) return jsonRes(d);
      if (u.endsWith('/api/history')) return jsonRes(d.history || []);
      if (u.endsWith('/api/import') && method === 'POST') {
        if (body && Array.isArray(body.locations) && Array.isArray(body.foods)) {
          save(body);
          return jsonRes({success: true});
        }
        return jsonRes({error: '数据格式错误'}, 400);
      }
      if (u.endsWith('/api/locations') && method === 'POST') {
        const nm = (body.name || '').trim();
        if (!nm) return jsonRes({error: '名称不能为空'}, 400);
        if (!d.locations.includes(nm)) d.locations.push(nm);
        save(d);
        return jsonRes({success: true, locations: d.locations});
      }
      if (u.endsWith('/api/foods') && method === 'POST') {
        const fid = Math.max(0, ...d.foods.map(x => Number(x.id) || 0)) + 1;
        d.foods.push({id: fid, location: body.location || '', name: body.name || '', price: Number(body.price) || 0});
        save(d);
        return jsonRes({success: true, foods: d.foods});
      }
      if (u.endsWith('/api/favorites') && method === 'POST') {
        const fid = Number(body.food_id);
        const idx = d.favorites.indexOf(fid);
        if (idx >= 0) d.favorites.splice(idx, 1); else d.favorites.push(fid);
        save(d);
        return jsonRes({favorites: d.favorites});
      }
      return jsonRes({success: true});
    }
    return origFetch(url, opts);
  };
})();
