import { addTextParticle, drawText, drawTextParticles } from "./bubble";
import {
  color_debug_red,
  color_deco_base,
  color_deco_hl,
  color_gray,
  color_ground,
  color_shadows,
  color_stroke_black,
} from "./colors";
import { DEBUG_RADIUS, WORLD_SCALE_Y } from "./const";
import { captureVideo } from "./dev/capture-video";
import { addXpDrop, drawDrop, DropItem, drops, type Drop } from "./drops";
import { EntityType } from "./entity_type";
import {
  drawOverlayParticles,
  overlayParticles,
  ParticleType,
} from "./particles";
import {
  beginFrame,
  ctx,
  dt,
  endFrame,
  gameHeight,
  gameWidth,
  keyboardDown,
  keyboardIsDown,
  pointerIsDown,
  pointerX,
  pointerY,
  rawDeltaTime,
  time,
} from "./system";
import {
  getHpMax,
  getMagnetRadius,
  getMoveSpeed,
  getPawDamage,
  getPawDistance,
  getPawReloadSpeed,
  levelUpScreen,
  openLevelUp,
} from "./upgrade";
import { reach } from "./utils";
import { M } from "./zzfx";

// const svgText =
//   '<svg xmlns="http://www.w3.org/2000/svg" width="47.4" height="40.65" viewBox="21 18.5 158 135.5"><path d="M25,50 l150,0 0,100 -150,0 z" stroke-width="4" stroke="black" fill="rgb(128,224,255)" fill-opacity="1" ></path><path shape-rendering="crispEdges" d="M25,50 L175,150 M25,150 L175,50" stroke-width="4" stroke="black" fill="black" ></path><g transform="translate(0,0)" stroke-width="4" stroke="black" fill="none" ><circle cx="100" cy="30" r="7.5" fill="black" ></circle><circle cx="70" cy="30" r="7.5" fill="black" ></circle><circle cx="130" cy="30" r="7.5" fill="black" ></circle></g></svg>';
// const svgDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svgText)}`;
// const imgElement = new Image();
// imgElement.src = svgDataUri;

if (__DEBUG_MODE__) {
  captureVideo();
}

interface Entity {
  type: EntityType;
  hp: number;
  hpMax: number;
  x: number;
  y: number;
  shadowSize: number;
  radius: number;
  hit: number;
  vx: number;
  vy: number;
}

interface Cat extends Entity {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x3: number;
  y3: number;
  xp: number;
  level: number;
  hitRadius: number;
  wobble: number;
}

let cat: Cat = {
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
  radius: 15,
  hitRadius: 15,
  xp: 0,
  level: 0,
  wobble: 0,
  vx: 0,
  vy: 0,
};

let catMoveSpeed = 0;
let catMoveDirection = 0;

let cameraX = cat.x;
let cameraY = cat.y * WORLD_SCALE_Y;
let cameraShake = 0;

interface Decor {
  x: number;
  y: number;
}

interface Enemy extends Entity {
  moveTime: number;
  attackTimer: number;
}

const decor: Decor[] = [];
const enemies: Enemy[] = [];

for (let i = 0; i < 1000; ++i) {
  decor.push({
    x: Math.random() * 1000,
    y: Math.random() * 1000,
  });
}

for (let i = 0; i < 1000; ++i) {
  if (Math.random() > 0.8) {
    enemies.push({
      type: EntityType.Enemy,
      x: Math.random() * 1000,
      y: Math.random() * 1000,
      hp: 20,
      hpMax: 20,
      moveTime: 10 * Math.random(),
      shadowSize: 8,
      radius: 10,
      hit: 0,
      attackTimer: 0,
      vx: 0,
      vy: 0,
    });
  } else {
    enemies.push({
      type: EntityType.Enemy,
      x: Math.random() * 1000,
      y: Math.random() * 1000,
      hp: 5,
      hpMax: 5,
      moveTime: 20 * Math.random(),
      shadowSize: 4,
      radius: 5,
      hit: 0,
      attackTimer: 0,
      vx: 0,
      vy: 0,
    });
  }
}

const updateHitCounter = (entity: Entity) => {
  if (entity.hit > 0) {
    entity.hit = Math.max(0, entity.hit - dt * 8);
  }
};

const getNextLevelXp = () => 5 * cat.level ** 3;

