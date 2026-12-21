// 敵：作る・入れる・動かす・描く（足すものの形）
const MAX_ENEMIES = 300;   // 敵は、同時にこの数まで
// ① 作る：敵を1体作って返す関数（呼ぶたびに、新しい敵が1体できる）
function createEnemy(x, vx) {
  return { x: x, y: floor.y - 32, w: 32, h: 32, vx: vx, alive: true };
}

// ② 入れる：敵をまとめて入れる配列（７-６で入れ直すので let）
let enemies = [];
let spawnTimer = 0;   // 敵を出すタイマー
let nextSpawn = 0.5;    // 次の敵を出すまでの時間（秒）

// 最初の敵を入れ直す（★ main.js の resetGame から呼ばれる）
function resetEnemies() {
  enemies = [];

  const positions = objectsOf("E");

  for (const pos of positions) {
    const enemy = createEnemy(pos.x, 80);
    enemies.push(enemy);
  }

  spawnTimer = 0;
  nextSpawn = 2;
}


// 敵を時間で出す（タイマーの形・くり返す）
function spawnEnemies(dt) {
  spawnTimer += dt;

  if (spawnTimer >= nextSpawn) {

    if (enemies.length < MAX_ENEMIES) {

      let enemy;
      let fromLeft = Math.random() < 0.5;

      // 出現位置と移動方向（今見えている画面の左端・右端から出す）（１１-５）
      let x = fromLeft ? camera.x : camera.x + canvas.width - 32;
      let vx = fromLeft ? 100 : -100;

      // 6種類からランダムに選ぶ
      const type = Math.floor(Math.random() *6);

      if (type === 0) {
        // 通常の敵
        enemy = createEnemy(x, vx);

      } else if (type === 1) {
        // ランダムに跳ぶ敵
        enemy = createEnemy(x, vx);
        enemy.type = "jumper";
        enemy.jumpTimer = 0;
        enemy.nextJump = 1 + Math.random() * 2;
        enemy.vy = 0;

      } else if (type === 2) {
        // 高速移動する敵
        enemy = createEnemy(x, vx * 3);
        enemy.type = "fast";

      } else if (type === 3) {
        // 虹色に光る敵
        enemy = createEnemy(x, vx);
        enemy.type = "rainbow";
        enemy.colorTimer = 0;

      } else if (type === 4) {
        // 空中浮遊する敵
        enemy = createEnemy(x, vx);
        enemy.type = "float";
        enemy.baseY = floor.y - 250;
        enemy.floatTimer = 0;
        enemy.y = enemy.baseY;

      } else if (type === 5) {
        // 空中を飛び続ける敵
        enemy = createEnemy(x, vx);
        enemy.type = "fly";

        enemy.baseY = floor.y - 200;
        enemy.floatTimer = 0;
        enemy.flySpeed = 10 + Math.random() * 10; // 上下の速さをランダムにする
        enemy.vy = 0;
        enemy.vx = vx; // 横方向の速さは、出現時の向きで決める
        enemy.y = enemy.baseY;
      }

      enemies.push(enemy);
    }

    // 次の出現までの時間
    spawnTimer = 0;
    nextSpawn = 1 + Math.random() * 2;
  }
}

