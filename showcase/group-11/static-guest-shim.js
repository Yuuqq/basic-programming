(function(){
  if (!localStorage.getItem('is_guest') && !localStorage.getItem('auth_token')) {
    localStorage.setItem('is_guest', 'true');
  }
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  function jsonRes(obj, status) {
    return Promise.resolve(new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: {'Content-Type': 'application/json'}
    }));
  }
  window.fetch = function(url, opts) {
    const u = String(url || '');
    if (u.indexOf('/api/') !== -1) {
      const method = ((opts && opts.method) || 'GET').toUpperCase();
      let body = {};
      try { if (opts && opts.body) body = JSON.parse(opts.body); } catch(e) {}
      const users = JSON.parse(localStorage.getItem('pumpkin_local_users') || '{}');
      if (u.endsWith('/api/register') && method === 'POST') {
        const un = (body.username || '').trim();
        if (!un || (body.password || '').length < 6) return jsonRes({success:false, message:'用户名或密码格式不正确'}, 400);
        if (users[un]) return jsonRes({success:false, message:'用户名已存在'}, 400);
        users[un] = { id: Object.keys(users).length + 1, username: un, password: body.password, data: {} };
        localStorage.setItem('pumpkin_local_users', JSON.stringify(users));
        return jsonRes({success:true, token:'local_'+un, user:{id:users[un].id, username:un}});
      }
      if (u.endsWith('/api/login') && method === 'POST') {
        const un = (body.username || '').trim();
        if (!users[un] || users[un].password !== body.password) return jsonRes({success:false, message:'用户名或密码错误（可使用游客模式或先注册本地账号）'}, 401);
        return jsonRes({success:true, token:'local_'+un, user:{id:users[un].id, username:un}});
      }
      if (u.endsWith('/api/game-data/sync')) {
        return jsonRes({success:true, synced_data: (body.local_data || {})});
      }
      if (u.endsWith('/api/game-data/get')) {
        return jsonRes({success:true, data:{}});
      }
      if (u.endsWith('/api/game-data/clear') || u.endsWith('/api/user/delete')) {
        return jsonRes({success:true});
      }
      return jsonRes({success:true});
    }
    return origFetch ? origFetch(url, opts) : Promise.reject(new Error('fetch unavailable'));
  };
})();
