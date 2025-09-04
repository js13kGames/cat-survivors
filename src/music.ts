import { max, min, random } from "./math";
import { audioContext } from "./zzfx";

let mainGain: GainNode;
let isPlaying = false;
let beat = 0;
let intensity = 0.3;
let sequencePos = 0;
let currentChord = 0;

mainGain = audioContext.createGain();
mainGain.gain.value = 0.1;
mainGain.connect(audioContext.destination);
// Note frequency calculation
const noteFreq = (n: number) => 440 * 2 ** (n / 12);

// Note indices for different parts (relative to A4)
const chordProgressions = [
  [0, 3, 7], // Am
  [5, 8, 12], // Dm
  [7, 10, 14], // Em
  [3, 7, 10], // C
];
const melodySequence = [
  0, 2, 3, 5, 7, 5, 3, 2, 0, -2, 0, 2, 3, 5, 7, 8, 7, 5, 3, 2,
];

// Start the music
export const startMusic = () => {
  if (isPlaying) return;
  isPlaying = true;
  beat = 0;
  schedule();
};

// Stop the music
const stopMusic = () => {
  isPlaying = false;
};

// Set intensity (0.1 to 1.0)
const setIntensity = (value: number) => {
  intensity = min(1, max(0.1, value));
};

// Schedule next events
const schedule = () => {
  if (!isPlaying) return;

  const now = audioContext.currentTime;
  const tempo = 100 + intensity * 40;
  const beatDuration = 60 / tempo;

  // Change chord every 8 beats
  if (beat % 8 === 0) {
    currentChord = (currentChord + 1) % chordProgressions.length;
  }

  // Bass line (plays root of chord)
  if (beat % 4 === 0) {
    const rootNote = chordProgressions[currentChord][0];
    playBass(now, beatDuration * 3.9, rootNote);
  }

  // Chord progression
  if (beat % 8 === 0) {
    playChord(now, beatDuration * 7.9);
  }

  // Melody
  if (beat % 2 === 0) {
    playMelody(now, beatDuration * 1.5);
  }

  // Counter-melody
  if (beat % 4 === 2 && intensity > 0.6) {
    playCounterMelody(now, beatDuration * 1.5);
  }

  // Arpeggios
  if (beat % 4 === 0 && intensity > 0.4) {
    playArpeggio(now, beatDuration * 0.9, 0);
    playArpeggio(now + beatDuration * 1, beatDuration * 0.9, 0);
    playArpeggio(now + beatDuration * 2, beatDuration * 0.9, 0);
    //   playArpeggio(now + beatDuration * 3, beatDuration * 0.9, 3);
  }

  beat++;
  setTimeout(() => schedule(), beatDuration * 500);
};

// Play bass note
const playBass = (start: number, duration: number, rootNote: number) => {
  const freq = noteFreq(rootNote - 24); // Two octaves down

  const osc = audioContext.createOscillator();
  osc.type = "sine";
  osc.frequency.value = freq;

  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(0.4, start);
  gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

  osc.connect(gain);
  gain.connect(mainGain);
  osc.start(start);
  osc.stop(start + duration);
};

// Play melody
const playMelody = (start: number, duration: number) => {
  // Add variation based on intensity
  const variation = 0; // Math.random() < intensity * 0.3 ? (Math.random() < 0.5 ? 1 : 2) : 0;

  const noteIndex = (sequencePos + variation) % melodySequence.length;
  const noteValue = melodySequence[noteIndex];

  const chordTone = chordProgressions[currentChord][beat % 3];

  // Blend between melody sequence and chord tones
  //   const finalNote = intensity > 0.7 ? (noteValue + chordTone) / 2 : noteValue;

  const freq = noteFreq(noteValue);

  const osc = audioContext.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = freq;

  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.15, start + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1200 + intensity * 800;

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(mainGain);
  osc.start(start);
  osc.stop(start + duration);

  // Move to next note in sequence
  sequencePos = (sequencePos + 1) % melodySequence.length;
};

// Play chord
const playChord = (start: number, duration: number) => {
  const chord = chordProgressions[currentChord];

  // Play each note of the chord
  chord.forEach((note, index) => {
    const freq = noteFreq(note);

    const osc = audioContext.createOscillator();
    osc.type = index === 0 ? "sine" : "triangle";
    osc.frequency.value = freq;

    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.1, start + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

    osc.connect(gain);
    gain.connect(mainGain);
    osc.start(start);
    osc.stop(start + duration);
  });
};

// Play counter melody
const playCounterMelody = (start: number, duration: number) => {
  const chord = chordProgressions[currentChord];
  const noteIndex = (beat + sequencePos) % chord.length;
  const noteValue = chord[noteIndex] + 12; // One octave up

  const freq = noteFreq(noteValue);

  const osc = audioContext.createOscillator();
  osc.type = "triangle";
  osc.frequency.value = freq;

  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.1, start + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

  osc.connect(gain);
  gain.connect(mainGain);
  osc.start(start);
  osc.stop(start + duration);
};

// Play arpeggio
const playArpeggio = (start: number, duration: number, offset: number) => {
  const chord = chordProgressions[currentChord];
  const noteIndex = (beat + offset) % chord.length;
  const noteValue = chord[noteIndex] + 12;

  const freq = noteFreq(noteValue);

  const osc = audioContext.createOscillator();
  osc.type = "square";
  osc.frequency.value = freq;

  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.08, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.01, start + duration);

  osc.connect(gain);
  gain.connect(mainGain);
  osc.start(start);
  osc.stop(start + duration);
};
