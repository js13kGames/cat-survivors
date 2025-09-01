import {
  addTextParticle,
  drawIcon,
  drawText,
  drawTextCenter,
  drawTextParticles,
  textParticles,
} from "./bubble";
import {
  beginCamera,
  cameraPointerX,
  cameraPointerY,
  shakeCamera,
  testVisible,
  visibleX0,
  visibleX1,
  visibleY0,
  visibleY1,
} from "./camera";
import {
  color_debug_red,
  color_gray,
  color_ground,
  color_shadows,
  color_stroke_black,
} from "./colors";
import { DEBUG_CAMERA, DEBUG_RADIUS, WORLD_SCALE_Y } from "./const";
import { fillWorldCircle } from "./draw";
import { addDropItem, drawDrop, drops } from "./drops";
import {
  EnemyType,
  EntityType,
  type Cat,
  type Enemy,
  type Entity,
  DropItem,
  type Drop,
  type EntityBase,
  type Projectile,
} from "./entity_type";
import { drawGround } from "./ground";
import {
  drawGroundParticles,
  drawOverlayParticles,
  groundParticles,
  overlayParticles,
  ParticleType,
} from "./particles";
import {
  playSound_hit,
  playSound_kick,
  playSound_noise,
  resetSounds,
} from "./sounds";
import {
  addFrag,
  frags,
  getNextLevelXp,
  getStat,
  level,
  playTime,
  resetStats,
  slots,
  updateStats,
  xp,
} from "./stats";
import {
  beginFrame,
  ctx,
  dt,
  endFrame,
  gameHeight,
  gameWidth,
  keyboardDown,
  keyboardIsDown,
  pointerDown,
  pointerIsDown,
  time,
} from "./system";
import { addCatXp, levelUpScreen, openLevelUp, pickCharItem } from "./upgrade";
import {
  CharItem,
  CharItem_Icons,
  getCharItemPassive,
  StatKey,
  WeaponStatKey,
  type SlotInstance,
} from "./upgrade_types";
import {
  bwColor,
  clamp,
  css_rgb,
  easeQuadOut,
  formatMMSS,
  lerp,
  reach,
} from "./utils";
import { drawVPad, updateVPad, vpadDirX, vpadDirY } from "./vpad";

// const svgText =
//   '<svg xmlns="http://www.w3.org/2000/svg" width="47.4" height="40.65" viewBox="21 18.5 158 135.5"><path d="M25,50 l150,0 0,100 -150,0 z" stroke-width="4" stroke="black" fill="rgb(128,224,255)" fill-opacity="1" ></path><path shape-rendering="crispEdges" d="M25,50 L175,150 M25,150 L175,50" stroke-width="4" stroke="black" fill="black" ></path><g transform="translate(0,0)" stroke-width="4" stroke="black" fill="none" ><circle cx="100" cy="30" r="7.5" fill="black" ></circle><circle cx="70" cy="30" r="7.5" fill="black" ></circle><circle cx="130" cy="30" r="7.5" fill="black" ></circle></g></svg>';
// const svgDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svgText)}`;
// const imgElement = new Image();
// imgElement.src = svgDataUri;

const createCat = (): Cat => ({
  type: 0,
  hp: 100,
  hpMax: 100,
  x: -5,
  y: 0,
  x0: 0,
  y0: 0,
  x1: -10,
  y1: 0,
  x2: -10 - 10,
  y2: 0,
  x3: -10 - 10 - 20,
  y3: 0,
  hit: 0,
  shadowSize: 12,
  radius: 10,
  hitRadius: 10,
  wobble: 0,
  vx: 0,
  vy: 0,
  deadTime: 0,
});

let cat: Cat = createCat();

let catMoveSpeed = 0;
let catMoveDirection = 0;

const nearestEnemies: Enemy[] = [];
const objectsToDraw: EntityBase[] = [];

let mainMenuActive = 1;
let mainMenuTime = 0;
let mainMenuIntroTime = 0;

const enemies: Enemy[] = [];
const projectiles: Projectile[] = [];

const spawnBox = (x: number, y: number) => {
  enemies.push({
    type: EntityType.Enemy,
    x,
    y,
    hp: 10,
    hpMax: 10,
    moveTime: 20 * Math.random(),
    shadowSize: 5,
    radius: 5,
    hit: 0,
    attackTimer: 0,
    vx: 0,
    vy: 0,
    dropXp: 1,
    deadTime: 0,
    maxVelocity: 0,
    enemyType: EnemyType.Box,
    deadTimeMax: 0,
    sinMove: 0,
    damage: 0,
    distanceToPlayer: 100,
  });
};

const getEnemyHpLevel = (diff: number) => {
  const p = (diff + 1) ** 2; // 1, 4, 9, 16
  return 5 * p * (1 + 0.2 * (level + 1));
};

const spawnEnemy = (x: number, y: number, type: number, isBoss: number) => {
  const hp = getEnemyHpLevel(isBoss ? 2 : 0);
  if (type === 0) {
    if (isBoss) {
      enemies.push({
        type: EntityType.Enemy,
        x,
        y,
        hp: hp,
        hpMax: hp,
        moveTime: 10 * Math.random(),
        shadowSize: 8,
        radius: 10,
        hit: 0,
        attackTimer: 0,
        vx: 0,
        vy: 0,
        dropXp: -1,
        deadTime: 0,
        deadTimeMax: 3,
        maxVelocity: 20,
        enemyType: EnemyType.Blob,
        sinMove: 1,
        damage: 5,
        distanceToPlayer: 100,
      });
    } else {
      enemies.push({
        type: EntityType.Enemy,
        x,
        y,
        hp: hp,
        hpMax: hp,
        moveTime: 20 * Math.random(),
        shadowSize: 4,
        radius: 5,
        hit: 0,
        attackTimer: 0,
        vx: 0,
        vy: 0,
        dropXp: 1,
        deadTime: 0,
        deadTimeMax: 3,
        maxVelocity: 40,
        enemyType: EnemyType.Blob,
        sinMove: 1,
        damage: 5,
        distanceToPlayer: 100,
      });
    }
  } else if (type === 1) {
    if (isBoss) {
      enemies.push({
        type: EntityType.Enemy,
        x,
        y,
        hp: hp,
        hpMax: hp,
        moveTime: 10 * Math.random(),
        shadowSize: 8,
        radius: 10,
        hit: 0,
        attackTimer: 0,
        vx: 0,
        vy: 0,
        dropXp: -1,
        deadTime: 0,
        deadTimeMax: 0.5,
        maxVelocity: 20,
        enemyType: EnemyType.Fly,
        sinMove: 0,
        damage: 20,
        distanceToPlayer: 100,
      });
    } else {
      enemies.push({
        type: EntityType.Enemy,
        x,
        y,
        hp: hp,
        hpMax: hp,
        moveTime: 20 * Math.random(),
        shadowSize: 4,
        radius: 5,
        hit: 0,
        attackTimer: 0,
        vx: 0,
        vy: 0,
        dropXp: 1,
        deadTime: 0,
        deadTimeMax: 0.5,
        maxVelocity: 30,
        enemyType: EnemyType.Fly,
        sinMove: 0,
        damage: 5,
        distanceToPlayer: 100,
      });
    }
  } else if (type === 2) {
    if (isBoss) {
      enemies.push({
        type: EntityType.Enemy,
        x,
        y,
        hp: hp,
        hpMax: hp,
        moveTime: 10 * Math.random(),
        shadowSize: 8,
        radius: 10,
        hit: 0,
        attackTimer: 0,
        vx: 0,
        vy: 0,
        dropXp: -1,
        deadTime: 0,
        deadTimeMax: 0.5,
        maxVelocity: 20,
        enemyType: EnemyType.Snake,
        sinMove: 0,
        damage: 20,
        distanceToPlayer: 100,
      });
    } else {
      enemies.push({
        type: EntityType.Enemy,
        x,
        y,
        hp: hp,
        hpMax: hp,
        moveTime: 20 * Math.random(),
        shadowSize: 4,
        radius: 5,
        hit: 0,
        attackTimer: 0,
        vx: 0,
        vy: 0,
        dropXp: 1,
        deadTime: 0,
        deadTimeMax: 0.5,
        maxVelocity: 35,
        enemyType: EnemyType.Snake,
        sinMove: 0,
        damage: 5,
        distanceToPlayer: 100,
      });
    }
  }
};

const resetLevel = () => {
  mainMenuActive = 1;
  mainMenuIntroTime = 0;
  mainMenuTime = 0;
  enemies.length = 0;
  projectiles.length = 0;
  cat = createCat();
  drops.length = 0;
  overlayParticles.length = 0;
  groundParticles.length = 0;
  textParticles.length = 0;
  resetStats();
};

