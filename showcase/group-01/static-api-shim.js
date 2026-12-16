(function(){
  let _dataPromise = null;
  function loadData() {
    if (!_dataPromise) {
      _dataPromise = origFetch('./static_api.json').then(r => r.json());
    }
    return _dataPromise;
  }
  const origFetch = window.fetch.bind(window);
  function jsonResp(obj, status) {
    return new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  window.fetch = async function(input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url) || '';
    if (urlStr.indexOf('/api/') !== -1) {
      const data = await loadData();
      const u = new URL(urlStr, window.location.href);
      const p = u.pathname;
      if (p.endsWith('/api/overview')) return jsonResp(data.overview);
      if (p.endsWith('/api/movies')) return jsonResp(data.movies);
      if (p.endsWith('/api/trends')) return jsonResp(data.trends);
      if (p.endsWith('/api/yearly_all')) return jsonResp(data.yearly_all);
      if (p.endsWith('/api/analysis-data')) return jsonResp(data.analysis_data);
      if (p.endsWith('/api/negative_topics')) return jsonResp(data.negative_topics);
      const mMovie = p.match(/\/api\/movie\/([^\/]+)$/);
      if (mMovie) {
        const md = data.movie_details[decodeURIComponent(mMovie[1])];
        return md ? jsonResp(md) : jsonResp({error: '电影不存在'}, 404);
      }
      const mYearly = p.match(/\/api\/yearly\/(\d+)$/);
      if (mYearly) {
        const yd = data.yearly[mYearly[1]];
        return yd ? jsonResp(yd) : jsonResp({error: '无数据'}, 404);
      }
      if (p.endsWith('/api/search')) {
        const q = (u.searchParams.get('q') || '').trim().toLowerCase();
        if (!q) return jsonResp([]);
        const res = data.movies.filter(m =>
          (m.片名 || '').toLowerCase().includes(q) ||
          (m.导演 || '').toLowerCase().includes(q) ||
          (m.主演 || '').toLowerCase().includes(q)
        ).slice(0, 10);
        return jsonResp(res);
      }
      if (p.endsWith('/api/compare')) {
        const id1 = u.searchParams.get('id1') || '';
        const id2 = u.searchParams.get('id2') || '';
        const m1 = data.movie_details[id1];
        const m2 = data.movie_details[id2];
        if (!m1 || !m2) return jsonResp({error: '电影不存在'}, 404);
        const pack = (md) => ({
          movie_id: md.movie_id, 片名: md.片名, 年份: md.年份, 豆瓣评分: md.豆瓣评分,
          导演: md.导演, 主演: md.主演, 类型: md.类型, 片长: md.片长,
          海报: md.海报, label: md.label, 评论总数: md.评论总数,
          评分分布: md.评分分布, 情感数据: md.情感数据, AI总结: md.AI总结
        });
        return jsonResp({ movie1: pack(m1), movie2: pack(m2) });
      }
    }
    return origFetch(input, init);
  };
})();
