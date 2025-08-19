export const ctx = c.getContext("2d", { alpha: false })!;

export let pointerX = 0;
export let pointerY = 0;
export let pointerIsDown = 0;

b.onpointerdown = (p) => {
  if (p.isPrimary) {
    const w = b.clientWidth;
    const h = b.clientHeight;
    const SIZE = 320;
    const scale = Math.min(w, h) / SIZE;
    pointerX = p.clientX / scale;
    pointerY = p.clientY / scale;
    pointerIsDown = 1;
  }
};

b.onpointermove = (p) => {
  if (p.isPrimary) {
    const w = b.clientWidth;
    const h = b.clientHeight;
    const SIZE = 320;
    const scale = Math.min(w, h) / SIZE;
    pointerX = p.clientX / scale;
    pointerY = p.clientY / scale;
  }
};

b.onpointerup = (p) => {
  if (p.isPrimary) {
    pointerIsDown = 0;
  }
};
