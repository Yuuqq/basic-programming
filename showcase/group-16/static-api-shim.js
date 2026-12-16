(function(){
  const LS_KEY = 'stu_group16_books_user';
  let _booksPromise = null;
  function getBooks() {
    if (!_booksPromise) _booksPromise = origFetch('./books_data.json').then(r => r.json());
    return _booksPromise;
  }
  function getUser() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch(e) {}
    return { favorites: [], read: [] };
  }
  function saveUser(u) { localStorage.setItem(LS_KEY, JSON.stringify(u)); }
  const origFetch = window.fetch.bind(window);
  function jsonRes(obj, status) {
    return new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  window.fetch = async function(input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url) || '';
    if (urlStr.indexOf('/api/') !== -1) {
      const u = new URL(urlStr, window.location.href);
      const p = u.pathname;
      const method = ((init && init.method) || 'GET').toUpperCase();
      let body = {};
      try { if (init && init.body) body = JSON.parse(init.body); } catch(e) {}
      if (p.endsWith('/api/books')) return jsonRes(await getBooks());
      if (p.endsWith('/api/grades')) {
        const bs = await getBooks();
        return jsonRes(Array.from(new Set(bs.map(b => b.grade).filter(Boolean))).sort());
      }
      if (p.endsWith('/api/search')) {
        const q = (u.searchParams.get('q') || '').trim().toLowerCase();
        const g = (u.searchParams.get('grade') || '').trim();
        const bs = await getBooks();
        const res = bs.filter(b => {
          if (g && (b.grade || '') !== g) return false;
          if (!q) return true;
          return (b.title||'').toLowerCase().includes(q) ||
                 (b.author||'').toLowerCase().includes(q) ||
                 (b.intro||'').toLowerCase().includes(q) ||
                 (b.background||'').toLowerCase().includes(q) ||
                 (b.author_life||'').toLowerCase().includes(q);
        });
        return jsonRes(res);
      }
      const mBook = p.match(/\/api\/book\/(\d+)$/);
      if (mBook) {
        const bs = await getBooks();
        const b = bs.find(x => String(x.id) === mBook[1]);
        return b ? jsonRes(b) : jsonRes({error: '书籍不存在'}, 404);
      }
      if (p.endsWith('/api/user/status')) return jsonRes(getUser());
      if (p.endsWith('/api/favorites')) {
        const ud = getUser();
        if (method === 'GET') return jsonRes(ud.favorites);
        const key = `${body.title}_${body.grade}`;
        if (method === 'POST' && !ud.favorites.includes(key)) ud.favorites.push(key);
        if (method === 'DELETE') ud.favorites = ud.favorites.filter(k => k !== key);
        saveUser(ud);
        return jsonRes({ favorites: ud.favorites });
      }
      if (p.endsWith('/api/read')) {
        const ud = getUser();
        if (method === 'GET') return jsonRes(ud.read);
        const key = `${body.title}_${body.grade}`;
        if (method === 'POST' && !ud.read.includes(key)) ud.read.push(key);
        if (method === 'DELETE') ud.read = ud.read.filter(k => k !== key);
        saveUser(ud);
        return jsonRes({ read: ud.read });
      }
    }
    return origFetch(input, init);
  };
})();
