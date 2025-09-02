import { testVisible } from "./camera";
import { WORLD_SCALE_Y } from "./const";
import { ctx, dt } from "./system";
import { PI, random, sin } from "./math";

interface TextParticle {
  x: number;
  y: number;
  dx: number;
  dy: number;
  r: number;
  t: number;
  text: string;
  color: string;
}

export const textParticles: TextParticle[] = [];

export const addTextParticle = (
  x: number,
  y: number,
  text: string,
  color: string
) => {
  textParticles.push({
    x,
    y,
    text,
    dx: (random() - 0.5) * 10,
    dy: -10 * random(),
    r: random() - 0.5,
    t: 1,
    color,
  });
};

export const drawTextParticles = () => {
  textParticles.sort((a, b) => a.y - b.y);

  ctx.font = "bold 10px monospace";
  ctx.textAlign = "center";
  //   ctx.shadowColor = "black";
  //   ctx.shadowOffsetX = 8;
  //   ctx.shadowOffsetY = 8;
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";

  for (let i = 0; i < textParticles.length; ++i) {
    const p = textParticles[i];
    p.t -= dt * 2;
    if (p.t > 0 && testVisible(p.x, p.y * WORLD_SCALE_Y, 10)) {
      const bb = 1 - p.t;
      const bb2 = sin(bb * PI);
      ctx.save();
      const tt = 1 - p.t ** 3;
      ctx.translate(p.x + p.dx * tt, p.y * WORLD_SCALE_Y - 10 + p.dy * tt);
      ctx.rotate(bb * p.r);
      ctx.scale(bb2, bb2);
      ctx.strokeText(p.text, 0.4, 0.4);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    } else {
      textParticles.splice(i--, 1);
    }
  }
};

export const drawText = (
  x: number,
  y: number,
  text: string,
  color: string,
  size: number
) => {
  ctx.font = `bold ${size}px monospace`;
  ctx.textAlign = "left";
  ctx.lineWidth = 3 * (size / 10);
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#000";
  ctx.fillStyle = color;
  ctx.strokeText(text, x + 0.4, y + 0.4);
  ctx.fillText(text, x, y);
};

export const drawTextCenter = (
  x: number,
  y: number,
  text: string,
  color: string,
  size: number
) => {
  ctx.font = `bold ${size}px monospace`;
  ctx.textAlign = "center";
  ctx.lineWidth = 3 * (size / 10);
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#000";
  ctx.fillStyle = color;
  const off = (0.4 * size) / 10;
  ctx.strokeText(text, x + off, y + off);
  ctx.fillText(text, x, y);
};

const images: Record<string, HTMLCanvasElement> = {};

export const drawIcon = (x: number, y: number, text: string, size: number) => {
  if (!images[text]) {
    const cs = 64;
    const img = document.createElement("canvas");
    const ictx = img.getContext("2d")!;
    img.width = cs;
    img.height = cs;
    ictx.textAlign = "center";
    ictx.font = `bold ${cs - 4}px monospace`;
    ictx.fillStyle = "fff";
    ictx.filter = "contrast(1.4) drop-shadow(0px 0px 1px #000)";
    ictx.fillText(text, cs / 2, cs - 11 * (cs / 64));
    ictx.drawImage(img, 0, 0);

    images[text] = img;
  }
  // ctx.font = `bold ${size}px monospace`;
  // ctx.textAlign = "center";
  // ctx.fillStyle = "fff";
  // ctx.fillText(text, x, y);
  const s = size;
  ctx.drawImage(images[text], x - s / 2, y - s / 2, s, s);
};
