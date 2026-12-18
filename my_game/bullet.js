// 弾：作る・入れる・動かす・描く（足すものの形）（１０-５）

// 持つもの：createBullet・bullets・shootTimer・resetBullets・sparks
// 毎回どう変えるか：shoot・updateBullets・collideBullets・updateSparks
// どう描くか：drawBullets・drawSparks

// 持つもの：弾ごとに、進行方向の単位ベクトル、進行方向の速度、波の揺れ幅・周波数・経過時間を持たせる
// createBullet を変更
// 毎回どう変えるか：経過時間を進めて sin で進行方向に対して垂直な横揺れ量を計算し、進む向きの移動に横揺れ分を加えて位置を更新する
// updateBullets を変更
// 毎回どう変えるか：経過時間を進めて sin で進行方向に対して垂直な横揺れ量を計算し、進む向きの移動に横揺れ分を加えて位置を更新する
// どう描くか：更新された弾の現在位置にそのまま弾を描画する
// drawBullets は必要に応じて見た目調整

const BULLET_SPEED = 500;     // 弾の速さ（px/秒）
const BULLET_SIZE = 8;
const SHOOT_TIME = 0.1;      // 次に撃てるまでの時間（秒）

// 波打ちの調整用パラメータ
const WAVE_AMP = 18;          // 波の揺れ幅（px）
const WAVE_FREQ = 14;         // 波の周波数（ラジアン/秒）

// ★【火花】火花用パラメータと配列
const SPARK_COUNT = 10;       // 1回あたりに出す火花の粒の数
const SPARK_LIFE = 0.22;      // 火花の寿命（秒）
const SPARK_SPEED = 240;      // 火花の飛ぶ速さ（px/秒）
const SPARK_SIZE = 4;         // 火花の粒の大きさ（px）
let sparks = [];

// ① 作る：中心の位置と、向き（角度）から弾を作る
function createBullet(cx, cy, angle) {
  // 進行方向の単位ベクトルと、波の中心となる基準位置・経過時間を持たせる
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  const startX = cx - BULLET_SIZE / 2;
  const startY = cy - BULLET_SIZE / 2;

  return {
    x: startX,
    y: startY,
    w: BULLET_SIZE,
    h: BULLET_SIZE,
    dirX: dirX,               // 進行方向の単位ベクトルX
    dirY: dirY,               // 進行方向の単位ベクトルY
    speed: BULLET_SPEED,      // 進行方向の速度
    baseX: startX,            // 波の中心となる位置X
    baseY: startY,            // 波の中心となる位置Y
    time: 0,                  // 弾ごとの経過時間（秒）
    alive: true
  };
}

//【火花】当たった位置から火花を作る
function spawnSparks(x, y) {
  for (let i = 0; i < SPARK_COUNT; i++) {
    const angle = (Math.PI * 2 * i) / SPARK_COUNT + (Math.random() - 0.5) * 0.4;
    const speed = SPARK_SPEED * (0.6 + Math.random() * 0.6);
    sparks.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: SPARK_LIFE,
      maxLife: SPARK_LIFE
    });
  }
}

// ② 入れる
let bullets = [];
let shootTimer = 0;   // 次に撃てるまでの残り時間（タイマーの形・続ける）
let isShooting = false; // マウスを押しているか

// 最初の値（【火花】 main.js の resetGame から呼ばれる）
function resetBullets() {
  bullets = [];
  shootTimer = 0;
  sparks = [];
}

// 撃つ：砲身の先から、照準の向きに1発
function shoot() {
  if (shootTimer > 0) {
    return;
  }
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;
  const tipX = pcx + Math.cos(player.aim) * 28;   // 砲身の先（９-６の長さ 28）
  const tipY = pcy + Math.sin(player.aim) * 28;
  bullets.push(createBullet(tipX, tipY, player.aim));
  shootTimer = SHOOT_TIME;
}

// マウスを押したら連射開始
canvas.addEventListener("pointerdown", () => {
  if (gameState === "play") {
    isShooting = true;
    shoot(); // 押した瞬間に1発撃つ
  }
});

// マウスを離したら連射停止
window.addEventListener("pointerup", () => {
  isShooting = false;
});

// マウス操作がキャンセルされた場合も停止
window.addEventListener("pointercancel", () => {
  isShooting = false;
});

//【火花】火花を動かし、寿命が切れたものを外す
function updateSparks(dt) {
  for (const s of sparks) {
    s.life = s.life - dt;
    s.x = s.x + s.vx * dt;
    s.y = s.y + s.vy * dt;
  }
  sparks = sparks.filter((s) => s.life > 0);
}

// ③ 動かす：全部の弾を進め、画面の外に出た弾は外す
function updateBullets(dt) {
  if (shootTimer > 0) {
    shootTimer = shootTimer - dt;
  }
  // マウスを押している間、一定間隔で撃つ
  if (isShooting && gameState === "play" && shootTimer <= 0) {
    shoot();
  }
  for (const b of bullets) {
    // 経過時間を進め、進行方向への移動＋垂直方向のsin揺れで位置を更新する
    b.time = b.time + dt;
    b.baseX = b.baseX + b.dirX * b.speed * dt;
    b.baseY = b.baseY + b.dirY * b.speed * dt;

    // 進行方向 (b.dirX, b.dirY) に対して垂直な単位ベクトルは (-b.dirY, b.dirX)
    const offset = Math.sin(b.time * WAVE_FREQ) * WAVE_AMP;
    b.x = b.baseX - b.dirY * offset;
    b.y = b.baseY + b.dirX * offset;

    if (b.x < camera.x - 20 || b.x > camera.x + canvas.width + 20 || b.y < -20 || b.y > canvas.height + 20) {
      b.alive = false;   // 画面の外（横はカメラから見る）（１１-５）
    }
  }
  bullets = bullets.filter((b) => b.alive);
  updateSparks(dt);
}

// 弾が敵に当たったら、両方を消して点数
function collideBullets() {
  for (const b of bullets) {
    for (const enemy of enemies) {
      if (b.alive && enemy.alive && aabb(b, enemy)) {
        b.alive = false;
        enemy.alive = false;     // 【火花】 enemy.js の敵を書き換える
        score = score + 1;       // 【火花】 main.js の値を書き換える
        spawnSparks(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2); // 【火花】
      }
    }
  }
  enemies = enemies.filter((enemy) => enemy.alive);   // 【火花】 enemy.js の配列を書き換える（消えた弾は、次の updateBullets で外れる）
}

//【火花】火花を描画する（残りの寿命に応じて少しずつ薄くする）
function drawSparks() {
  for (const s of sparks) {
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ffbe0b";
    ctx.fillRect(s.x - SPARK_SIZE / 2, s.y - SPARK_SIZE / 2, SPARK_SIZE, SPARK_SIZE);
    ctx.restore();
  }
}

// ④ 描く
function drawBullets() {
  ctx.fillStyle = "#ffd166";
  for (const b of bullets) {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }
  drawSparks();

}