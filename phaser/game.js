// 幕末謀略錄 Phaser 3 引擎試作版：土佐城下町 + 回合制戰鬥
const W = 960, H = 540, T = 48, MW = 40, MH = 30;
const IMG = '../img/';
const FONT = '"Noto Serif TC", serif';
const SHEETS = ['ryoma', 'man', 'man2', 'wom', 'wom2', 'old', 'girl', 'monk', 'sam', 'sam2'];
const DIRS = ['down', 'up', 'left', 'right'];
const R = (a, b) => a + Math.random() * (b - a);
const RI = (a, b) => Math.floor(R(a, b + 1));

// ---- 遊戲狀態 ----
const GS = {
  gold: 50, bossWin: false,
  party: [
    { id: 'ryoma', n: '龍馬', face: 'face_ryoma', lv: 3, exp: 0, mhp: 48, hp: 48, mmp: 10, mp: 10, atk: 13, def: 6, spd: 6, sk: { n: '北辰一刀流', mp: 3, kind: 'atk', mul: 1.8 } },
    { id: 'ryo', n: '阿龍', face: 'face_ryo', lv: 3, exp: 0, mhp: 34, hp: 34, mmp: 16, mp: 16, atk: 8, def: 4, spd: 9, sk: { n: '月琴之癒', mp: 4, kind: 'heal', amt: 22 } },
  ],
};
const need = lv => Math.floor(4 * lv ** 2.2);
const FOES = {
  dog: { n: '野犬', img: 'foe_dog', hp: 22, atk: 9, def: 2, spd: 8, exp: 6, gold: 4 },
  bandit: { n: '山賊', img: 'foe_bandit', hp: 30, atk: 11, def: 3, spd: 5, exp: 9, gold: 12 },
  inoshishi: { n: '山豬', img: 'foe_inoshishi', hp: 36, atk: 12, def: 4, spd: 4, exp: 10, gold: 6 },
  ronin: { n: '不良浪人', img: 'foe_ronin', hp: 80, atk: 13, def: 5, spd: 7, exp: 40, gold: 60, boss: true },
};

// ---- 城下町配置（格座標）----
const HOUSES = [
  [3, 5, 6, 4, '旅籠', 0x8a5a3a, 'inn'], [11, 5, 5, 4, '道具屋', 0x5a6a7a, 'shop'],
  [24, 5, 6, 4, '茶屋', 0x7a4a4a, 'tea'], [32, 5, 5, 4, '武具屋', 0x4a5a4a, 'shop'],
  [3, 17, 5, 4, '蕎麥屋', 0x6a5a3a, 'soba'], [10, 17, 6, 4, '寺子屋', 0x5a5a6a, 'school'],
  [24, 17, 5, 4, '髮結床', 0x6a4a5a, 'shop'], [31, 17, 6, 4, '瓦版屋', 0x4a4a4a, 'news'],
];
const PROPS = [
  ['to_sakura', 9.5, 11.6, 1.2], ['to_sakura', 30.5, 11.6, 1.2], ['to_willow', 17, 9.5, 1.1],
  ['to_well', 23, 16.2, .8], ['to_kosatsu', 22.6, 10.8, .8], ['to_lantern', 17.3, 15.8, .6],
  ['to_lantern', 22.7, 15.8, .6], ['to_nobori', 29.8, 10.6, .7], ['to_stall', 14, 16, .9],
  ['to_pine', 6, 23.5, 1.1], ['to_pine', 33, 24, 1.1], ['to_jizo', 19, 23.6, .6],
];
const NPCS = [
  { k: 'man', x: 8, y: 13, t: ['土佐的武市先生最近成立了勤王黨，年輕人都很熱血呢。', '聽說江戶來了黑船……世道要變了。'] },
  { k: 'wom', x: 26, y: 13, t: ['茶屋的糰子很好吃喔！累了就進去歇歇吧。'] },
  { k: 'old', x: 14, y: 10, t: ['龍馬啊，你小時候還是個愛哭鬼，現在倒是長得人高馬大了。'] },
  { k: 'girl', x: 20, y: 18, t: ['城外的草原有野狗跟山豬，很危險喔！'] },
  { k: 'monk', x: 29, y: 15, t: ['南無阿彌陀佛……東邊大街上站著一個凶神惡煞的浪人。'] },
  { k: 'man2', x: 5, y: 14, t: ['（這是 Phaser 引擎試作版。方向鍵移動、Shift 奔跑、空白鍵對話，也可以直接點畫面移動。）'] },
  { k: 'wom2', x: 35, y: 11, t: ['乙女姊姊又在練劍了，龍馬你可別偷懶。'] },
];

