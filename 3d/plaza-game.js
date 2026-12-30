// 幕末謀略錄 3D 版：標題頁的旅人留言帳、各章結局比例。
// 詞句表與投票選項只能往後加，不能改順序或刪除：線上存的是編號，改了舊留言會變成別句。
PLAZA.init({
  game: 'bakumatsu3d',
  theme: { bg: '#12101a', fg: '#f4efe2', accent: '#ffd98a', line: '#8d8468', btn: '#26222f', radius: '6px' },
  words: {
    foe: ['捕方頭黑田', '無名劍客', '長槍捕方', '提燈的捕方', '鬼塚'],
    do: ['先集中打同一個人', '打滿他的架勢條', '蓄力時打斷他', '擺出居合時用短銃', '整隊防禦撐過去', '留著氣力給三吉'],
    who: ['龍馬', '三吉', '阿龍', '登勢', '無名劍客'],
    place: ['京都夜巷', '寺田屋']
  },
  lines: [
    ['遇到{0}，{1}。', 'foe', 'do'],
    ['我輸給{0}好幾次。後來{1}，就過了。', 'foe', 'do'],
    ['{0}說的話，我記住了。', 'who'],
    ['要是能重來，我想多聽{0}說幾句。', 'who'],
    ['{0}，謝謝你。', 'who'],
    ['走到{0}，記得多調查幾個地方。', 'place'],
    ['我選了自己的路，不後悔。'],
    ['我想再走一次，選別的回答。'],
    ['走到這裡的人，辛苦了。'],
    ['天快亮了，再撐一下。']
  ]
});
window.PZ = {
  on: function () { return PLAZA.on; },
  board: function () { return PLAZA.open({ id: 'road', title: '旅人留言帳', sub: '翻開的都是別的旅人寫的。' }); },
  // i：第幾個結局（0、1＝原本的路線，2、3＝另一條路線）；seen：各結局看過沒有
  end: function (chapter, i, names, seen) {
    return PLAZA.open({
      poll: { id: 'e-' + chapter, each: true, mine: i, title: '你走到了「' + names[i] + '」', see: '看看其他人走到哪裡', opts: names.map(function (n, j) { return j === i || seen[j] ? n : '？？？'; }) },
      id: 'road', title: '旅人留言帳', btn: '翻開留言帳'
    });
  }
};