const startLevel = () => {
  timeToNextBoss = 60;
  timeGenerateEnemy = 0;
  timeToNextBox = 30;
  mainMenuActive = 0;
  for (let i = 0; i < 16; ++i) {
    const a = Math.random() * Math.PI * 2;
    const d = 100 + i * 32;
    spawnEnemy(cat.x + d * Math.cos(a), cat.y + d * Math.sin(a), 1, 0);
  }
  {
    const a = Math.random() * Math.PI * 2;
    const d = 100;
    spawnBox(cat.x + d * Math.cos(a), cat.y + d * Math.sin(a));
  }
  // spawnEnemy(cat.x + 100, cat.y + 100, 1);
  // pickCharItem(CharItem.TailKick);
  pickCharItem(CharItem.Cross);
  // pickCharItem(CharItem.Lightning);
  // pickCharItem(CharItem.Lightning);
  // pickCharItem(CharItem.Lightning);
  // pickCharItem(CharItem.Lightning);
  // pickCharItem(CharItem.Bible);
  // pickCharItem(CharItem.Bible);
  // pickCharItem(CharItem.Bible);
};

resetLevel();

let timeGenerateEnemy = 5;
let timeToNextBoss = 10;
let timeToNextBox = 30;

const updateLevelProgress = () => {
  const visibleDist =
    Math.hypot(visibleX1 - visibleX0, visibleY1 - visibleY0) / 2 + 45;
  timeToNextBoss -= dt;

  if (timeToNextBoss <= 0) {
    for (let i = 0; i < 20; ++i) {
      const a = Math.random() * Math.PI * 2;
      const d = visibleDist + Math.random() * 100;
      spawnEnemy(
        cat.x + d * Math.cos(a),
        cat.y + d * Math.sin(a),
        (Math.random() * 3) | 0,
        0
      );
    }
    {
      const a = Math.random() * Math.PI * 2;
      const d = visibleDist + Math.random() * 100;
      spawnEnemy(
        cat.x + d * Math.cos(a),
        cat.y + d * Math.sin(a),
        (Math.random() * 3) | 0,
        1
      );
    }

    timeToNextBoss = 120;
  }

  timeToNextBox -= dt;
  if (timeToNextBox <= 0) {
    timeToNextBox = 20;
    {
      const a = Math.random() * Math.PI * 2;
      const d = visibleDist + Math.random() * 100;
      spawnBox(cat.x + d * Math.cos(a), cat.y + d * Math.sin(a));
    }
  }

  timeGenerateEnemy -= dt * (1 + (level + 1) * 0.05);
  if (timeGenerateEnemy <= 0) {
    // timeGenerateEnemy = 5 / (level + 1);
    timeGenerateEnemy = 1;
    // if (playTime > 8) {
    const a = Math.random() * Math.PI * 2;
    const d = visibleDist + Math.random() * 100;
    spawnEnemy(
      cat.x + d * Math.cos(a),
      cat.y + d * Math.sin(a),
      ((playTime / 30) | 0) % 3,
      0
    );
    // spawnBox(cat.x + d * Math.cos(a), cat.y + d * Math.sin(a));
    // }
  }
};

const updateHitCounter = (entity: Entity) => {
  if (entity.hit > 0) {
    entity.hit = Math.max(0, entity.hit - dt * 8);
  }
};

const updateCat = () => {
  const dhp = getStat(StatKey.Hp) - cat.hpMax;
  if (dhp > 0) {
    cat.hpMax += dhp;
    cat.hp += dhp;
  }
  cat.hp = Math.min(cat.hpMax, cat.hp + dt * getStat(StatKey.Regen));
  updateHitCounter(cat);
  cat.wobble = reach(cat.wobble, 0, dt * 4);

  if (!mainMenuActive) {
    if (cat.hp > 0) {
      const kdx =
        (keyboardIsDown["ArrowRight"] | keyboardIsDown["KeyD"]) -
        (keyboardIsDown["ArrowLeft"] | keyboardIsDown["KeyA"]);
      const kdy =
        (keyboardIsDown["ArrowDown"] | keyboardIsDown["KeyS"]) -
        (keyboardIsDown["ArrowUp"] | keyboardIsDown["KeyW"]);
      const isKeyboard = kdx || kdy;
      const jdx = isKeyboard ? kdx : vpadDirX;
      const jdy = isKeyboard ? kdy : vpadDirY;

      catMoveDirection = Math.atan2(jdy, jdx);
      catMoveSpeed =
        pointerIsDown || isKeyboard ? Math.min(1, Math.hypot(jdy, jdx)) : 0;
    } else {
      cat.deadTime += dt;
      catMoveDirection = 0;
      catMoveSpeed = 0;
    }
  } else {
    catMoveDirection = (Math.sin(time * Math.PI) * Math.PI) / 2 + Math.PI / 2;
    catMoveSpeed = 1;
  }
  const moveVelocity = getStat(StatKey.MoveSpeed) * catMoveSpeed;

  if (cat.hp > 0) {
    const moveX = Math.cos(catMoveDirection) * moveVelocity;
    const moveY = Math.sin(catMoveDirection) * moveVelocity;
    cat.vx = 20 * moveX;
    cat.vy = 20 * moveY;
  } else {
    cat.vx *= Math.exp(-4 * dt);
    cat.vy *= Math.exp(-4 * dt);
  }

  cat.x0 += cat.vx * dt;
  cat.y0 += cat.vy * dt;

  {
    let dx = cat.x0 - cat.x1;
    let dy = cat.y0 - cat.y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len > 0) {
      dx *= 1 / len;
      dy *= 1 / len;

      cat.x1 = cat.x0 - 8 * dx;
      cat.y1 = cat.y0 - 8 * dy;
    }
  }

  {
    let dx = cat.x0 - cat.x2;
    let dy = cat.y0 - cat.y2;

    const len = Math.sqrt(dx * dx + dy * dy);
    if (len > 0) {
      dx *= 1 / len;
      dy *= 1 / len;

      cat.x2 = cat.x1 - 10 * dx;
      cat.y2 = cat.y1 - 10 * dy;
    }
  }
  {
    let dx = cat.x2 - cat.x3;
    let dy = cat.y2 - cat.y3;

    const len = Math.sqrt(dx * dx + dy * dy);
    if (len > 0) {
      dx *= 1 / len;
      dy *= 1 / len;

      cat.x3 = cat.x2 - 10 * dx;
      cat.y3 = cat.y2 - 10 * dy;
    }
  }

  cat.x = (cat.x1 + cat.x0) / 2;
  cat.y = (cat.y1 + cat.y0) / 2;

  for (let i = 0; i < drops.length; ++i) {
    const drop = drops[i];
    const dx = cat.x - drop.x;
    const dy = cat.y - drop.y;
    const l = Math.hypot(dx, dy);
    drop.captureTime = reach(drop.captureTime, drop.captured, dt * 4);
    if (drop.captured) {
      if (cat.hp > 0) {
        if (l <= drop.radius) {
          drops.splice(i--, 1);
          if (drop.item === DropItem.Xp) {
            addCatXp(drop.count);
          } else if (drop.item === DropItem.Hp) {
            const dhp =
              Math.min(cat.hpMax, cat.hp + 5 * level * drop.count) - cat.hp;
            if (dhp > 0) {
              cat.hp += dhp;
              addTextParticle(cat.x, cat.y, "+" + (dhp | 0) + "hp", "#f93");
            }
          } else if (drop.item === DropItem.Magnet) {
            for (const drop of drops) {
              drop.captured = 1;
            }
          } else if (drop.item === DropItem.Bomb) {
            for (const enemy of enemies) {
              if (enemy.hp > 0) {
                hitEnemy(enemy, enemy.hp);
                shakeCamera(4);
              }
            }
          } else if (drop.item === DropItem.Chest) {
            openLevelUp(1);
          }

          for (let i = 0; i < 10; ++i) {
            const a = Math.random() * Math.PI * 2;
            const d = Math.random() ** 0.5 * 100;
            overlayParticles.push({
              x: drop.x,
              y: drop.y * WORLD_SCALE_Y - 6,
              r: Math.random() * Math.PI * 2,
              damp: 6,
              t: 0,
              maxTime: 0.1 + Math.random() * 0.2,
              color: "#7A5",
              type: ParticleType.Smoke,
              vx: cat.vx + d * Math.cos(a),
              vy: cat.vy + d * Math.sin(a) * WORLD_SCALE_Y,
            });
          }
          cat.wobble = 1;
        } else {
          if (drop.captureTime >= 1) {
            drop.vx = (Math.exp(-dt) * (drop.vx + dt * (50_000 * dx))) / l;
            drop.vy = (Math.exp(-dt) * (drop.vy + dt * (50_000 * dy))) / l;
            drop.x += drop.vx * dt;
            drop.y += drop.vy * dt;
          }
        }
      } else {
        drop.captured = 0;
      }
    } else {
      drop.captured = 0;
      if (cat.hp > 0 && l <= getStat(StatKey.MagnetRadius)) {
        drop.captured = 1;
      } else {
        drop.vx = drop.vx * Math.exp(-dt * 4);
        drop.vy = drop.vy * Math.exp(-dt * 4);
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
      }
    }
    if (testVisible(drop.x, drop.y * WORLD_SCALE_Y, drop.radius * 4)) {
      objectsToDraw.push(drop);
    }
  }
};