class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    const { width } = this.scale;
    const bar = this.add.rectangle(width / 2 - 200, H / 2, 0, 8, 0xd8b060).setOrigin(0, .5);
    this.add.text(width / 2, H / 2 - 30, '載入中…', { fontFamily: FONT, fontSize: 22, color: '#e8d8b0' }).setOrigin(.5);
    this.load.on('progress', p => bar.width = 400 * p);
    this.load.setPath(IMG);
    for (const k of SHEETS) this.load.spritesheet(k, 'spr_' + k + '.png', { frameWidth: 96, frameHeight: 96 });
    ['tt_dirt', 'tt_pave', 'tt_roof', 'tt_kabe', 'wt_water', 'wt_grass', 'tt_ishi'].forEach(k => this.load.image(k, k + '.png'));
    PROPS.forEach(p => this.load.image(p[0], p[0] + '.png'));
    ['cut_title.jpg', 'cut_tosa.jpg', 'bbg_town.jpg', 'bbg_plain.jpg', 'face_ryoma.png', 'face_ryo.png']
      .forEach(f => this.load.image(f.split('.')[0], f));
    Object.values(FOES).forEach(f => this.load.image(f.img, f.img + '.png'));
  }
  create() {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xffc0d0).fillEllipse(6, 4, 12, 8).generateTexture('petal', 12, 8).clear();
    g.fillStyle(0xffffff).fillCircle(4, 4, 4).generateTexture('dot', 8, 8).clear();
    g.fillStyle(0xffe080).fillRect(0, 0, 3, 14).generateTexture('spark', 3, 14).destroy();
    for (const k of SHEETS) DIRS.forEach((d, i) => this.anims.create({
      key: `${k}-${d}`, frames: this.anims.generateFrameNumbers(k, { frames: [i * 2 + 1, i * 2, 8 + i, i * 2] }), frameRate: 8, repeat: -1,
    }));
    document.fonts.ready.then(() => {
      const q = new URLSearchParams(location.search).get('s');
      if (!q) return this.scene.start('Title');
      window.JUMP = q; this.scene.start('Town');
    });
  }
}

class Title extends Phaser.Scene {
  constructor() { super('Title'); }
  create() {
    cover(this, 'cut_title');
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, .35);
    const t = this.add.text(W / 2, 170, '幕末謀略錄', { fontFamily: FONT, fontSize: 72, fontStyle: '900', color: '#f4e4c0', stroke: '#3a1a0a', strokeThickness: 8 }).setOrigin(.5).setAlpha(0);
    const s = this.add.text(W / 2, 250, '～龍馬奔走記～　Phaser 引擎試作版', { fontFamily: FONT, fontSize: 24, color: '#e8d0a0', stroke: '#000', strokeThickness: 4 }).setOrigin(.5).setAlpha(0);
    const p = this.add.text(W / 2, 400, '按任意鍵或點擊開始', { fontFamily: FONT, fontSize: 22, color: '#fff' }).setOrigin(.5).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, y: 180, duration: 1200, ease: 'Cubic.out' });
    this.tweens.add({ targets: s, alpha: 1, delay: 600, duration: 1000 });
    this.tweens.add({ targets: p, alpha: { from: 0, to: 1 }, delay: 1400, duration: 800, yoyo: true, repeat: -1 });
    petals(this);
    const go = () => { this.cameras.main.fadeOut(500); this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Town')); };
    this.input.keyboard.once('keydown', go); this.input.once('pointerdown', go);
  }
}