// ③ 動かす：配列の敵を1体ずつ取り出して、同じ処理をする
function updateEnemies(dt) {
  for (const enemy of enemies) {
    let canMove = true;               // ★ 追加：このフレームで動けるかどうかの状態

    if (enemy.type === "stopper") {   // ★ 追加：止まって動く敵だけの処理
      enemy.timer = enemy.timer + dt; // ★ 追加：時間をためる
      if (enemy.timer >= 1) {         // ★ 追加：1秒たったら
        enemy.timer = 0;              // ★ 追加：タイマーを0に戻す
        if (enemy.moving === true) {  // ★ 追加：動く／止まるを切り替える
          enemy.moving = false;
        } else {
          enemy.moving = true;
        }
      }
      canMove = enemy.moving;         // ★ 追加：moving の状態を反映する
    }

    // ランダムに跳ぶ敵
    if (enemy.type === "jumper") {

      // ジャンプまでの時間
      enemy.jumpTimer += dt;

      if (enemy.jumpTimer >= enemy.nextJump) {
        enemy.vy = -350;
        enemy.jumpTimer = 0;
        enemy.nextJump = 1 + Math.random() * 2;
      }

      // 重力で落下
      enemy.vy += 900 * dt;
      enemy.y += enemy.vy * dt;

      // 地面に着いたら止める
      if (enemy.y + enemy.h >= floor.y) {
        enemy.y = floor.y - enemy.h;
        enemy.vy = 0;
      }
    }

    // 虹色に光る敵
    if (enemy.type === "rainbow") {
      enemy.colorTimer += dt;
    }

    // 空中浮遊する敵
    if (enemy.type === "float") {
      enemy.floatTimer += dt;

      // 上下にゆっくり移動
      enemy.y = enemy.baseY +
        Math.sin(enemy.floatTimer * 3) * 35;
    }

    // 空中を飛び続ける敵
    if (enemy.type === "fly") {
      enemy.floatTimer += dt;

      // 上下に動き続ける
      enemy.y = enemy.baseY +
        Math.sin(enemy.floatTimer * enemy.flySpeed) * 50;

      // 横方向にも移動する
      enemy.x += enemy.vx * dt;

      // 画面端で反転
      if (enemy.x < 0) {
        enemy.x = 0;
        enemy.vx = Math.abs(enemy.vx);
      }

      if (enemy.x + enemy.w > STAGE_W) {
        enemy.x = STAGE_W - enemy.w;
        enemy.vx = -Math.abs(enemy.vx);
      }
    }


    if (canMove) {                    // ★ 変更：動けるときだけ横移動と跳ね返りをする
      enemy.x = enemy.x + enemy.vx * dt;
      // 端を越えたら、位置を戻して、向きを反対に（５-４の跳ね返り）
      if (enemy.x < 0) {
        enemy.x = 0;
        enemy.vx = -enemy.vx;
      }
      if (enemy.x + enemy.w > STAGE_W) {      // ステージの右の端（１１-５）
        enemy.x = STAGE_W - enemy.w;
        enemy.vx = -enemy.vx;
      }
    }                                 // ★ 変更：if (canMove) の閉じカッコ
  }
}



// プレイヤーと敵の衝突判定
function collideWithEnemies(prevBottom) {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;

    if (aabb(player, enemy) &&
        prevBottom <= enemy.y &&
        player.vy > 0) {

      enemy.alive = false;
      player.vy = -JUMP_SPEED / 2;
      score = score + 1;

    } else if (
      aabb(player, enemy) &&
      player.hitTimer <= 0
    ) {
      player.hp = player.hp - 1;
      player.hitTimer = HIT_TIME;
    }
  }

  enemies = enemies.filter((enemy) => enemy.alive);
}

// 敵を描く
function drawEnemies() {
  for (const enemy of enemies) {

    // 敵の種類ごとに色を変える
    if (enemy.type === "stopper" &&
        enemy.moving === false) {

      ctx.fillStyle = "#ffa94d";

    } else if (enemy.type === "jumper") {

      ctx.fillStyle = "#b197fc";

    } else if (enemy.type === "fast") {

      ctx.fillStyle = "#339af0";

    } else if (enemy.type === "rainbow") {

      // 時間によって色相を変える
      const hue = (enemy.colorTimer * 180) % 360;
      ctx.fillStyle = `hsl(${hue}, 100%, 60%)`;

    } else if (enemy.type === "float") {

      ctx.fillStyle = "#51cf66";
    }else if (enemy.type === "fly") {

      ctx.fillStyle = "#5d00ff";
    } else {

      ctx.fillStyle = "#ff6b6b";
    }

    ctx.fillRect(
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h
    );
  }
}