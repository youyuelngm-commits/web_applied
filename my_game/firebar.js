// ファイアバー：作る・入れる・動かす・描く（足すものの形）
// 持つもの：createBar・bars・resetBars
// 毎回どう変えるか：updateBars・collideWithBars
// どう描くか：ballsOf・drawBars

const BALL_COUNT = 5;    // 1本の火の玉の数
const BALL_GAP = 20;     // 火の玉の間（px）
const BALL_SIZE = 14;    // 火の玉の大きさ（当たり判定は四角）

// 振り子のように揺れるトゲの玉：作る・入れる・動かす・描く
//持つもの:振り子の支点となる中心の位置、紐の長さ、揺れの振れ幅、揺れの速さ、今の角度と時間を持つ
//毎回どう変えるか:時間を進めて揺れの角度を往復させる
//どう描くか:中心から紐の長さと今の角度をもとにトゲの玉の位置を求めて、トゲの玉を描く

const PENDULUM_SIZE = 18;   // トゲの玉の当たり判定サイズ（px）

// ① 作る：支点(cx, cy)・紐の長さ(length)・振れ幅(swing)・速さ(speed)
function createPendulum(cx, cy, length, swing, speed) {
  return {
    cx: cx,
    cy: cy,
    length: length,
    swing: swing,     // 揺れる角度の幅（ラジアン）
    speed: speed,     // 揺れる速さ
    time: 0,          // 経過時間
    angle: Math.PI / 2 // 最初は真下向き
  };
}

// ② 入れる
let pendulums = [];

// 最初の値（★ main.js の resetGame から呼ばれる）
function resetBars() {
  pendulums = [];

  const positions = objectsOf("F");

  for (const pos of positions) {
    pendulums.push(
      createPendulum(
        pos.x + TILE / 2,
        pos.y,
        140,
        0.8,
        2.2
      )
    );
  }
}

// トゲの玉の位置を、当たり判定用の四角（x・y・w・h）にして返す
function spikeBallOf(p) {
  const x = p.cx + Math.cos(p.angle) * p.length;
  const y = p.cy + Math.sin(p.angle) * p.length;
  return {
    x: x - PENDULUM_SIZE / 2,
    y: y - PENDULUM_SIZE / 2,
    w: PENDULUM_SIZE,
    h: PENDULUM_SIZE
  };
}

// ③ 動かす：時間を進めて、真下（Math.PI / 2）を中心に左右へ揺らす
function updateBars(dt) {
  for (const p of pendulums) {
    p.time = p.time + dt;
    p.angle = Math.PI / 2 + Math.sin(p.time * p.speed) * p.swing;
  }
}

// 当たったら HP を減らす
function collideWithBars() {
  if (player.hitTimer > 0) {
    return;
  }
  for (const p of pendulums) {
    const ball = spikeBallOf(p);
    if (aabb(player, ball)) {
      player.hp = player.hp - 1;
      player.hitTimer = HIT_TIME;
      return;
    }
  }
}

// ④ 描く：支点・紐・トゲの玉を描く
function drawBars() {
  for (const p of pendulums) {
    const ball = spikeBallOf(p);
    const bx = ball.x + ball.w / 2;
    const by = ball.y + ball.h / 2;

    // 紐
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.cx, p.cy);
    ctx.lineTo(bx, by);
    ctx.stroke();

    // 支点
    ctx.fillStyle = "#64748b";
    ctx.fillRect(p.cx - 5, p.cy - 5, 10, 10);

    // トゲの玉（ベース＋十字/斜めのトゲ）
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(ball.x, ball.y, ball.w, ball.h);

    ctx.strokeStyle = "#fda4af";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by);
    ctx.lineTo(bx + 12, by);
    ctx.moveTo(bx, by - 12);
    ctx.lineTo(bx, by + 12);
    ctx.stroke();
  }
}