class Town extends Phaser.Scene {
  constructor() { super('Town'); }
  create() {
    const WW = MW * T, WH = MH * T;
    this.physics.world.setBounds(0, 0, WW, WH);
    this.walls = this.physics.add.staticGroup();
    const ts = (k, x, y, w, h, sc = .25) => this.add.tileSprite(x * T, y * T, w * T, h * T, k).setOrigin(0).setTileScale(sc);
    const wall = (x, y, w, h) => { const r = this.add.zone(x, y, w, h).setOrigin(0); this.walls.add(r); return r; };
    // 地面
    ts('tt_dirt', 0, 0, MW, MH);
    ts('wt_grass', 0, 24, MW, 6, .35);
    ts('tt_pave', 0, 12, MW, 3, .3);
    ts('tt_pave', 18, 3, 4, 21, .3);
    // 北側護城河與石垣
    const water = ts('wt_water', 0, 0, MW, 2, .35);
    this.tweens.add({ targets: water, tilePositionX: 128, duration: 6000, repeat: -1 });
    ts('tt_ishi', 0, 2, MW, 1, .25);
    wall(0, 0, WW, 3 * T);
    this.add.text(20 * T, 1 * T, '高知城　御堀', { fontFamily: FONT, fontSize: 20, color: '#e0f0ff', stroke: '#002', strokeThickness: 4 }).setOrigin(.5).setDepth(5);
    // 房屋
    this.doors = [];
    for (const [x, y, w, h, n, tint, kind] of HOUSES) {
      const px = x * T, py = y * T, pw = w * T, ph = h * T, roofH = ph * .55, bottom = py + ph;
      const c = this.add.container(0, 0).setDepth(bottom);
      c.add(this.add.rectangle(px + pw / 2 + 6, bottom + 6, pw, 14, 0x000000, .25));
      c.add(this.add.tileSprite(px, py + roofH, pw, ph - roofH, 'tt_kabe').setOrigin(0).setTileScale(1.5));
      c.add(this.add.tileSprite(px - 8, py, pw + 16, roofH, 'tt_roof').setOrigin(0).setTileScale(.3).setTint(lighten(tint, .45)));
      c.add(this.add.rectangle(px - 8, py + roofH - 4, pw + 16, 8, 0x2a1a10).setOrigin(0));
      const dx = px + pw / 2;
      c.add(this.add.rectangle(dx, bottom - 26, 44, 52, 0x2a1a0e));
      c.add(this.add.rectangle(dx, bottom - 44, 52, 22, kind === 'tea' ? 0xb03020 : 0x2a3a6a));
      c.add(this.add.text(dx, bottom - 44, n, { fontFamily: FONT, fontSize: 13, color: '#fff' }).setOrigin(.5));
      wall(px, py + 10, pw, ph - 10);
      this.doors.push({ x: dx, y: bottom + 18, n, kind });
    }
    // 擺設
    for (const [k, x, y, sc] of PROPS) {
      const img = this.add.image(x * T, y * T, k).setOrigin(.5, 1).setScale(sc).setDepth(y * T);
      const bw = img.displayWidth * .3; wall(x * T - bw / 2, y * T - 18, bw, 16);
    }
    this.add.text(20 * T, 25 * T, '～ 城外草原（會遇敵）～', { fontFamily: FONT, fontSize: 16, color: '#fff8d0', stroke: '#230', strokeThickness: 4 }).setOrigin(.5).setDepth(5);

    // 主角
    this.player = this.physics.add.sprite(20 * T, 13.5 * T, 'ryoma', 0).setScale(.62).setOrigin(.5, .92).setCollideWorldBounds(true);
    this.player.body.setSize(36, 20).setOffset(30, 68);
    this.dir = 'down';
    this.physics.add.collider(this.player, this.walls);
    // NPC
    this.npcs = this.physics.add.group();
    for (const d of NPCS) this.addNpc(d);
    if (!GS.bossWin) this.boss = this.addNpc({ k: 'sam2', x: 37, y: 13, t: null, still: true });
    this.physics.add.collider(this.npcs, this.walls);
    this.physics.add.collider(this.player, this.npcs);

    // 相機
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WW, WH).startFollow(this.player, true, .12, .12).setZoom(1).fadeIn(600);
    petals(this);
    this.add.rectangle(W / 2, H / 2, W, H).setScrollFactor(0).setDepth(9500).setStrokeStyle(80, 0x000000, .18);

    // HUD
    this.hud = this.add.text(14, 10, '', { fontFamily: FONT, fontSize: 18, color: '#fff', stroke: '#000', strokeThickness: 4 }).setScrollFactor(0).setDepth(9999);
    this.toast('土佐・高知城下', 2200);

