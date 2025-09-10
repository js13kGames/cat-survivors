# cat survivors

max zip size: 13312

- [x] endless map render
- [x] virtual-joystick
- [x] start screen

TODO:

- collision grid
- кровь
- эффект взрыва
- ходьба - частицы + следы
- монстры

- боты
- корона
- кепка
- цилиндр
- очки
- привязки на хвост
- рот

- сундук
- [x] лечилка
- [x] магнит

- вампиризм
- плохая удача (след)

### Controls

- Keyboard: **WASD** or **Arrows** to move.
- Or use **virtual stick** on your device touchscreen.

### Content

Weapons: ...
Passive: ...
Weather conditions: snowing, raining, night.

### Technology

- [zzfx](https://github.com/KilledByAPixel/ZzFX)

#### Build

- [typescript](https://www.typescriptlang.org/)
- [vitejs](https://vite.dev/)
- [esbuild](https://esbuild.github.io/)
- [terser](https://terser.org/)
- [rollup](https://rollupjs.org/)
- [html-minifier-terser](https://github.com/terser/html-minifier-terser)
- [clean-css](https://github.com/clean-css/clean-css)

#### Compression

- [roadroller](https://github.com/lifthrasiir/roadroller)
- [Efficient Compression Tool](https://github.com/fhanau/Efficient-Compression-Tool)
- [advzip](https://github.com/amadvance/advancecomp)

#### Code tips

1. 9410 -> 9336
   - unmap all used `Math.*` functions to global scope
   - use `hypot` instead of `sqrt`, `pow(x, y)` to `x ** y`
   - for zzfx sprites use global pool with arrays, goal to keep array element optimization `[1,,,,3]`

(()=>{let e=""+(He%60|0);return(""+(He/60|0)).padStart(2,"0")+":"+e.padStart(2,"0")})()
[He/60,He%60].map(e=>(""+(0|e)).padStart(2,"0")).join(":")
