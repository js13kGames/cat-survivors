// Global variables
let audioContext: AudioContext;

// Start the music when the page loads
window.addEventListener("click", () => {
  if (!audioContext) {
    initAudio();
    startMusic();
  }
});

// Add some basic UI for demonstration
document.body.innerHTML = `
    <div style="font-family: Arial, sans-serif; text-align: center; padding: 20px; color: #e11; background: #111; min-height: 100vh;">
        <h1>Vampire-Themed Procedural Music</h1>
        <p>Click anywhere to start the music</p>
        <div style="margin: 20px;">
            <button onclick="setIntensity(0.3)" style="background: #333; color: white; border: none; padding: 10px; margin: 5px; border-radius: 5px;">Low Intensity</button>
            <button onclick="setIntensity(0.6)" style="background: #633; color: white; border: none; padding: 10px; margin: 5px; border-radius: 5px;">Medium Intensity</button>
            <button onclick="setIntensity(0.9)" style="background: #c33; color: white; border: none; padding: 10px; margin: 5px; border-radius: 5px;">High Intensity</button>
        </div>
        <p>Intensity: <span id="intensity-display">0.3</span></p>
        <div style="margin-top: 30px;">
            <p>Current Chord: <span id="chord-display">Am</span></p>
        </div>
    </div>
`;

// Update intensity display
const updateIntensityDisplay = () => {
  const display = document.getElementById("intensity-display");
  if (display) display.textContent = intensity.toFixed(1);
};

// Update chord display
const updateChordDisplay = () => {
  const chordNames = ["Am", "Dm", "Em", "C"];
  const display = document.getElementById("chord-display");
  if (display) display.textContent = chordNames[currentChord];
};

// Override setIntensity to update display
const originalSetIntensity = setIntensity;
(window as any).setIntensity = (value: number) => {
  originalSetIntensity(value);
  updateIntensityDisplay();
};

// Update chord display periodically
setInterval(updateChordDisplay, 500);