    // 輸入
    this.keys = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SHIFT,SPACE,ENTER');
    this.input.keyboard.on('keydown-SPACE', () => this.act());
    this.input.keyboard.on('keydown-ENTER', () => this.act());
    this.input.on('pointerdown', (p, over) => {
      if (this.dlg) return this.next();
      const npc = over.find(o => o.npc);
      if (npc && Phaser.Math.Distance.Between(npc.x, npc.y, this.player.x, this.player.y) < 110) return this.talk(npc);
      this.target = { x: p.worldX, y: p.worldY };
      this.tapFx(p.worldX, p.worldY);
    });
    this.grassStep = 0; this.nextEnc = R(500, 1100);
    this.events.on('wake', () => { this.cameras.main.fadeIn(500); this.busy = false; this.refreshHud(); if (GS.bossWin && this.boss) { this.boss.destroy(); this.boss = null; } });
    this.refreshHud();
    if (window.JUMP && window.JUMP !== 'town') { const j = window.JUMP; window.JUMP = null; this.time.delayedCall(400, () => this.battle(j)); }
  }
  addNpc(d) {
    const s = this.npcs.create(d.x * T, d.y * T, d.k, 0).setScale(.6).setOrigin(.5, .92).setInteractive();
    s.body.setSize(36, 20).setOffset(30, 68); s.setPushable(false);
    s.npc = d; s.dir = 'down'; s.home = { x: s.x, y: s.y }; s.timer = R(500, 2500);
    if (d.still) s.setFrame(4);
    return s;
  }
  refreshHud() { const p = GS.party; this.hud.setText(`金 ${GS.gold} 兩　｜　${p.map(m => `${m.n} Lv${m.lv} HP${m.hp}/${m.mhp}`).join('　')}`); }
  toast(msg, ms = 1800) {
    const t = this.add.text(W / 2, 70, msg, { fontFamily: FONT, fontSize: 26, color: '#fff', backgroundColor: '#000000aa', padding: { x: 18, y: 8 } }).setOrigin(.5).setScrollFactor(0).setDepth(9999).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, y: 60, duration: 300, hold: ms, yoyo: true, onComplete: () => t.destroy() });
  }
  tapFx(x, y) {
    const c = this.add.circle(x, y, 6).setStrokeStyle(2, 0xffffff).setDepth(9000);
    this.tweens.add({ targets: c, radius: 22, alpha: 0, duration: 400, onComplete: () => c.destroy() });
  }
  // 對話框
  say(lines, cb) {
    this.busy = true; this.player.setVelocity(0); this.player.anims.stop();
    const box = this.add.container(0, 0).setScrollFactor(0).setDepth(10000);
    box.add(this.add.rectangle(W / 2, H - 90, W - 60, 140, 0x0a0806, .9).setStrokeStyle(3, 0xd8b060));
    const tx = this.add.text(60, H - 145, '', { fontFamily: FONT, fontSize: 22, color: '#f4ead8', wordWrap: { width: W - 120, useAdvancedWrap: true }, lineSpacing: 8 });
    const arrow = this.add.text(W - 60, H - 40, '▼', { fontSize: 18, color: '#d8b060' }).setOrigin(.5);
    this.tweens.add({ targets: arrow, y: H - 34, duration: 400, yoyo: true, repeat: -1 });
    box.add([tx, arrow]); box.setAlpha(0); this.tweens.add({ targets: box, alpha: 1, duration: 150 });
    this.dlg = { box, tx, lines: [...lines], cb, typing: null };
    this.next();
  }
  next() {
    const d = this.dlg; if (!d) return;
    if (d.typing) { d.typing.remove(); d.typing = null; d.tx.setText(d.cur); return; }
    if (!d.lines.length) { d.box.destroy(); this.dlg = null; this.time.delayedCall(120, () => { this.busy = false; d.cb && d.cb(); }); return; }
    d.cur = d.lines.shift(); let i = 0; d.tx.setText('');
    d.typing = this.time.addEvent({ delay: 28, repeat: d.cur.length - 1, callback: () => { d.tx.setText(d.cur.slice(0, ++i)); if (i >= d.cur.length) d.typing = null; } });
  }
  act() {
    if (this.dlg) return this.next();
    if (this.busy) return;
    const p = this.player, v = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[this.dir];
    const fx = p.x + v[0] * 40, fy = p.y + v[1] * 40;
    let best = null, bd = 80;
    this.npcs.getChildren().forEach(n => { const dd = Phaser.Math.Distance.Between(n.x, n.y, fx, fy); if (dd < bd) { bd = dd; best = n; } });
    if (best) return this.talk(best);
    const door = this.doors.find(d => Phaser.Math.Distance.Between(d.x, d.y, p.x, p.y) < 50);
    if (door) return this.enter(door);
  }
  talk(n) {
    const dx = this.player.x - n.x, dy = this.player.y - n.y;
    n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    n.setVelocity(0); n.anims.stop(); n.setFrame(DIRS.indexOf(n.dir) * 2);
    this.target = null;
    if (n === this.boss) {
      return this.say(['浪人：「喂，鄉士小子，看什麼看？」', '浪人：「想從這條路過去，就先問問我的刀答不答應！」'], () => this.battle('ronin'));
    }
    const t = n.npc.t; n.ti = ((n.ti ?? -1) + 1) % t.length;
    this.say([t[n.ti]]);
  }
  enter(door) {
    if (door.kind === 'tea' || door.kind === 'inn') {
      const cost = door.kind === 'inn' ? 10 : 4;
      if (GS.gold < cost) return this.say([`${door.n}：「不好意思，要 ${cost} 兩喔。」`]);
      return this.say([`${door.n}：「歡迎光臨～休息一下吧。」（${cost} 兩）`], () => {
        GS.gold -= cost; GS.party.forEach(m => { m.hp = m.mhp; m.mp = m.mmp; });
        this.cameras.main.fadeOut(400); this.cameras.main.once('camerafadeoutcomplete', () => {
          this.cameras.main.fadeIn(600); this.toast('HP／MP 全部回復了！'); this.refreshHud();
        });
      });
    }
    this.say([`（${door.n}——試作版只做了外觀，室內之後再做。）`]);
  }
  battle(foe) {
    this.busy = true; this.player.setVelocity(0); this.player.anims.stop(); this.target = null;
    const cam = this.cameras.main;
    cam.shake(250, .01); cam.flash(200, 255, 255, 255);
    this.time.delayedCall(250, () => {
      cam.fadeOut(350); cam.once('camerafadeoutcomplete', () => { this.scene.sleep(); this.scene.launch('Battle', { foe, bg: foe === 'ronin' ? 'bbg_town' : 'bbg_plain' }); });
    });
  }
  update(_, dt) {
    const p = this.player;
    p.setDepth(p.y);
    this.npcs.getChildren().forEach(n => this.npcTick(n, dt));
    if (this.busy) return;
    const k = this.keys;
    let vx = (k.LEFT.isDown || k.A.isDown ? -1 : 0) + (k.RIGHT.isDown || k.D.isDown ? 1 : 0);
    let vy = (k.UP.isDown || k.W.isDown ? -1 : 0) + (k.DOWN.isDown || k.S.isDown ? 1 : 0);
    if (vx || vy) this.target = null;
    else if (this.target) {
      const dx = this.target.x - p.x, dy = this.target.y - p.y;
      if (Math.hypot(dx, dy) < 8) this.target = null; else { vx = dx; vy = dy; }
    }
    const run = k.SHIFT.isDown || (this.target && Math.hypot(this.target.x - p.x, this.target.y - p.y) > 300);
    const sp = run ? 260 : 150;
    if (vx || vy) {
      const l = Math.hypot(vx, vy); p.setVelocity(vx / l * sp, vy / l * sp);
      this.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
      p.anims.play('ryoma-' + this.dir, true); p.anims.timeScale = run ? 1.7 : 1;
      if (run && Math.random() < .3) this.dust(p.x, p.y);
      // 卡住時取消點擊目的地
      if (this.target && p.body.blocked.none === false) this.target = null;
      // 草原遇敵
      if (p.y > 24 * T) {
        this.grassStep += sp * dt / 1000;
        if (this.grassStep > this.nextEnc) { this.grassStep = 0; this.nextEnc = R(500, 1100); this.battle(Phaser.Utils.Array.GetRandom(['dog', 'bandit', 'inoshishi'])); }
      }
    } else { p.setVelocity(0); p.anims.stop(); p.setFrame(DIRS.indexOf(this.dir) * 2); }
  }
  dust(x, y) {
    const c = this.add.circle(x + R(-8, 8), y - 2, R(3, 6), 0xd8c8a0, .7).setDepth(y - 1);
    this.tweens.add({ targets: c, y: y - 14, alpha: 0, scale: 2, duration: 450, onComplete: () => c.destroy() });
  }
  npcTick(n, dt) {
    n.setDepth(n.y);
    if (n.npc.still || this.dlg) { if (!n.npc.still && n.body.velocity.length()) { n.setVelocity(0); n.anims.stop(); n.setFrame(DIRS.indexOf(n.dir) * 2); } return; }
    n.timer -= dt;
    if (n.timer > 0) return;
    n.timer = R(900, 2600);
    if (Math.random() < .45) { n.setVelocity(0); n.anims.stop(); n.setFrame(DIRS.indexOf(n.dir) * 2); return; }
    // 往家的方向偏，避免跑遠
    const far = Phaser.Math.Distance.Between(n.x, n.y, n.home.x, n.home.y) > 110;
    let d = Phaser.Utils.Array.GetRandom(DIRS);
    if (far) { const dx = n.home.x - n.x, dy = n.home.y - n.y; d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
    const v = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[d];
    n.dir = d; n.setVelocity(v[0] * 55, v[1] * 55); n.anims.play(n.texture.key + '-' + d, true); n.anims.timeScale = .8;
  }
}

