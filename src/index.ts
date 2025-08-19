import { captureVideo } from "./dev/capture-video";
import { ctx, pointerIsDown, pointerX, pointerY } from "./system";
import { zzfx } from "./zzfx";

// const svgText =
//   '<svg xmlns="http://www.w3.org/2000/svg" width="47.4" height="40.65" viewBox="21 18.5 158 135.5"><path d="M25,50 l150,0 0,100 -150,0 z" stroke-width="4" stroke="black" fill="rgb(128,224,255)" fill-opacity="1" ></path><path shape-rendering="crispEdges" d="M25,50 L175,150 M25,150 L175,50" stroke-width="4" stroke="black" fill="black" ></path><g transform="translate(0,0)" stroke-width="4" stroke="black" fill="none" ><circle cx="100" cy="30" r="7.5" fill="black" ></circle><circle cx="70" cy="30" r="7.5" fill="black" ></circle><circle cx="130" cy="30" r="7.5" fill="black" ></circle></g></svg>';
// const svgDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svgText)}`;
// const imgElement = new Image();
// imgElement.src = svgDataUri;

captureVideo();

let frameIndex = 0;
let time = 0;

interface Entity {
  type: number;
  hp: number;
  x: number;
  y: number;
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
}

let cat: Cat = {
  type: 0,
  hp: 100,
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
};

let catMoveSpeed = 0;
let catMoveDirection = 0;

let cameraX = cat.x;
let cameraY = cat.y;

interface Decor {
  x: number;
  y: number;
}

interface Enemy extends Entity {
  x: number;
  y: number;
  hp: number;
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
  enemies.push({
    type: 1,
    x: Math.random() * 1000,
    y: Math.random() * 1000,
    hp: 50,
  });
}

const updateCat = () => {
  const jdx = pointerX - cameraX - cat.x0;
  const jdy = pointerY - cameraY - cat.y0;
  catMoveDirection = Math.atan2(jdy, jdx);
  catMoveSpeed = pointerIsDown ? Math.min(1, Math.hypot(jdy, jdx)) : 0;
  const moveVelocity = 2 * catMoveSpeed;

  const moveX = Math.cos(catMoveDirection) * moveVelocity;
  const moveY = Math.sin(catMoveDirection) * moveVelocity;

  cat.x0 += 0.2 * moveX;
  cat.y0 += 0.2 * moveY;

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
};

const drawCat = () => {
  const move = -Math.cos(catMoveDirection);
  const moveVelocity = 2 * catMoveSpeed;
  const moveX = Math.cos(catMoveDirection) * moveVelocity;
  const moveY = Math.sin(catMoveDirection) * moveVelocity;
  const tailX = cat.x1 - cat.x0;
  const tailY = cat.y1 - cat.y0;
  ctx.save();
  ctx.translate(cat.x0, cat.y0);

  // draw head
  ctx.lineCap = "butt";
  ctx.beginPath();
  ctx.moveTo(move * 2, -15);
  ctx.quadraticCurveTo(0, -10, 0, -5);
  ctx.quadraticCurveTo(0 + tailX * 0.5, -5 + tailY * 0.5, tailX, -5 + tailY);

  ctx.lineJoin = "round";
  ctx.strokeStyle = "black";
  ctx.fillStyle = "black";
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
    const mt = time * 12 * moveVelocity;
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
  ctx.fillStyle = "black";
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
    ctx.fillStyle = "black";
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
    ctx.fillStyle = "black";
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
  time = _T / 1000;
  requestAnimationFrame(update);
  //...
  const w = b.clientWidth;
  const h = b.clientHeight;
  const SIZE = 320;
  const scale = (Math.min(w, h) * devicePixelRatio) / SIZE;
  const gw = ((w * devicePixelRatio) / scale) | 0;
  const gh = ((h * devicePixelRatio) / scale) | 0;
  c.width = w * devicePixelRatio;
  c.height = h * devicePixelRatio;
  c.style.width = w + "px";
  c.style.height = h + "px";
  ctx.transform(scale, 0, 0, scale, 0, 0);

  ctx.fillStyle = "#234";
  ctx.fillRect(0, 0, gw, gh);
  ctx.fillStyle = "black";

  ctx.globalAlpha = 0.1;
  ctx.arc(pointerX, pointerY, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // ctx.imageSmoothingEnabled = false;
  // ctx.arc(gw / 2, gh / 2, 30, 0, Math.PI * 2);
  // ctx.fill();
  // ctx.fillStyle = "yellow";
  // ctx.beginPath();
  // ctx.arc(gw / 2 - 10, gh / 2, 10, 0, Math.PI * 2);
  // ctx.fill();

  updateCat();
  cameraX = gw / 2 - cat.x;
  cameraY = gh / 2 - cat.y;
  // cameraX = gw / 2;
  // cameraY = gh / 2;

  ctx.save();
  ctx.translate(cameraX, cameraY);
  ctx.scale(1, 1);

  ctx.globalAlpha = 0.1;
  ctx.beginPath();
  ctx.arc(pointerX - cameraX, pointerY - cameraY, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = "gray";
  for (const deco of decor) {
    ctx.beginPath();
    ctx.fillStyle = "gray";
    ctx.ellipse(deco.x, deco.y, 2, 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.fillStyle = "white";
    ctx.ellipse(deco.x - 1, deco.y, 1, 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const objects = [cat, ...enemies];
  objects.sort((a, b) => a.y - b.y);

  // ctx.globalAlpha = 0.2;
  ctx.fillStyle = "#223";
  for (const obj of objects) {
    ctx.beginPath();
    ctx.ellipse(obj.x, obj.y, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // ctx.globalAlpha = 1;

  for (const obj of objects) {
    if (obj.type === 0) {
      drawCat();
    } else {
      drawEnemy(obj);
    }
  }

  ctx.restore();

  if (frameIndex % 200 === 0) {
    zzfx(
      ...[
        1.5,
        ,
        671,
        0.16,
        0.15,
        0.23,
        ,
        4.8,
        ,
        ,
        ,
        ,
        ,
        0.7,
        ,
        ,
        0.19,
        0.54,
        0.17,
        ,
        -806,
      ]
    );
  }
  ++frameIndex;
};
requestAnimationFrame(update);

const drawEnemy = (obj: Enemy) => {
  ctx.beginPath();
  ctx.fillStyle = "gray";
  ctx.strokeStyle = "black";
  ctx.arc(obj.x, obj.y - 10, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
};