const checkBodyCollision = (a: Entity, b: Entity) => {
  const nx = a.x - b.x;
  const ny = a.y - b.y;
  const sqrDist = nx * nx + ny * ny;
  const D = a.radius + b.radius;
  if (sqrDist > 0 && sqrDist < D * D) {
    const pen = (D / Math.sqrt(sqrDist) - 1) / 2;
    const scale = 1 * pen;
    a.x += nx * scale;
    a.y += ny * scale;
    b.x -= nx * scale;
    b.y -= ny * scale;
  }
};

const drawCat = () => {
  const color = bwColor(easeQuadOut(cat.hit));
  const deadState = Math.min(1, 2 * cat.deadTime);
  const z =
    -20 * Math.abs(Math.sin(deadState * Math.PI * 2)) * (1 - deadState) +
    deadState * 5;
  const move = -Math.cos(catMoveDirection);
  const moveVelocity = getStat(StatKey.MoveSpeed) * catMoveSpeed;
  const moveX = Math.cos(catMoveDirection) * moveVelocity;
  const moveY = Math.sin(catMoveDirection) * moveVelocity;
  const tailX = cat.x1 - cat.x0;
  const tailY = cat.y1 - cat.y0;
  ctx.save();
  ctx.translate(cat.x0, cat.y0 * WORLD_SCALE_Y + z);
  ctx.scale(
    1 + 0.2 * Math.cos(time * 32) * cat.wobble,
    1 + 0.2 * Math.sin(time * 32) * cat.wobble
  );

  // draw head
  ctx.lineCap = "butt";
  ctx.lineJoin = "round";
  ctx.lineWidth = 10;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  ctx.beginPath();
  ctx.moveTo(move * 2, -15);
  ctx.quadraticCurveTo(0, -10, 0, -5);
  ctx.quadraticCurveTo(0 + tailX * 0.5, -5 + tailY * 0.5, tailX, -5 + tailY);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(tailX, tailY - 5, 5, 0, Math.PI * 2);

  ctx.fill();

  {
    ctx.lineCap = "round";
    const tx = cat.x2 - cat.x1;
    const ty = (cat.y2 - cat.y1) / 1.4;
    const tx2 = cat.x3 - cat.x2;
    const ty2 = (cat.y3 - cat.y2) / 1.4;
    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.moveTo(tailX, tailY - 7);
    ctx.quadraticCurveTo(
      tailX + tx,
      tailY + ty,
      tailX + tx + tx2,
      tailY + ty + ty2
    );
    // ctx.lineTo(tailX + cat2X - tailEndX, tailY + 8 + cat2Y - tailEndY);
    ctx.stroke();
  }

  // ctx.beginPath();
  // ctx.moveTo((time % 2) - 5, 12.5);
  // ctx.quadraticCurveTo(5, 12.5, 10, 12.5);
  // ctx.strokeStyle = "black";
  // ctx.lineWidth = 5;
  // ctx.stroke();

  //ctx.stroke()

  {
    ctx.beginPath();

    const df = Math.PI / 2;
    const handsUp = deadState * 2;
    const handsUpX = deadState * 4;
    const mx = Math.abs(moveX) * catMoveSpeed;
    const my = 3 * catMoveSpeed * Math.sign(-moveX);
    const mt = time * 12 * Math.min(2, moveVelocity);
    let c1 = -handsUpX + mx * Math.cos(mt);
    let c2 = my * Math.sin(mt);
    ctx.moveTo(-3, -5 + deadState * 3);
    ctx.lineTo(-3 + c1, 1 - Math.max(0, c2) - handsUp);

    c1 = handsUpX + mx * Math.cos(mt + 2 * df);
    c2 = my * Math.sin(mt + 2 * df);
    ctx.moveTo(3, -5 + deadState * 3);
    ctx.lineTo(3 + c1, 1 - Math.max(0, c2) - handsUp);

    c1 = -handsUpX + mx * Math.cos(mt + df);
    c2 = my * Math.sin(mt + df);
    ctx.moveTo(tailX - 3, tailY - 5 + deadState * 3);
    ctx.lineTo(tailX - 3 + c1, tailY + 1 - Math.max(0, c2) - handsUp);

    c1 = handsUpX + mx * Math.cos(mt + 3 * df);
    c2 = my * Math.sin(mt + 3 * df);
    ctx.moveTo(tailX + 3, tailY - 5 + deadState * 3);
    ctx.lineTo(tailX + 3 + c1, tailY + 1 - Math.max(0, c2) - handsUp);

    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(0, -15);
  ctx.rotate(move / 3);
  ctx.translate(move * 2, 0);
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(-4, -5);
  ctx.lineTo(-1, 0);
  ctx.lineTo(1, 0);
  ctx.lineTo(4, -5);
  ctx.lineTo(5, 0);
  ctx.fill();

  if (moveY >= 0) {
    const off = move * 2;
    if (cat.hp > 0) {
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(3 - off, 5, 2, 0, Math.PI * 2);
      ctx.arc(-3 - off, 5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(3 - off, 5, 0.5, 0, Math.PI * 2);
      ctx.arc(-3 - off, 5, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#fff";
      ctx.moveTo(-2.5 - off - 1, 6 - 1);
      ctx.lineTo(-2.5 - off + 1, 6 + 1);
      ctx.moveTo(-2.5 - off + 1, 6 - 1);
      ctx.lineTo(-2.5 - off - 1, 6 + 1);
      ctx.moveTo(2.5 - off - 1, 6 - 1);
      ctx.lineTo(2.5 - off + 1, 6 + 1);
      ctx.moveTo(2.5 - off + 1, 6 - 1);
      ctx.lineTo(2.5 - off - 1, 6 + 1);
      ctx.stroke();
    }

    // mouth
    // ctx.beginPath();
    // ctx.lineWidth = 0.4;
    // ctx.lineCap = "round";
    // ctx.strokeStyle = "pink";
    // ctx.moveTo(-1.5 - off, 11 - 2);
    // ctx.quadraticCurveTo(-1 - off, 12 - 2, 0 - off, 10 - 2);
    // ctx.quadraticCurveTo(1 - off, 12 - 2, 1.5 - off, 11 - 2);
    // ctx.stroke();

    // nose
    ctx.fillStyle = "pink";
    ctx.beginPath();
    ctx.arc(-off, 12 - 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
  } else {
    const off = move * 2;
    ctx.arc(3 - off, 5, 2, 0, Math.PI * 2);
    ctx.arc(-3 - off, 5, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  ctx.restore();
};

let update = (_T: number) => {
  // requestAnimationFrame(update);
  setTimeout(update, 1 / 60);
  _T = performance.now();
  beginFrame(_T);

  ctx.fillStyle = color_ground;
  ctx.fillRect(0, 0, gameWidth, gameHeight);

  // ctx.globalAlpha = 0.1;
  // ctx.fillStyle = "black";
  // ctx.arc(pointerX, pointerY, 2, 0, Math.PI * 2);
  // ctx.fill();
  // ctx.globalAlpha = 1;

  resetSounds();

  nearestEnemies.length = 0;
  objectsToDraw.length = 0;
  objectsToDraw.push(cat);

  updateCat();

  for (let i = 0; i < enemies.length; ++i) {
    const enemy = enemies[i];
    for (let j = i + 1; j < enemies.length; ++j) {
      const b = enemies[j];
      checkBodyCollision(enemy, b);
    }
    checkBodyCollision(enemy, cat);

    updateHitCounter(enemy);

    if (enemy.hp) {
      let lx = cat.x - enemy.x;
      let ly = cat.y - enemy.y;
      const l = Math.hypot(lx, ly);
      enemy.distanceToPlayer = l;
      nearestEnemies.push(enemy);
      enemy.attackTimer = Math.max(0, enemy.attackTimer - dt);
      if (cat.hp > 0) {
        if (l <= cat.hitRadius + enemy.radius) {
          if (enemy.damage > 0 && enemy.attackTimer <= 0) {
            enemy.attackTimer = 1;
            hitCat(enemy.damage);
          }
        }
      } else {
        lx = -0.5 * lx;
        ly = -0.5 * ly;
      }
      enemy.moveTime += dt * 8;
      if (l > 0) {
        const moveF = lerp(
          1,
          Math.max(0, Math.sin(enemy.moveTime)),
          enemy.sinMove
        );
        const speed = moveF * enemy.maxVelocity;
        enemy.vx = (speed * lx) / l;
        enemy.vy = (speed * ly) / l;
        enemy.x += enemy.vx * dt;
        enemy.y += enemy.vy * dt;
      }
    } else {
      enemy.vx *= Math.exp(-5 * dt);
      enemy.vy *= Math.exp(-5 * dt);
      enemy.x += enemy.vx * dt;
      enemy.y += enemy.vy * dt;
      enemy.deadTime += dt;
      if (enemy.deadTime >= enemy.deadTimeMax) {
        enemies.splice(i--, 1);
      }
    }
    if (testVisible(enemy.x, enemy.y * WORLD_SCALE_Y, enemy.radius * 4)) {
      objectsToDraw.push(enemy);
    }
  }

  for (let i = 0; i < projectiles.length; ++i) {
    const proj = projectiles[i];
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;

    if (proj.followCat) {
      proj.followCat.angle += dt * proj.followCat.rotation;
      proj.x = proj.followCat.radius * Math.cos(proj.followCat.angle) + cat.x;
      proj.y = proj.followCat.radius * Math.sin(proj.followCat.angle) + cat.y;
      proj.vx = cat.vx;
      proj.vy = cat.vy;
    } else if (proj.gfx === CharItem.Cross) {
      const dx = cat.x - proj.x;
      const dy = cat.y - proj.y;
      const l = Math.hypot(dx, dy);
      proj.vx = Math.exp(-dt) * (proj.vx + dt * ((200 * dx) / l));
      proj.vy = Math.exp(-dt) * (proj.vy + dt * ((200 * dy) / l));
      if (l < cat.radius + proj.radius) {
        proj.time = proj.timeMax;
      }
    }

    proj.time += dt;

    proj.timer -= dt;
    if (proj.timer <= 0) {
      for (let j = 0; j < enemies.length; ++j) {
        const enemy = enemies[j];
        if (
          enemy.hp > 0 &&
          Math.hypot(proj.x - enemy.x, proj.y - enemy.y) <=
            proj.damageRadius + enemy.radius
        ) {
          hitEnemy(enemy, proj.damage);
          if (!--proj.damageCount) {
            proj.time = proj.timeMax;
            break;
          }
          --proj.damageRepeat;
          if (!proj.damageRepeat) {
            proj.time = proj.timeMax;
            break;
          }
          proj.timer = proj.period;
        }
      }
    }
    if (proj.time >= proj.timeMax) {
      projectiles.splice(i--, 1);
    } else {
      if (
        proj.visible &&
        testVisible(proj.x, proj.y * WORLD_SCALE_Y, proj.radius * 4)
      ) {
        objectsToDraw.push(proj);
      }
    }
  }

  if (!mainMenuActive && cat.hp > 0) {
    updateStats();
    updateWeapons();
    updateLevelProgress();
  }

  mainMenuTime = reach(mainMenuTime, mainMenuActive, dt * 4);
  mainMenuIntroTime += dt * 2;
  if (mainMenuActive && (pointerDown || keyboardDown.length)) {
    if (mainMenuIntroTime < 1) {
      mainMenuIntroTime = 1;
    } else {
      startLevel();
    }
  }
  let scale = lerp(2, 4, mainMenuTime ** 2);
  scale = lerp(scale, 4, 1 - (1 - clamp(cat.deadTime / 2, 0, 1)) ** 3);
  beginCamera(cat.x0, cat.y0 * WORLD_SCALE_Y, scale);

  updateVPad();

  drawGround();

  if (DEBUG_CAMERA) {
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.fillStyle = "#000";
    ctx.arc(cameraPointerX, cameraPointerY, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (mainMenuIntroTime < 2) {
    const t = clamp(mainMenuIntroTime - 1, 0, 1);
    ctx.fillStyle = "rgba(0,0,0," + (1 - t ** 3) + ")";
    ctx.fillRect(
      visibleX0,
      visibleY0,
      visibleX1 - visibleX0,
      visibleY1 - visibleY0
    );
  } else if (cat.deadTime > 0) {
    const t = clamp(cat.deadTime / 2, 0, 1);
    ctx.fillStyle = "rgba(0,0,0," + 0.8 * t ** 2 + ")";
    ctx.fillRect(
      visibleX0,
      visibleY0,
      visibleX1 - visibleX0,
      visibleY1 - visibleY0
    );
  }

  objectsToDraw.sort((a, b) => a.y - b.y);

  if (DEBUG_RADIUS) {
    for (const obj of projectiles) {
      ctx.globalAlpha = 1 - obj.time / obj.timeMax;
      ctx.beginPath();
      ctx.ellipse(
        obj.x,
        obj.y * WORLD_SCALE_Y,
        obj.radius,
        obj.radius * WORLD_SCALE_Y,
        0,
        0,
        Math.PI * 2
      );
      ctx.strokeStyle = color_debug_red;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // ctx.globalAlpha = 0.2;

  for (const obj of objectsToDraw) {
    fillWorldCircle(obj.x, obj.y, obj.shadowSize, color_shadows);

    if (DEBUG_RADIUS) {
      ctx.beginPath();
      ctx.ellipse(
        obj.x,
        obj.y * WORLD_SCALE_Y,
        obj.radius,
        obj.radius * WORLD_SCALE_Y,
        0,
        0,
        Math.PI * 2
      );
      ctx.strokeStyle = color_debug_red;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  // ctx.globalAlpha = 1;
  drawGroundParticles();
  for (const obj of objectsToDraw) {
    if (obj.type === EntityType.Player) {
      drawCat();
    } else if (obj.type === EntityType.Enemy) {
      drawEnemy(obj as Enemy);
    } else if (obj.type === EntityType.Drop) {
      drawDrop(obj as Drop);
    } else if (obj.type === EntityType.Projectile) {
      drawProjectile(obj as Projectile);
    }
  }

  // ctx.save();
  // ctx.translate(cat.x, cat.y * WORLD_SCALE_Y);
  // drawChest();
  // ctx.restore();

  drawOverlayParticles();

  if (!mainMenuActive) {
    drawTextParticles();
  }

  ctx.restore();

  drawXpBar();
  if (!mainMenuActive && cat.hp > 0) {
    drawHealthBar();
  }

  drawVPad(1 - mainMenuTime ** 2);

  levelUpScreen();
  if (mainMenuTime > 0) {
    if (mainMenuIntroTime < 1) {
      ctx.fillStyle = "rgba(0,0,0," + (1 - mainMenuTime ** 3) + ")";
      ctx.fillRect(0, 0, gameWidth, gameHeight);
    }
    const t = clamp(mainMenuIntroTime - 1, 0, 1);
    const st = (t * mainMenuTime) ** 2;
    ctx.save();
    ctx.translate(
      gameWidth / 2,
      (st * gameHeight) / 2 - 100 + Math.sin(time * 4) * 10
    );
    ctx.rotate(Math.sin(time * 9) * 0.1);
    drawTextCenter(0, 0, "Cat Survivors", "#fff", 24);
    ctx.restore();
    if (Math.sin(time * 8) >= 0) {
      drawTextCenter(
        gameWidth / 2,
        gameHeight / 2 + 100 + ((1 - st) * gameHeight) / 2,
        "Press any key",
        "#fff",
        15
      );
    }
  }

  if (!mainMenuActive && cat.deadTime > 0) {
    const t = clamp(cat.deadTime - 1, 0, 1);
    const st = t ** 2;
    // if (t > 0) {
    //   ctx.fillStyle = "rgba(0,0,0," + 0.5 * t ** 3 + ")";
    //   ctx.fillRect(0, 0, gameWidth, gameHeight);
    // }

    ctx.save();
    ctx.translate(
      gameWidth / 2,
      (st * gameHeight) / 2 - 100 + Math.sin(time * 4) * 10
    );
    ctx.rotate(Math.sin(time * 9) * 0.1);
    drawTextCenter(0, 0, "GAME OVER", "#fff", 24);
    ctx.restore();

    drawTextCenter(
      gameWidth / 2,
      gameHeight / 2 + 100 + ((1 - st) * gameHeight) / 2,
      "Try again",
      "#fff",
      15
    );

    if (pointerDown) {
      resetLevel();
    }
  }

  if (__LOCAL_DEV_SERVER__) {
    handleCheats();
  }

  endFrame();
};
// requestAnimationFrame(update);
setTimeout(update, 1 / 60);

const drawProjectile = (proj: Projectile) => {
  const startScale = Math.min(1, proj.time * 8) ** 2;
  if (proj.gfx === CharItem.Cross) {
    ctx.save();
    ctx.translate(proj.x, proj.y * WORLD_SCALE_Y - 8);
    ctx.scale(
      startScale * (1 + Math.sin(proj.time * 13) / 8),
      (startScale * (1 + Math.cos(proj.time * 19) / 8)) / 2
    );
    ctx.rotate(proj.time * 8);
    ctx.beginPath();
    ctx.moveTo(-proj.radius, 0);
    ctx.lineTo(proj.radius, 0);
    ctx.moveTo(0, -proj.radius);
    ctx.lineTo(0, proj.radius);
    ctx.strokeStyle = "#CFF";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  } else if (proj.gfx === CharItem.Flames) {
    const sc = proj.radius / 6;
    {
      const a = Math.random() * Math.PI * 2;
      const d = startScale * Math.random() ** 0.5 * (proj.radius / 2);
      const x = proj.x + d * Math.cos(a);
      const y = proj.y * WORLD_SCALE_Y + d * Math.sin(a);

      groundParticles.push({
        x,
        y: y - proj.radius * 2,
        r: Math.random() * Math.PI * 2,
        damp: 6,
        t: 0,
        maxTime: 0.1 + Math.random() * 0.3,
        color: "#F30",
        type: ParticleType.Smoke,
        vx: Math.random() * 10 * (x - proj.x),
        vy: Math.random() * 10 * (y - proj.y * WORLD_SCALE_Y),
        scale: sc,
      });
    }
    {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() ** 0.5 * (proj.radius / 2);
      const x = proj.x + d * Math.cos(a);
      const y = proj.y * WORLD_SCALE_Y + d * Math.sin(a);

      overlayParticles.push({
        x,
        y: y - proj.radius * 2,
        r: Math.random() * Math.PI * 2,
        damp: 9,
        t: 0,
        maxTime: 0.1 + Math.random() * 0.2,
        color: "#F90",
        type: ParticleType.Smoke,
        vx: proj.vx + Math.random() * 10 * (x - proj.x),
        vy: proj.vy + Math.random() * 10 * (y - proj.y * WORLD_SCALE_Y),
        scale: sc,
      });
    }
    // ctx.save();
    // ctx.translate(proj.x, proj.y * WORLD_SCALE_Y - proj.radius * 2);
    // ctx.scale(
    // 1 + Math.sin(proj.time * 13) / 8,
    // 1 + Math.cos(proj.time * 19) / 8
    // );
    // ctx.beginPath();
    // ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
    // ctx.strokeStyle = "#ff9";
    // ctx.fillStyle = "#f90";
    // ctx.fill();
    // ctx.stroke();
    // ctx.restore();
  } else if (proj.gfx === CharItem.Lightning) {
    ctx.save();
    ctx.translate(proj.x, proj.y * WORLD_SCALE_Y);
    ctx.scale(
      startScale * (1 + Math.sin(proj.time * 13) / 8),
      startScale * (1 + Math.cos(proj.time * 19) / 8)
    );

    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.strokeStyle = "#EFF";
    const d = Math.random() * proj.damageRadius;
    const a = Math.random() * Math.PI * 2;
    let lx = d * Math.cos(a);
    let ly = d * Math.sin(a) * WORLD_SCALE_Y;
    ctx.moveTo(lx, ly);
    for (let i = 1; i >= 0; i -= 0.05) {
      lx += 20 * (Math.random() - 0.5);
      ly -= 4 + 10 * Math.random();
      ctx.lineTo(lx * i ** 8 + 2 * (Math.random() - 0.5), ly);
    }
    ctx.stroke();
    ctx.restore();
  } else if (proj.gfx === CharItem.MilkGun) {
    ctx.save();
    ctx.translate(proj.x, proj.y * WORLD_SCALE_Y - proj.radius * 2);
    ctx.scale(
      startScale * (1 + Math.sin(proj.time * 13) / 8),
      startScale * (1 + Math.cos(proj.time * 19) / 8)
    );
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
    ctx.strokeStyle = "#CFF";
    ctx.fillStyle = "#CEF";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (proj.gfx === CharItem.Knife) {
    ctx.save();
    ctx.translate(proj.x, proj.y * WORLD_SCALE_Y - proj.radius * 2);
    ctx.scale(
      startScale * (1 + Math.sin(proj.time * 13) / 8),
      startScale * (1 + Math.cos(proj.time * 19) / 8)
    );
    ctx.rotate(Math.atan2(proj.vy * WORLD_SCALE_Y, proj.vx));
    ctx.beginPath();
    ctx.moveTo(-proj.radius, 0);
    ctx.lineTo(proj.radius, 0);
    ctx.strokeStyle = "#CFF";
    ctx.stroke();
    ctx.restore();
  } else if (proj.gfx === CharItem.Bible) {
    ctx.save();
    ctx.translate(proj.x, proj.y * WORLD_SCALE_Y - proj.radius * 2);
    ctx.scale(
      startScale * (1 + Math.sin(proj.time * 13) / 8),
      startScale * (1 + Math.cos(proj.time * 19) / 8)
    );
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
    ctx.strokeStyle = "#CCC";
    ctx.fillStyle = "#779";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
};

const drawEnemy = (enemy: Enemy) => {
  if (enemy.deadTime > 1 && (enemy.deadTime * 8) % 2 < 0.9) {
    return;
  }
  ctx.save();

  if (enemy.enemyType === EnemyType.Blob) {
    ctx.strokeStyle = color_stroke_black;
    const scale = enemy.radius / 3;
    if (enemy.hp) {
      const iat = enemy.attackTimer ** 3;
      const attackPunch = Math.sin(iat * Math.PI) / 4;
      const attackDx = attackPunch * (cat.x - enemy.x);
      const attackDy = attackPunch * (cat.y - enemy.y);
      ctx.translate(
        enemy.x + attackDx,
        (enemy.y + attackDy) * WORLD_SCALE_Y - enemy.radius / 2
      );
      const moveF = Math.max(0, Math.sin(enemy.moveTime));
      ctx.scale(
        scale * Math.sign(cat.x - enemy.x),
        scale * (0.9 + 0.2 * moveF)
      );
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fillStyle = bwColor(0.5 + 0.5 * easeQuadOut(enemy.hit));
      ctx.fill();

      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.arc(0, 0, 0.3, 0, Math.PI * 2);
      ctx.arc(1.5, 0, 0.3, 0, Math.PI * 2);
      ctx.fill();
      // ctx.stroke();
    } else {
      const rt = enemy.deadTime / enemy.deadTimeMax;
      ctx.translate(
        enemy.x,
        (enemy.y -
          enemy.radius / 2 -
          20 * Math.sin(Math.min(1, enemy.deadTime * 2) * Math.PI)) *
          WORLD_SCALE_Y
      );

      ctx.rotate((1 - (1 - rt) ** 3) * enemy.moveTime);
      ctx.scale(scale, scale * (1 - 0.2 * Math.min(1, enemy.deadTime * 2)));
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fillStyle = bwColor(0.1 + 0.9 * easeQuadOut(enemy.hit));
      ctx.fill();
      // ctx.stroke();
    }
  } else if (enemy.enemyType === EnemyType.Box) {
    ctx.translate(enemy.x - 1, enemy.y * WORLD_SCALE_Y + 1);
    // ctx.beginPath();
    //ctx.rotate(Math.PI / 4);
    const s = 8;
    const sz = s / 2;
    const of = sz / 2;
    ctx.scale(1, 1 + Math.sin(enemy.moveTime + time * 8) / 20);
    ctx.fillStyle = "#861";
    ctx.beginPath();
    ctx.moveTo(-sz, -s);
    ctx.lineTo(-sz + of, -s - of);
    ctx.lineTo(sz + of, -s - of);
    ctx.lineTo(sz + of, 0 - of);
    ctx.lineTo(sz, 0);
    ctx.fill();
    ctx.fillStyle = "#ca6";
    ctx.fillRect(-sz, -s, s, s);
    ctx.fillStyle = "#963";
    ctx.fillRect(-2, -3, 5, 1);
  } else if (enemy.enemyType === EnemyType.Fly) {
    const rt = enemy.deadTime / enemy.deadTimeMax;
    ctx.globalAlpha = 1 - rt ** 4;
    ctx.translate(enemy.x, enemy.y * WORLD_SCALE_Y - 10 + 7 * rt * rt);
    ctx.rotate((1 - (1 - rt) ** 3) * enemy.moveTime);
    // ctx.scale(1 - rt, 1 - rt);
    const c2 = easeQuadOut(enemy.hit);
    const ts = lerp(Math.sin(enemy.moveTime * 4), -1, rt);
    const scale = enemy.radius / 3.5;
    ctx.scale(scale, scale);
    ctx.save();
    ctx.rotate(ts);
    ctx.fillStyle = bwColor(lerp(0.8, 1, c2));
    ctx.beginPath();
    ctx.ellipse(-2, 0, 2, 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.rotate(-ts);
    ctx.fillStyle = bwColor(lerp(0.8, 1, c2));
    ctx.beginPath();
    ctx.ellipse(2, 0, 2, 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = bwColor(lerp(0.3, 1, c2));
    ctx.beginPath();
    ctx.arc(0, 0.5, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(-1, 1 + ts / 2, 0.75, 0, Math.PI * 2);
    ctx.arc(1, 1 + ts / 2, 0.75, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.enemyType === EnemyType.Snake) {
    const rt = enemy.deadTime / enemy.deadTimeMax;
    ctx.globalAlpha = 1 - rt ** 4;
    ctx.translate(
      enemy.x,
      enemy.y * WORLD_SCALE_Y - 10 * Math.sin(rt * Math.PI)
    );

    // ctx.rotate((1 - (1 - rt) ** 3) * enemy.moveTime);
    // ctx.scale(1 - rt, 1 - rt);
    const c2 = easeQuadOut(enemy.hit);
    const ts = lerp(Math.sin(enemy.moveTime * 4), -1, rt);
    const scale = enemy.radius / 3.5;
    ctx.scale(scale * Math.sign(cat.x - enemy.x), scale);
    ctx.save();
    ctx.strokeStyle = bwColor(lerp(0.1, 1, c2));
    ctx.beginPath();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = 1;
    const off = Math.sin(-2 * enemy.moveTime);
    const head = 5 - rt * 5;
    ctx.moveTo(6, -head + off);
    // ctx.quadraticCurveTo(4, -5, 4, Math.sin(-2 * enemy.moveTime));
    ctx.quadraticCurveTo(4, -head - 1, 4, -(head / 2 - 1) - off / 2);
    ctx.quadraticCurveTo(
      4,
      -(head / 2 - 1) - off / 2,
      4,
      -(head / 2 - 1) - off
    );
    for (let i = 0; i < 7; ++i) {
      const t = i / 7;
      const t2 = (i + 0.5) / 7;
      const x1 = 4 - t * (10 + Math.sin(enemy.moveTime));
      const y1 = Math.sin(-2 * enemy.moveTime + 2 * Math.PI * 2 * t) * (1 - t);
      const x2 = 4 - t2 * (10 + Math.sin(enemy.moveTime));
      const y2 =
        Math.sin(-2 * enemy.moveTime + 2 * Math.PI * 2 * t2) * (1 - t2);
      // ctx.lineTo(x1, y1);
      // ctx.lineTo(x2, y2);
      ctx.quadraticCurveTo(x1, y1, x2, y2);
    }
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.rotate(0.1);
    ctx.beginPath();
    ctx.arc(5 - 1, -(6 - 6 * rt) + off / 2, 0.75, 0, Math.PI * 2);
    ctx.arc(5 + 1, -(6 - 6 * rt) + off / 2, 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
};

const drawHealthBar = () => {
  const w = 30;
  const w2 = (w * cat.hp) / cat.hpMax;
  const h = 4;
  ctx.save();
  ctx.translate(gameWidth / 2 - w / 2, gameHeight / 2 + 20);
  ctx.lineCap = "round";
  ctx.lineWidth = h + 2;
  ctx.strokeStyle = "#222";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.lineWidth = h;
  ctx.strokeStyle = "#210";
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.stroke();

  if (w2 > 0) {
    ctx.beginPath();
    ctx.lineWidth = h;
    ctx.strokeStyle = "#C42";
    ctx.moveTo(0, 0);
    ctx.lineTo(w2, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.lineWidth = h / 3;
    ctx.strokeStyle = "#F88";
    ctx.moveTo(0, -h / 3);
    ctx.lineTo(w2, -h / 3);
    ctx.stroke();
  }

  ctx.restore();
};

const drawXpBar = () => {
  if (mainMenuActive) return;
  const w = gameWidth - 40 - 12;
  const w2 = (w * xp) / getNextLevelXp();
  const h = 6;
  ctx.save();
  ctx.translate(6 + 40, 8 - 20 * mainMenuTime ** 2);
  drawText(-42, 3, "Lvl " + (level + 1), "#fff", 10);
  drawText(-42, 20, formatMMSS(playTime) + " F:" + frags, "#fff", 10);
  ctx.beginPath();
  ctx.lineCap = "round";
  ctx.lineWidth = h + 2;
  ctx.strokeStyle = "#111";
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.lineWidth = h;
  ctx.strokeStyle = "#042";
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.stroke();

  if (w2 > 0) {
    ctx.beginPath();
    ctx.lineWidth = h;
    ctx.strokeStyle = "#2C4";
    ctx.moveTo(0, 0);
    ctx.lineTo(w2, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.lineWidth = h / 3;
    ctx.strokeStyle = "#8F8";
    ctx.moveTo(0, -h / 3);
    ctx.lineTo(w2, -h / 3);
    ctx.stroke();
  }

  drawSlotArray(
    -30,
    40,
    slots.filter((x) => !getCharItemPassive(x.type)),
    getStat(StatKey.WeaponSlots)
  );
  drawSlotArray(
    -30,
    64,
    slots.filter((x) => getCharItemPassive(x.type)),
    getStat(StatKey.PassiveSlots)
  );

  if (__LOCAL_DEV_SERVER__) {
    let px = -30;
    let py = 80;
    const dy = 10;
    drawText(px, py, "max hp: " + getStat(StatKey.Hp), "#fff", 8);
    py += dy;
    drawText(px, py, "+xp: " + getStat(StatKey.Xp), "#fff", 8);
    py += dy;
    drawText(px, py, "Armor: " + getStat(StatKey.Armor), "#fff", 8);
    py += dy;
    drawText(px, py, "Area: " + getStat(StatKey.DamageRadius), "#fff", 8);
    py += dy;
    drawText(px, py, "Damage: " + getStat(StatKey.BaseDamage), "#fff", 8);
    py += dy;
    drawText(
      px,
      py,
      "Bullet speed: " + getStat(StatKey.BulletSpeed),
      "#fff",
      8
    );
    py += dy;
    drawText(
      px,
      py,
      "Extra proj: " + getStat(StatKey.ExtraProjectiles),
      "#fff",
      8
    );
    py += dy;
    drawText(
      px,
      py,
      "Regen " + getStat(StatKey.Regen) + " per second",
      "#fff",
      8
    );
    py += dy;
    drawText(
      px,
      py,
      "Speed mod weapon " + getStat(StatKey.FireRate),
      "#fff",
      8
    );
    py += dy;
    drawText(px, py, "Luck " + getStat(StatKey.Luck), "#fff", 8);
    py += dy;
    drawText(
      px,
      py,
      "Magnet Radius " + getStat(StatKey.MagnetRadius),
      "#fff",
      8
    );
    py += dy;
    drawText(
      px,
      py,
      "Passive Slots " + getStat(StatKey.PassiveSlots),
      "#fff",
      8
    );
    py += dy;
    drawText(px, py, "Weapon Slots " + getStat(StatKey.WeaponSlots), "#fff", 8);
    py += dy;
    drawText(px, py, "Move Speeed " + getStat(StatKey.MoveSpeed), "#fff", 8);
    py += dy;
  }
  ctx.restore();
};

const drawSlotArray = (
  x: number,
  y: number,
  slots: SlotInstance[],
  max: number
) => {
  for (let i = 0; i < max; ++i) {
    const sz = 20;
    ctx.save();
    const px = x + (sz + 4) * i;
    ctx.translate(px, y);
    ctx.rotate(-0.1);
    const slot = slots[i];
    ctx.fillStyle = slot ? "#999" : "#111";
    ctx.globalAlpha = slot ? 1 : 0.3;
    ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
    if (slot) {
      ctx.globalAlpha = 1;
      drawIcon(0, 0, CharItem_Icons[slot.type], 15);
      drawText(4, -4, "" + (slot.level + 1), "#fff", 10);
    }
    ctx.restore();
  }
};

const hitCat = (damage: number) => {
  damage = Math.max(0, damage - getStat(StatKey.Armor));
  if (damage > 0) {
    if (Math.random() < getStat(StatKey.Luck)) {
      addTextParticle(cat.x, cat.y, "DODGE", "#ccF");
    } else if (Math.random() < getStat(StatKey.Luck)) {
      addTextParticle(cat.x, cat.y, "MISS", "#ccc");
    } else {
      cat.hp = Math.max(0, cat.hp - Math.max(0, damage));
      cat.hit = 1;
      shakeCamera(1);
      addTextParticle(cat.x, cat.y, "" + damage, "#900");
      if (!cat.hp) {
        cat.wobble = 1;
        shakeCamera(3);
        cat.vx = (0.5 - Math.random()) * 500;
        cat.vy = (0.5 - Math.random()) * 500;
      } else {
        playSound_hit();
      }
    }
  } else {
    addTextParticle(cat.x, cat.y, "0", "#ccc");
  }
};

const hitEnemy = (enemy: Enemy, damage: number) => {
  enemy.hp = Math.max(0, enemy.hp - damage);
  enemy.hit = 1;
  if (enemy.hp > 0) {
    playSound_hit();
  } else {
    playSound_kick();
  }

  addTextParticle(enemy.x, enemy.y, "" + (damage | 0), "#fff");
  for (let i = 0; i < 10; ++i) {
    const d = Math.random() ** 0.5 * 100;
    const a = Math.random() * Math.PI * 2;
    overlayParticles.push({
      type: ParticleType.RoundSpark,
      x: enemy.x,
      y: enemy.y * WORLD_SCALE_Y - enemy.radius * 0.25,
      vx: d * Math.cos(a),
      vy: d * Math.sin(a) * WORLD_SCALE_Y,
      r: Math.random() * Math.PI * 2,
      t: 0,
      maxTime: 0.05 + 0.3 * Math.random(),
      color: enemy.enemyType === EnemyType.Box ? "#ccc" : "#930",
      damp: 1,
    });
  }
  if (!enemy.hp) {
    if (enemy.enemyType === EnemyType.Box) {
      if (Math.random() < 0.8 && cat.hp < cat.hpMax) {
        addDropItem(enemy.x, enemy.y, DropItem.Hp, enemy.dropXp);
      } else if (Math.random() < 0.8) {
        addDropItem(enemy.x, enemy.y, DropItem.Xp, enemy.dropXp);
      } else {
        if (Math.random() < 0.5) {
          addDropItem(enemy.x, enemy.y, DropItem.Magnet, 1);
        } else {
          addDropItem(enemy.x, enemy.y, DropItem.Bomb, 1);
        }
      }
      for (let i = 0; i < 10; ++i) {
        const d = Math.random() ** 0.5 * 100;
        const a = Math.random() * Math.PI * 2;
        overlayParticles.push({
          type: ParticleType.Smoke,
          x: enemy.x,
          y: enemy.y * WORLD_SCALE_Y - enemy.radius * 0.25,
          vx: d * Math.cos(a),
          vy: d * Math.sin(a) * WORLD_SCALE_Y,
          r: Math.random() * Math.PI * 2,
          t: 0,
          maxTime: 0.05 + 0.3 * Math.random(),
          color: "#fe9",
          damp: 1,
        });
      }
    } else {
      if (enemy.dropXp < 0) {
        addDropItem(enemy.x, enemy.y, DropItem.Chest, 1);
      } else if (Math.random() < 0.9) {
        addDropItem(enemy.x, enemy.y, DropItem.Xp, enemy.dropXp);
      }
      addFrag();
    }
    enemy.vx = enemy.x - cat.x;
    enemy.vy = enemy.y - cat.y;
    const l = Math.hypot(enemy.vx, enemy.vy);
    if (l > 0) {
      enemy.vx *= 100 / l;
      enemy.vy *= 100 / l;
    }
    enemy.moveTime = Math.sign(enemy.vx) * Math.PI * (4 + 8 * Math.random());
    enemy.deadTime = 0;
  }
};

const updateWeapons = () => {
  nearestEnemies.sort((a, b) => b.distanceToPlayer - a.distanceToPlayer);

  for (let i = 0; i < slots.length; ++i) {
    const slot = slots[i];
    if (slot) {
      const wpn = slot.type;
      if (!getCharItemPassive(wpn)) {
        const fireSpeed =
          slot.stats[WeaponStatKey.FireSpeed] * getStat(StatKey.FireRate);
        const damage =
          slot.stats[WeaponStatKey.Damage] * getStat(StatKey.BaseDamage);
        const modDamageArea =
          slot.stats[WeaponStatKey.DamageArea] * getStat(StatKey.DamageRadius);
        const bulletSpeed =
          slot.stats[WeaponStatKey.BulletSpeed] * getStat(StatKey.BulletSpeed);
        const projectilesCount =
          getStat(StatKey.ExtraProjectiles) +
          slot.stats[WeaponStatKey.Projectile];
        slot.attackTimer -= dt * fireSpeed;
        if (slot.attackTimer < 0) {
          slot.burstClip = projectilesCount;
          slot.attackTimer = 1;
        }
        slot.animation += dt;
        slot.burstTimer -= 8 * dt * slot.stats[WeaponStatKey.BurstSpeed];
        if (wpn === CharItem.Claws) {
          const enemy =
            nearestEnemies[Math.max(0, nearestEnemies.length - slot.burstClip)];
          const attackRadius = 40 * modDamageArea;
          if (enemy && enemy.distanceToPlayer < attackRadius) {
            if (slot.burstTimer < 0 && slot.burstClip) {
              playSound_noise();
              hitEnemy(enemy, damage);
              overlayParticles.push({
                type: ParticleType.Paw,
                x: enemy.x,
                y: enemy.y * WORLD_SCALE_Y - enemy.radius * 0.25,
                vx: 0,
                vy: 0,
                r: Math.random() * Math.PI * 2,
                t: 0,
                maxTime: 0.2,
                color: "#fee",
                damp: 1,
              });
              --slot.burstClip;
              slot.burstTimer = 1;
            }
          }
        } else if (wpn === CharItem.Cross) {
          if (slot.burstTimer < 0 && slot.burstClip) {
            const radius = 5 * modDamageArea;
            const d = Math.random() ** 0.1 * radius;
            const a = Math.random() * Math.PI * 2;
            projectiles.push({
              type: EntityType.Projectile,
              x: cat.x + (cat.radius + radius) * Math.cos(a),
              y: cat.y + (cat.radius + radius) * Math.sin(a),
              vx: cat.vx + 200 * bulletSpeed * Math.cos(a),
              vy: cat.vy + 200 * bulletSpeed * Math.sin(a),
              radius: radius,
              damageRadius: radius,
              damage: damage,
              time: 0,
              timeMax: 3,
              timer: 0,
              period: 0.3,
              damageCount: 100,
              damageRepeat: 100,
              shadowSize: radius,
              visible: 1,
              gfx: CharItem.Cross,
            });
            playSound_noise();
            --slot.burstClip;
            slot.burstTimer = 1;
          }
        } else if (wpn === CharItem.Garlic) {
          const radius = 20 * modDamageArea;
          if (slot.animation > 0.01) {
            slot.animation = 0;
            const d = Math.random() ** 0.1 * radius;
            const a = Math.random() * Math.PI * 2;
            const dx = d * Math.cos(a);
            const dy = d * Math.sin(a);
            groundParticles.push({
              type: ParticleType.Smoke,
              x: cat.x + dx,
              y: (cat.y + dy) * WORLD_SCALE_Y,
              vx: 0,
              vy: -10 * Math.random(),
              r: Math.random() * Math.PI * 2,
              t: 0,
              maxTime: 0.5 + 0.5 * Math.random(),
              color: "#fef",
              damp: 1,
              scale: 0.2,
            });
          }
          if (slot.burstTimer < 0 && slot.burstClip) {
            projectiles.push({
              type: EntityType.Projectile,
              x: cat.x,
              y: cat.y,
              vx: 0,
              vy: 0,
              radius: radius,
              damageRadius: radius,
              damage: damage,
              time: 0,
              timeMax: 1,
              timer: 0,
              period: 0.3,
              damageCount: 100,
              damageRepeat: 100,
              shadowSize: radius,
              visible: 0,
              gfx: CharItem.Garlic,
              followCat: {
                radius: 0,
                angle: 0,
                rotation: 0,
              },
            });
            playSound_noise();
            slot.burstClip = 0;
            slot.burstTimer = 1;
          }
        } else if (wpn === CharItem.SantaWater) {
          const radius = 5 * modDamageArea;
          if (
            slot.burstTimer < 0 &&
            slot.burstClip &&
            Math.hypot(cat.vx, cat.vy) >= 1
          ) {
            const lifeTime = 1.5;
            const x = cat.x + 10 * modDamageArea * (Math.random() - 0.5);
            const y = cat.y + 10 * modDamageArea * (Math.random() - 0.5);
            groundParticles.push({
              type: ParticleType.Smoke,
              x,
              y: y * WORLD_SCALE_Y,
              vx: 0,
              vy: 0,
              r: 0,
              t: 0,
              maxTime: lifeTime,
              color: "#012",
              damp: 0,
              scale: 2,
              sy: WORLD_SCALE_Y,
            });
            projectiles.push({
              type: EntityType.Projectile,
              x,
              y,
              vx: 0,
              vy: 0,
              radius: radius,
              damageRadius: radius,
              damage: damage,
              time: 0,
              timeMax: lifeTime / 2,
              timer: 0,
              period: 0.3,
              damageCount: 100,
              damageRepeat: 100,
              shadowSize: radius,
              visible: 0,
              gfx: CharItem.SantaWater,
            });
            // playSound_noise();
            // slot.burstClip = 0;
            slot.burstTimer = 1;
          }
        } else if (wpn === CharItem.MilkGun) {
          const radius = 2 * modDamageArea;
          const enemy =
            nearestEnemies[Math.max(0, nearestEnemies.length - slot.burstClip)];
          if (enemy) {
            if (slot.burstTimer < 0 && slot.burstClip) {
              // nearestEnemies.pop();

              projectiles.push({
                type: EntityType.Projectile,
                x: cat.x + (15 * (enemy.x - cat.x)) / enemy.distanceToPlayer,
                y: cat.y + (15 * (enemy.y - cat.y)) / enemy.distanceToPlayer,
                vx:
                  (100 * bulletSpeed * (enemy.x - cat.x)) /
                  enemy.distanceToPlayer,
                vy:
                  (100 * bulletSpeed * (enemy.y - cat.y)) /
                  enemy.distanceToPlayer,
                radius: radius,
                damageRadius: radius,
                damage: damage,
                time: 0,
                timeMax: 3,
                timer: 0,
                period: 10,
                damageCount: 1,
                damageRepeat: 1,
                shadowSize: radius,
                visible: 1,
                gfx: CharItem.MilkGun,
              });
              playSound_noise();
              --slot.burstClip;
              slot.burstTimer = 1;
            }
          }
        } else if (wpn === CharItem.Lightning) {
          if (slot.burstTimer < 0 && slot.burstClip) {
            const radius = 20 * modDamageArea;
            const x = visibleX0 + (visibleX1 - visibleX0) * Math.random();
            const y = visibleY0 + (visibleY1 - visibleY0) * Math.random();
            const vx = (bulletSpeed - 1) * (cat.x - x);
            const vy = (bulletSpeed - 1) * (cat.y - y);
            groundParticles.push({
              type: ParticleType.Smoke,
              x,
              y: y * WORLD_SCALE_Y,
              vx: vx,
              vy: vy,
              r: 0,
              t: 0,
              maxTime: 1,
              color: "rgba(200,255,255,0.1)",
              damp: 0,
              scale: radius / 3,
              sy: WORLD_SCALE_Y,
            });
            projectiles.push({
              type: EntityType.Projectile,
              x,
              y,
              vx: vx,
              vy: vy,
              radius: radius,
              damageRadius: radius,
              damage: damage,
              time: 0,
              timeMax: 0.5,
              timer: 0,
              period: 0.5,
              damageCount: 100,
              damageRepeat: 100,
              shadowSize: radius,
              visible: 1,
              gfx: CharItem.Lightning,
            });
            --slot.burstClip;
            slot.burstTimer = 1;
            playSound_noise();
          }
        } else if (wpn === CharItem.Knife) {
          if (slot.burstTimer < 0 && slot.burstClip) {
            for (let k = 0; k < 3; ++k) {
              const radius = 2 * modDamageArea;
              const speed = 0.9 + 0.1 * Math.random();
              const a =
                Math.atan2(cat.y0 - cat.y1, cat.x0 - cat.x1) + 0.2 * (k - 1);
              projectiles.push({
                type: EntityType.Projectile,
                x: cat.x + 15 * Math.cos(a),
                y: cat.y + 15 * Math.sin(a),
                vx: speed * 100 * bulletSpeed * Math.cos(a),
                vy: speed * 100 * bulletSpeed * Math.sin(a),
                radius: radius,
                damageRadius: radius,
                damage: damage,
                time: 0,
                timeMax: 3,
                timer: 0,
                period: 10,
                damageCount: 1,
                damageRepeat: 1,
                shadowSize: radius,
                visible: 1,
                gfx: CharItem.Knife,
              });
            }

            --slot.burstClip;
            slot.burstTimer = 1;
            playSound_noise();
          }
        } else if (wpn === CharItem.Flames) {
          const radius = 2 * modDamageArea;
          const enemy =
            nearestEnemies[Math.max(0, nearestEnemies.length - slot.burstClip)];
          if (enemy) {
            if (slot.burstTimer < 0 && slot.burstClip) {
              const baseSpeed = 50;
              // nearestEnemies.pop();
              projectiles.push({
                type: EntityType.Projectile,
                x: cat.x + (15 * (enemy.x - cat.x)) / enemy.distanceToPlayer,
                y: cat.y + (15 * (enemy.y - cat.y)) / enemy.distanceToPlayer,
                vx:
                  (baseSpeed * bulletSpeed * (enemy.x - cat.x)) /
                  enemy.distanceToPlayer,
                vy:
                  (baseSpeed * bulletSpeed * (enemy.y - cat.y)) /
                  enemy.distanceToPlayer,
                radius: radius,
                damageRadius: radius,
                damage: damage,
                time: 0,
                timeMax: 3,
                timer: 0,
                period: 0.5,
                damageCount: 1,
                damageRepeat: 1,
                shadowSize: radius,
                visible: 1,
                gfx: CharItem.Flames,
              });
              playSound_noise();
              --slot.burstClip;
              slot.burstTimer = 1;
            }
          }
        } else if (wpn === CharItem.TailKick) {
          if (slot.burstTimer < 0 && slot.burstClip) {
            const baseSpeed = 130 * bulletSpeed;
            const radius = 10 * modDamageArea;
            // nearestEnemies.pop();
            const dir =
              ((projectilesCount - slot.burstClip) % 2 ? 1 : -1) *
              Math.sign(cat.x1 - cat.x0);
            projectiles.push({
              type: EntityType.Projectile,
              x: cat.x + dir * radius,
              y: cat.y,
              vx: cat.vx + dir * baseSpeed,
              vy: cat.vy,
              radius: radius,
              damageRadius: radius,
              damage: damage,
              time: 0,
              timeMax: 0.3,
              timer: 0,
              period: 0.5,
              damageCount: 1000,
              damageRepeat: 1000,
              shadowSize: 0,
              visible: 0,
              gfx: CharItem.TailKick,
            });
            playSound_noise();
            --slot.burstClip;
            slot.burstTimer = 1;
            overlayParticles.push({
              type: ParticleType.Whip,
              x: cat.x + 1.5 * dir * radius,
              y: cat.y * WORLD_SCALE_Y,
              vx: cat.vx + dir * baseSpeed,
              vy: cat.vy + 0,
              r: Math.random() * Math.PI * 2,
              t: 0,
              scale: radius / 3,
              maxTime: 0.5,
              color: "rgba(255,255,255,0.5)",
              damp: 2,
            });
          }
        } else if (wpn === CharItem.Bible) {
          if (slot.burstTimer < 0) {
            const bulletRadius = 4 * modDamageArea;
            const radius = 50 * modDamageArea;
            const n = slot.burstClip;
            let a = 0;
            const time = 1;
            const da = (Math.PI * 2) / n;
            while (slot.burstClip > 0) {
              projectiles.push({
                type: EntityType.Projectile,
                x: cat.x,
                y: cat.y,
                vx: 0,
                vy: 0,
                radius: bulletRadius,
                damageRadius: bulletRadius,
                damage: damage,
                time: 0,
                timeMax: time / bulletSpeed,
                timer: 0,
                period: 0.1,
                damageCount: 10,
                damageRepeat: 999,
                shadowSize: bulletRadius,
                visible: 1,
                gfx: CharItem.Bible,
                followCat: {
                  radius: radius,
                  angle: a,
                  rotation: (bulletSpeed * Math.PI * 2) / time,
                },
              });
              --slot.burstClip;
              a += da;
            }
            // playSound_noise();
            slot.burstTimer = 1;
          }
        }
      }
    }
  }
};

const handleCheats = () => {
  if (keyboardDown["Digit1"]) {
    addCatXp(1);
  } else if (keyboardDown["Digit2"]) {
    addCatXp(getNextLevelXp() - xp);
  } else if (keyboardDown["Digit3"]) {
    for (const enemy of enemies) {
      hitEnemy(enemy, 100);
    }
  } else if (keyboardDown["Digit4"]) {
    for (const drop of drops) {
      drop.captured = 1;
    }
  } else if (keyboardDown["Digit5"]) {
    resetLevel();
  } else if (keyboardDown["Digit6"]) {
    hitCat(100);
  } else if (keyboardDown["Digit0"]) {
    for (let i = 0; i < 50; ++i) {
      const a = Math.random() * Math.PI * 2;
      const d = 100 + Math.random() * 100;
      spawnEnemy(
        cat.x + d * Math.cos(a),
        cat.y + d * Math.sin(a),
        (Math.random() * 3) | 0,
        0
      );
    }
    {
      const a = Math.random() * Math.PI * 2;
      const d = 100 + Math.random() * 100;
      spawnEnemy(
        cat.x + d * Math.cos(a),
        cat.y + d * Math.sin(a),
        (Math.random() * 3) | 0,
        1
      );
    }
  }
};
