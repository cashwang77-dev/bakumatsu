// 幕末謀略錄：旅籠的旅人留言帳、結局頁的「大家走到哪裡」。
// 詞句表只能往後加，不能改順序或刪除：線上存的是編號，改了舊留言會變成別句。
PLAZA.init({
  game: 'bakumatsu',
  theme: { bg: '#12101a', fg: '#f4efe2', accent: '#ffd98a', line: '#cfc4a4', btn: '#26222f', radius: '4px', font: '"DotGothic16","Microsoft JhengHei",sans-serif' },
  words: {
    foe: ['近江屋的刺客', '新選組', '見迴組', '賭場的老大', '攔路的浪人', '論戰'],
    do: ['把傷養好', '多帶幾包藥', '把同伴都叫齊', '好好睡一覺', '換把好刀', '泡個澡', '跟鎮上的人說說話'],
    who: ['阿龍', '中岡', '以藏', '乙女姊姊', '勝老師', '桂先生', '西鄉先生', '登勢'],
    place: ['土佐', '京都', '長崎', '江戶', '神戶', '馬關', '霧島山', '伏見']
  },
  lines: [
    ['遇上{0}之前，先{1}。', 'foe', 'do'],
    ['我輸給{0}三次。後來先{1}，就過了。', 'foe', 'do'],
    ['{0}說的話，我到現在還記得。', 'who'],
    ['要是能重來，我想多陪{0}走一段。', 'who'],
    ['今晚也住這裡。明天往{0}去。', 'place'],
    ['路過{0}，記得多走幾步。', 'place'],
    ['後面的路很長。先{0}再走。', 'do'],
    ['走到這裡的人，辛苦了。'],
    ['{0}，謝謝你。', 'who'],
    ['{0}，對不起。', 'who'],
    ['我選了自己的路，不後悔。'],
    ['我想再走一次，走另一條路。']
  ]
});
(function () {
  var E = ['kaientai', 'muketsu', 'oumiya', 'taika', 'tosa', 'tokai', 'hadan', 'kirishima', 'yume', 'kage']; // 順序固定，只能往後加
  window.PZ = {
    inn: function () { return PLAZA.open({ id: 'road', title: '旅人留言帳', sub: '翻開的都是別的旅人寫的。', only: [0, 1, 2, 3, 4, 5, 6, 7] }); },
    end: function (k, ends) {
      var i = E.indexOf(k), got = {}; if (i < 0) return Promise.resolve();
      try { got = JSON.parse(localStorage.getItem('bmk_rpg_end') || '{}'); } catch (e) { }
      return PLAZA.open({
        poll: { id: 'end', each: true, mine: i, title: '你走到了「' + ends[k].n + '」', see: '看看其他人走到哪裡', opts: E.map(function (x) { return x === k || got[x] ? ends[x].n : '？？？'; }) },
        id: 'end', title: '留言帳的最後一頁', btn: '翻到最後一頁', only: [8, 9, 3, 10, 11, 7]
      });
    }
  };
})();