class Battle extends Phaser.Scene {
  constructor() { super('Battle'); }
  init(d) { this.fd = FOES[d.foe]; this.bgKey = d.bg; }
  create() {
    const f = this.fd;
    this.foe = { ...f, mhp: f.hp };
    cover(this, this.bgKey).setTint(0xdddddd);
    this.tweens.add({ targets: this.children.list[0], scale: this.children.list[0].scale * 1.04, duration: 6000, yoyo: true, repeat: -1 });
    this.add.rectangle(W / 2, H / 2, W, H).setStrokeStyle(120, 0x000000, .3);
    this.cameras.main.fadeIn(400);
    // 敵人
    const fs = f.boss ? 1.45 : 1.2;
    this.fshadow = this.add.ellipse(W / 2, 330, 180 * fs, 30, 0x000000, .35);
    this.fimg = this.add.image(W / 2, -200, f.img).setOrigin(.5, 1).setScale(fs);
    this.fbase = { y: 330, s: fs };
    this.tweens.add({ targets: this.fimg, y: 330, duration: 600, ease: 'Bounce.out', onComplete: () => {
      this.breath = this.tweens.add({ targets: this.fimg, scaleY: fs * 1.03, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    } });
    this.fbar = this.add.graphics();
    // 我方面板
    this.panels = GS.party.map((m, i) => {
      const x = 40 + i * 300, y = 400;
      const c = this.add.container(x, y);
      c.add(this.add.rectangle(0, 0, 280, 120, 0x0a0806, .88).setOrigin(0).setStrokeStyle(2, 0xd8b060));
      c.add(this.add.image(12, 12, m.face).setOrigin(0).setDisplaySize(96, 96));
      c.add(this.add.text(118, 10, `${m.n}　Lv${m.lv}`, { fontFamily: FONT, fontSize: 20, color: '#fff' }));
      const g = this.add.graphics(); c.add(g);
      const hpT = this.add.text(118, 40, '', { fontFamily: FONT, fontSize: 15, color: '#fff' }); c.add(hpT);
      const mpT = this.add.text(118, 72, '', { fontFamily: FONT, fontSize: 15, color: '#cde' }); c.add(mpT);
      return { c, g, hpT, mpT, m, x, y };
    });
    this.msgBox = this.add.rectangle(W / 2, 40, W - 60, 56, 0x0a0806, .85).setStrokeStyle(2, 0xd8b060);
    this.msg = this.add.text(50, 26, '', { fontFamily: FONT, fontSize: 22, color: '#fff' });
    this.drawBars();
    this.menu = null;
    this.input.keyboard.on('keydown', e => this.menuKey(e.code));
    this.run();
  }
  drawBars() {
    const f = this.foe, g = this.fbar; g.clear();
    g.fillStyle(0x000000, .6).fillRect(W / 2 - 110, 90, 220, 14);
    g.fillStyle(0xd03030).fillRect(W / 2 - 108, 92, 216 * Math.max(0, f.hp) / f.mhp, 10);
    if (!this.fname) this.fname = this.add.text(W / 2, 74, f.n, { fontFamily: FONT, fontSize: 18, color: '#fff', stroke: '#000', strokeThickness: 4 }).setOrigin(.5);
    for (const p of this.panels) {
      const m = p.m; p.g.clear();
      p.g.fillStyle(0x333333).fillRect(118, 60, 150, 8).fillRect(118, 92, 150, 8);
      p.g.fillStyle(m.hp / m.mhp < .3 ? 0xe04040 : 0x40c060).fillRect(118, 60, 150 * m.hp / m.mhp, 8);
      p.g.fillStyle(0x4080e0).fillRect(118, 92, 150 * m.mp / m.mmp, 8);
      p.hpT.setText(`HP ${m.hp}/${m.mhp}`); p.mpT.setText(`MP ${m.mp}/${m.mmp}`);
      p.c.setAlpha(m.hp > 0 ? 1 : .45);
    }
  }
  say(t) { this.msg.setText(t); return this.wait(700); }
  wait(ms) { return new Promise(r => this.time.delayedCall(ms, r)); }
  tw(cfg) { return new Promise(r => this.tweens.add({ ...cfg, onComplete: r })); }
  // 指令選單（鍵盤上下＋Enter，或滑鼠點）
  choose(m) {
    const items = ['攻擊', `${m.sk.n}（MP${m.sk.mp}）`, '防禦', '逃走'];
    return new Promise(res => {
      const c = this.add.container(W - 250, 260);
      c.add(this.add.rectangle(0, 0, 220, 130, 0x0a0806, .92).setOrigin(0).setStrokeStyle(2, 0xd8b060));
      const ts = items.map((s, i) => {
        const t = this.add.text(36, 10 + i * 29, s, { fontFamily: FONT, fontSize: 19, color: '#fff' }).setInteractive({ useHandCursor: true });
        t.on('pointerover', () => { this.menu.i = i; this.menuDraw(); });
        t.on('pointerdown', () => { this.menu.i = i; this.menuKey('Enter'); });
        c.add(t); return t;
      });
      const cur = this.add.text(14, 10, '▶', { fontSize: 16, color: '#d8b060' }); c.add(cur);
      this.menu = { c, ts, cur, i: 0, res, m };
      this.menuDraw();
      const p = this.panels.find(p => p.m === m);
      this.tweens.add({ targets: p.c, y: p.y - 10, duration: 150 });
    });
  }
  menuDraw() { const mm = this.menu; mm.cur.y = 12 + mm.i * 29; mm.ts.forEach((t, i) => t.setColor(i === mm.i ? '#ffe080' : '#fff')); }
  menuKey(code) {
    const mm = this.menu; if (!mm) return;
    if (code === 'ArrowUp' || code === 'KeyW') { mm.i = (mm.i + 3) % 4; this.menuDraw(); }
    else if (code === 'ArrowDown' || code === 'KeyS') { mm.i = (mm.i + 1) % 4; this.menuDraw(); }
    else if (code === 'Enter' || code === 'Space') {
      if (mm.i === 1 && mm.m.mp < mm.m.sk.mp) { this.msg.setText('MP 不夠！'); return; }
      const p = this.panels.find(p => p.m === mm.m);
      this.tweens.add({ targets: p.c, y: p.y, duration: 150 });
      mm.c.destroy(); this.menu = null; mm.res(['atk', 'sk', 'def', 'run'][mm.i]);
    }
  }
  dmgNum(x, y, v, col = '#fff') {
    const t = this.add.text(x, y, String(v), { fontFamily: FONT, fontSize: 40, fontStyle: '900', color: col, stroke: '#000', strokeThickness: 6 }).setOrigin(.5).setScale(.3);
    this.tweens.add({ targets: t, scale: 1, y: y - 40, duration: 300, ease: 'Back.out' });
    this.tweens.add({ targets: t, alpha: 0, delay: 700, duration: 300, onComplete: () => t.destroy() });
  }
  async hitFoe(dmg, big) {
    const im = this.fimg, cy = this.fbase.y - im.displayHeight / 2;
    const sl = this.add.rectangle(W / 2, cy, 10, im.displayHeight * 1.1, 0xffffff).setAngle(35).setAlpha(.95);
    this.tweens.add({ targets: sl, scaleX: .2, alpha: 0, duration: 260, onComplete: () => sl.destroy() });
    const em = this.add.particles(W / 2, cy, 'spark', { speed: { min: 150, max: 400 }, angle: { min: 0, max: 360 }, rotate: { onEmit: (p) => Phaser.Math.RadToDeg(Math.atan2(p.velocityY, p.velocityX)) + 90 }, lifespan: 380, scale: { start: 1, end: 0 }, blendMode: 'ADD', emitting: false });
    em.explode(big ? 34 : 18);
    this.time.delayedCall(600, () => em.destroy());
    im.setTintFill(0xffffff); this.time.delayedCall(90, () => im.clearTint());
    this.cameras.main.shake(big ? 260 : 140, big ? .014 : .007);
    if (big) this.cameras.main.flash(180, 255, 240, 200);
    this.tweens.add({ targets: im, x: W / 2 + 18, angle: 4, duration: 70, yoyo: true });
    this.foe.hp = Math.max(0, this.foe.hp - dmg);
    this.dmgNum(W / 2 + R(-30, 30), cy - 30, dmg, big ? '#ffd040' : '#fff');
    this.drawBars();
    await this.wait(450);
  }
  async foeAttack(party) {
    const alive = party.filter(m => m.hp > 0), m = Phaser.Utils.Array.GetRandom(alive);
    const p = this.panels.find(p => p.m === m), f = this.foe, im = this.fimg;
    await this.say(`${f.n}的攻擊！`);
    await this.tw({ targets: im, scale: this.fbase.s * 1.18, y: this.fbase.y + 30, duration: 160, yoyo: true, ease: 'Quad.in' });
    let dmg = Math.max(1, Math.round(f.atk * R(.85, 1.15) - m.def / 2));
    if (m.guard) dmg = Math.max(1, Math.floor(dmg / 2));
    m.hp = Math.max(0, m.hp - dmg);
    this.cameras.main.flash(140, 200, 0, 0); this.cameras.main.shake(180, .01);
    this.tweens.add({ targets: p.c, x: p.x + 10, duration: 50, yoyo: true, repeat: 3 });
    this.dmgNum(p.x + 60, p.y - 10, dmg, '#ff6060');
    this.drawBars();
    await this.say(m.hp > 0 ? `${m.n}受到 ${dmg} 點傷害${m.guard ? '（防禦中）' : ''}` : `${m.n}倒下了……`);
  }
  async run() {
    const party = GS.party, f = this.foe;
    await this.wait(500);
    await this.say(f.boss ? `${f.n}拔刀了！` : `${f.n}出現了！`);
    while (true) {
      party.forEach(m => m.guard = false);
      const acts = [];
      for (const m of party) if (m.hp > 0) { this.msg.setText(`${m.n}要怎麼做？`); acts.push({ m, a: await this.choose(m) }); }
      if (acts.some(x => x.a === 'run')) {
        if (!f.boss && Math.random() < .6) { await this.say('成功逃走了！'); return this.end('run'); }
        await this.say(f.boss ? '逃不掉！' : '被擋住了，逃不掉！');
      }
      const order = [...acts.filter(x => x.a !== 'run'), { foe: true }].sort((a, b) => (b.foe ? f.spd : b.m.spd) + R(0, 3) - ((a.foe ? f.spd : a.m.spd) + R(0, 3)));
      acts.filter(x => x.a === 'def').forEach(x => x.m.guard = true);
      for (const o of order) {
        if (f.hp <= 0 || party.every(m => m.hp <= 0)) break;
        if (o.foe) { await this.foeAttack(party); continue; }
        const m = o.m, p = this.panels.find(p => p.m === m);
        if (m.hp <= 0 || o.a === 'def') { if (o.a === 'def') await this.say(`${m.n}擺出防禦架勢。`); continue; }
        this.tweens.add({ targets: p.c, y: p.y - 18, duration: 120, yoyo: true });
        if (o.a === 'sk' && m.mp >= m.sk.mp) {
          m.mp -= m.sk.mp;
          if (m.sk.kind === 'heal') {
            await this.say(`${m.n}彈起月琴……「${m.sk.n}」！`);
            for (const q of this.panels) if (q.m.hp > 0) {
              const h = Math.min(m.sk.amt, q.m.mhp - q.m.hp); q.m.hp += h; this.dmgNum(q.x + 60, q.y - 10, '+' + h, '#80ffa0');
              const em = this.add.particles(q.x + 140, q.y + 60, 'dot', { speedY: { min: -120, max: -40 }, speedX: { min: -40, max: 40 }, lifespan: 700, scale: { start: .8, end: 0 }, tint: 0x80ffa0, blendMode: 'ADD', emitting: false });
              em.explode(16); this.time.delayedCall(800, () => em.destroy());
            }
            this.drawBars(); await this.wait(500); continue;
          }
          await this.say(`${m.n}：「${m.sk.n}！」`);
          await this.hitFoe(Math.max(1, Math.round(m.atk * m.sk.mul * R(.9, 1.1) - f.def / 2)), true);
        } else {
          await this.say(`${m.n}的攻擊！`);
          const crit = Math.random() < .1;
          await this.hitFoe(Math.max(1, Math.round(m.atk * R(.85, 1.15) * (crit ? 2 : 1) - f.def / 2)), crit);
          if (crit) await this.say('會心一擊！');
        }
      }
      if (f.hp <= 0) return this.win();
      if (party.every(m => m.hp <= 0)) return this.lose();
    }
  }
  async win() {
    const f = this.foe, im = this.fimg;
    this.breath && this.breath.stop();
    im.setTint(0x777777);
    const em = this.add.particles(W / 2, this.fbase.y - im.displayHeight / 2, 'dot', { speed: { min: 40, max: 160 }, angle: { min: 200, max: 340 }, lifespan: 900, scale: { start: 1.2, end: 0 }, tint: 0x888888, emitting: false });
    em.explode(40);
    await this.tw({ targets: im, scaleY: .05, alpha: 0, duration: 500, ease: 'Quad.in' });
    this.fshadow.setVisible(false); this.fname.setVisible(false); this.fbar.clear();
    this.panels.forEach((p, i) => p.m.hp > 0 && this.tweens.add({ targets: p.c, y: p.y - 22, duration: 180, yoyo: true, repeat: 1, delay: i * 120 }));
    GS.gold += f.gold;
    await this.say(`打倒了${f.n}！　獲得 ${f.exp} 經驗、${f.gold} 兩。`); await this.wait(500);
    for (const m of GS.party) if (m.hp > 0) {
      m.exp += f.exp;
      while (m.exp >= need(m.lv)) {
        m.lv++; const d = [RI(4, 7), RI(1, 3), RI(1, 3), RI(1, 2)];
        m.mhp += d[0]; m.mmp += d[1]; m.atk += d[2]; m.def += d[3]; m.hp = m.mhp; m.mp = m.mmp;
        this.cameras.main.flash(300, 255, 230, 120); this.drawBars();
        await this.say(`${m.n}升到 Lv${m.lv} 了！`); await this.wait(400);
      }
    }
    if (f.boss) { GS.bossWin = true; await this.say('浪人：「可、可惡……記住了！」（落荒而逃）'); await this.wait(600); }
    this.end('win');
  }
  async lose() {
    await this.say('全軍覆沒……'); await this.wait(600);
    GS.gold = Math.floor(GS.gold / 2); GS.party.forEach(m => { m.hp = m.mhp; m.mp = m.mmp; });
    this.end('lose');
  }
  end(why) {
    const cam = this.cameras.main; cam.fadeOut(500);
    cam.once('camerafadeoutcomplete', () => {
      const town = this.scene.get('Town');
      if (why === 'lose') { town.player.setPosition(27 * T, 9.6 * T); town.time.delayedCall(700, () => town.toast('在茶屋醒來了……（金錢減半）', 2200)); }
      this.scene.stop(); this.scene.wake('Town');
    });
  }
}

function lighten(c, t) {
  const ch = sh => { const v = (c >> sh) & 255; return Math.round(v + (255 - v) * t) << sh; };
  return ch(16) | ch(8) | ch(0);
}
function cover(sc, key) {
  const im = sc.add.image(W / 2, H / 2, key);
  im.setScale(Math.max(W / im.width, H / im.height));
  return im;
}
function petals(sc) {
  return sc.add.particles(0, 0, 'petal', {
    x: { min: 0, max: W + 200 }, y: -20, lifespan: 9000, speedY: { min: 25, max: 60 }, speedX: { min: -50, max: -10 },
    rotate: { start: 0, end: 540 }, scale: { min: .6, max: 1.3 }, alpha: { start: .9, end: .5 }, frequency: 350,
  }).setScrollFactor(0).setDepth(9400);
}

window.game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: W, height: H, backgroundColor: '#0b0906',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { debug: false } },
  render: { antialias: true, roundPixels: false },
  scene: [Boot, Title, Town, Battle],
});