const updateCat = () => {
  const dhp = getHpMax() - cat.hpMax;
  if (dhp > 0) {
    cat.hpMax += dhp;
    cat.hp += dhp;
  }
  updateHitCounter(cat);
  cat.wobble = reach(cat.wobble, 0, dt * 4);
  const kdx =
    (keyboardIsDown["ArrowRight"] | keyboardIsDown["KeyD"]) -
    (keyboardIsDown["ArrowLeft"] | keyboardIsDown["KeyA"]);
  const kdy =
    (keyboardIsDown["ArrowDown"] | keyboardIsDown["KeyS"]) -
    (keyboardIsDown["ArrowUp"] | keyboardIsDown["KeyW"]);
  const isKeyboard = kdx || kdy;
  const jdx = isKeyboard ? kdx : pointerX - cameraX - cat.x0;
  const jdy = isKeyboard ? kdy : pointerY - cameraY - cat.y0 * WORLD_SCALE_Y;

  catMoveDirection = Math.atan2(jdy, jdx);
  catMoveSpeed =
    pointerIsDown || isKeyboard ? Math.min(1, Math.hypot(jdy, jdx)) : 0;
  const moveVelocity = getMoveSpeed() * catMoveSpeed;

  const moveX = Math.cos(catMoveDirection) * moveVelocity;
  const moveY = Math.sin(catMoveDirection) * moveVelocity;
  cat.vx = 20 * moveX;
  cat.vy = 20 * moveY;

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

  const magnetRadius = getMagnetRadius();
  for (let i = 0; i < drops.length; ++i) {
    const drop = drops[i];
    const dx = cat.x - drop.x;
    const dy = cat.y - drop.y;
    const l = Math.hypot(dx, dy);
    if (drop.captured) {
      if (l <= drop.radius) {
        drops.splice(i--, 1);
        if (drop.item === DropItem.Xp) {
          addCatXp(drop.count);
        } else if (drop.item === DropItem.Hp) {
          cat.hp = Math.min(cat.hpMax, cat.hp + drop.count);
        }

        for (let i = 0; i < 10; ++i) {
          const a = Math.random() * Math.PI * 2;
          const d = Math.random() ** 0.5 * 100;
          overlayParticles.push({
            x: cat.x,
            y: cat.y * WORLD_SCALE_Y - 4,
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
        drop.vx = drop.vx * 0.9 + (50 * dx) / l;
        drop.vy = drop.vy * 0.9 + (50 * dy) / l;
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
      }
    } else {
      if (l <= drop.radius + magnetRadius) {
        drop.captured = 1;
      } else {
        drop.vx = drop.vx * Math.exp(-dt * 4);
        drop.vy = drop.vy * Math.exp(-dt * 4);
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
      }
    }
  }
};

const bwColor = (t: number) => "#" + ((t * 16) | 0).toString(16).repeat(3);
const easeQuadOut = (t: number) => t * (2 - t);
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

  const move = -Math.cos(catMoveDirection);
  const moveVelocity = getMoveSpeed() * catMoveSpeed;
  const moveX = Math.cos(catMoveDirection) * moveVelocity;
  const moveY = Math.sin(catMoveDirection) * moveVelocity;
  const tailX = cat.x1 - cat.x0;
  const tailY = cat.y1 - cat.y0;
  ctx.save();
  ctx.translate(cat.x0, cat.y0 * WORLD_SCALE_Y);
  ctx.scale(
    1 + 0.2 * Math.cos(time * 32) * cat.wobble,
    1 + 0.2 * Math.sin(time * 32) * cat.wobble
  );

  // draw head
  ctx.lineCap = "butt";
  ctx.beginPath();
  ctx.moveTo(move * 2, -15);
  ctx.quadraticCurveTo(0, -10, 0, -5);
  ctx.quadraticCurveTo(0 + tailX * 0.5, -5 + tailY * 0.5, tailX, -5 + tailY);

  ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 10;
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
    const mx = Math.abs(moveX) * catMoveSpeed;
    const my = 3 * catMoveSpeed * Math.sign(-moveX);
    const mt = time * 12 * Math.min(2, moveVelocity);
    let c1 = mx * Math.cos(mt);
    let c2 = my * Math.sin(mt);
    ctx.moveTo(-3, -5);
    ctx.lineTo(-3 + c1, 1 - Math.max(0, c2));

    c1 = mx * Math.cos(mt + 2 * df);
    c2 = my * Math.sin(mt + 2 * df);
    ctx.moveTo(3, -5);
    ctx.lineTo(3 + c1, 1 - Math.max(0, c2));

    c1 = mx * Math.cos(mt + df);
    c2 = my * Math.sin(mt + df);
    ctx.moveTo(tailX - 3, tailY - 5);
    ctx.lineTo(tailX - 3 + c1, tailY + 1 - Math.max(0, c2));

    c1 = mx * Math.cos(mt + 3 * df);
    c2 = my * Math.sin(mt + 3 * df);
    ctx.moveTo(tailX + 3, tailY - 5);
    ctx.lineTo(tailX + 3 + c1, tailY + 1 - Math.max(0, c2));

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
    ctx.fillStyle = "white";
    ctx.beginPath();

    const off = move * 2;
    ctx.arc(3 - off, 5, 2, 0, Math.PI * 2);
    ctx.arc(-3 - off, 5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(3 - off, 5, 0.5, 0, Math.PI * 2);
    ctx.arc(-3 - off, 5, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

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

  ctx.globalAlpha = 0.1;
  ctx.fillStyle = "black";
  ctx.arc(pointerX, pointerY, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  updateCat();

  let minDist = 10000;
  let minDistEnemy: Enemy | undefined;
  for (let i = 0; i < enemies.length; ++i) {
    const enemy = enemies[i];
    for (let j = i + 1; j < enemies.length; ++j) {
      const b = enemies[j];
      checkBodyCollision(enemy, b);
    }
    checkBodyCollision(enemy, cat);

    updateHitCounter(enemy);
    let lx = cat.x - enemy.x;
    let ly = cat.y - enemy.y;
    const l = Math.hypot(lx, ly);
    if (l < minDist) {
      minDist = l;
      minDistEnemy = enemy;
    }
    enemy.attackTimer = Math.max(0, enemy.attackTimer - dt);
    if (l < 5 + cat.hitRadius + enemy.radius && enemy.attackTimer <= 0) {
      enemy.attackTimer = 1;
      hitCat(1);
    }
    enemy.moveTime += dt * 8;
    if (l > 0) {
      const moveF = Math.max(0, Math.sin(enemy.moveTime));
      const speed = dt * moveF * 8;
      enemy.x += (speed * lx) / l;
      enemy.y += (speed * ly) / l;
    }
  }

  if (minDistEnemy) {
    updateCatToNearestEnemy(minDistEnemy);
  }
  for (let i = 0; i < enemies.length; ) {
    const enemy = enemies[i];
    if (enemy.hp <= 0) {
      enemies.splice(i, 1);
    } else {
      ++i;
    }
  }

  cameraX = gameWidth / 2 - cat.x;
  cameraY = gameHeight / 2 - cat.y * WORLD_SCALE_Y;
  // cameraX = gw / 2;
  // cameraY = gh / 2;

  ctx.save();
  cameraShake = Math.max(0, cameraShake - rawDeltaTime * 8);
  const cameraShakeValueX = (4 * cameraShake * (Math.random() - 0.5)) | 0;
  const cameraShakeValueY = (4 * cameraShake * (Math.random() - 0.5)) | 0;
  ctx.translate(cameraX + cameraShakeValueX, cameraY + cameraShakeValueY);
  ctx.scale(1, 1);

  ctx.globalAlpha = 0.1;
  ctx.beginPath();
  ctx.arc(pointerX - cameraX, pointerY - cameraY, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  for (const deco of decor) {
    ctx.beginPath();
    ctx.fillStyle = color_deco_base;
    ctx.ellipse(deco.x, deco.y, 2, 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.fillStyle = color_deco_hl;
    ctx.ellipse(deco.x - 1, deco.y, 1, 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const objects = [cat, ...enemies, ...drops];
  objects.sort((a, b) => a.y - b.y);

  // ctx.globalAlpha = 0.2;
  ctx.fillStyle = color_shadows;
  for (const obj of objects) {
    ctx.beginPath();
    ctx.ellipse(
      obj.x,
      obj.y * WORLD_SCALE_Y,
      obj.shadowSize,
      obj.shadowSize * WORLD_SCALE_Y,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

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

  for (const obj of objects) {
    if (obj.type === EntityType.Player) {
      drawCat();
    } else if (obj.type === EntityType.Enemy) {
      drawEnemy(obj as Enemy);
    } else if (obj.type === EntityType.Drop) {
      drawDrop(obj as Drop);
    }
  }

  drawOverlayParticles();

  drawHealthBar();
  drawTextParticles();

  ctx.restore();

  drawXpBar();
  levelUpScreen();

  if (__DEBUG_MODE__) {
    // if (frameIndex % 200 === 0) {
    //   playSound_test();
    // }
  }

  handleCheats();

  endFrame();
};
// requestAnimationFrame(update);
setTimeout(update, 1 / 60);

const drawEnemy = (enemy: Enemy) => {
  ctx.save();
  const iat = enemy.attackTimer ** 3;
  const attackPunch = Math.sin(iat * Math.PI) / 4;
  const attackDx = attackPunch * (cat.x - enemy.x);
  const attackDy = attackPunch * (cat.y - enemy.y);
  ctx.translate(enemy.x + attackDx, (enemy.y + attackDy) * WORLD_SCALE_Y);
  const moveF = Math.max(0, Math.sin(enemy.moveTime));
  ctx.scale(1, 0.9 + 0.2 * moveF);
  ctx.beginPath();
  ctx.fillStyle = color_gray;
  ctx.strokeStyle = color_stroke_black;
  ctx.arc(0, -enemy.radius, enemy.radius, 0, Math.PI * 2);
  ctx.strokeStyle = color_stroke_black;
  ctx.fillStyle = bwColor(0.5 + 0.5 * easeQuadOut(enemy.hit));
  ctx.fill();
  ctx.stroke();
  ctx.restore();
};

const drawHealthBar = () => {
  const w = 30;
  const w2 = (w * cat.hp) / cat.hpMax;
  const h = 2;
  ctx.save();
  ctx.translate(cat.x - w / 2, cat.y * WORLD_SCALE_Y + 14);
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
  const w = gameWidth - 16 - 20;
  const w2 = (w * cat.xp) / getNextLevelXp();
  const h = 3;

  drawText(4, 8 + 1.2, "Lvl. " + (cat.level + 1), "#fff", 5);
  ctx.save();
  ctx.translate(8 + 20, 8);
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

  ctx.restore();
};

const hitCat = (damage: number) => {
  cat.hp = Math.max(0, cat.hp - damage);
  cat.hit = 1;
  cameraShake = 1;
  addTextParticle(cat.x, cat.y, "" + damage, "#900");
};

const hitEnemy = (enemy: Enemy, damage: number) => {
  enemy.hp = Math.max(0, enemy.hp - damage);
  enemy.hit = 1;
  addTextParticle(enemy.x, enemy.y, "" + damage, "#fff");
  if (!enemy.hp) {
    addXpDrop(enemy.x, enemy.y);
  }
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
      color: "#930",
      damp: 1,
    });
  }
};

let weaponPawTimer = 0;
const updateWeapons = () => {
  weaponPawTimer -= dt * getPawReloadSpeed();
};

const updateCatToNearestEnemy = (enemy: Enemy) => {
  updateWeapons();
  const dx = enemy.x - cat.x;
  const dy = enemy.y - cat.y;
  const l = Math.hypot(dx, dy);
  if (l <= getPawDistance() && weaponPawTimer <= 0) {
    hitEnemy(enemy, getPawDamage());
    weaponPawTimer = 1;
    overlayParticles.push({
      type: ParticleType.Paw,
      x: enemy.x,
      y: enemy.y * WORLD_SCALE_Y - enemy.radius * 0.25,
      vx: 0,
      vy: 0,
      r: Math.random() * Math.PI * 2,
      t: 0,
      maxTime: 0.2,
      color: "#111",
      damp: 1,
    });
  }
};

function addCatXp(count: number) {
  cat.xp += count;
  const nextLevelXp = getNextLevelXp();
  if (cat.xp >= nextLevelXp) {
    cat.xp -= nextLevelXp;
    ++cat.level;
    openLevelUp();
  }
}

const handleCheats = () => {
  if (keyboardDown["Digit1"]) {
    addCatXp(1);
  } else if (keyboardDown["Digit2"]) {
    addCatXp(getNextLevelXp() - cat.xp);
  } else if (keyboardDown["Digit3"]) {
    for (const enemy of enemies) {
      hitEnemy(enemy, 100);
    }
  } else if (keyboardDown["Digit4"]) {
    for (const drop of drops) {
      drop.captured = 1;
    }
  }
};
