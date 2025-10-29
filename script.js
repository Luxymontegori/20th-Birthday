const flame = document.getElementById('flame');
const cake = document.getElementById('cake');
const confettiSound = document.getElementById('confetti-sound');
const bgMusic = document.getElementById('bg-music');
const overlay = document.getElementById('overlay');

// Optional: new sfx for confetti burst
const burstSfx = new Audio('burst_sfx.mp3'); // add your "whoosh" or "pop" file here

let blown = false;

// 💫 Reset everything if user restarts the page
window.onload = () => {
  blown = false;
  flame.style.opacity = 1;
  cake.classList.remove('fade-out');
  overlay.classList.remove('show');
  bgMusic.pause();
  bgMusic.currentTime = 0;
};

// 🎤 Set up mic to detect blow
navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => {
    const audioContext = new AudioContext();
    const mic = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    const dataArray = new Uint8Array(analyser.fftSize);
    mic.connect(analyser);

    function detectBlow() {
      analyser.getByteTimeDomainData(dataArray);
      const volume = dataArray.reduce((a, b) => a + Math.abs(b - 128), 0) / dataArray.length;
      
      if (volume > 10 && !blown) {
        blowOut();
      } else {
        requestAnimationFrame(detectBlow);
      }
    }
    detectBlow();
  })
  .catch(err => console.log(err));

// 🎂 When user blows the candle
function blowOut() {
  blown = true;
  flame.style.opacity = 0;
  cake.classList.add('fade-out');

  // ✨ Play sounds in sync
  confettiSound.currentTime = 0;
  burstSfx.currentTime = 0;
  confettiSound.play();
  burstSfx.play();
  bgMusic.play();

  // 💥 Launch confetti burst
  burstConfetti();

  // ⏱ Shorter and smoother transition
  setTimeout(() => overlay.classList.add('show'), 1200);
  setTimeout(() => window.location.href = 'choose.html', 2200);
}

// 🎇 Flashburst-style confetti (spreads like flashlight light)
function burstConfetti() {
  const count = 150;
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2 - 50; // near candle

  for (let i = 0; i < count; i++) {
    const conf = document.createElement('div');
    conf.className = 'confetti';
    conf.style.left = centerX + 'px';
    conf.style.top = centerY + 'px';
    conf.style.setProperty('--hue', Math.random());
    document.body.appendChild(conf);

    const angle = Math.random() * 2 * Math.PI;
    const distance = Math.random() * 500 + 100;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;

    conf.animate([
      { transform: `translate(0, 0) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${x}px, ${y}px) rotate(720deg)`, opacity: 0 }
    ], {
      duration: Math.random() * 1200 + 1200,
      easing: 'ease-out',
      fill: 'forwards'
    });

    setTimeout(() => conf.remove(), 2000);
  }
}
