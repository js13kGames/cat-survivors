const M = 2 ** 31 - 1;

const A = 1103515245;
const C = 12345;
let seed0 = 0;

const temper = (x: number): number => {
  x ^= x >> 11;
  x ^= (x << 7) & 0x9d2c5680;
  x ^= (x << 15) & 0xefc60000;
  x ^= x >> 18;
  return x;
};

export const setSeed = (seed: number) => (seed0 = seed);

export const nextInt = (): number =>
  temper((seed0 = Math.imul(A, seed0) + C)) & M;
export const nextFloat = (): number => nextInt() / M;

// RNG.prototype.nextFloat = function() {
//   // returns in range [0,1]
//   return this.nextInt() / (this.m - 1);
// }
// RNG.prototype.nextRange = function(start, end) {
//   // returns in range [start, end): including start, excluding end
//   // can't modulu nextInt because of weak randomness in lower bits
//   var rangeSize = end - start;
//   var randomUnder1 = this.nextInt() / this.m;
//   return start + Math.floor(randomUnder1 * rangeSize);
// }
// RNG.prototype.choice = function(array) {
//   return array[this.nextRange(0, array.length)];
// }
