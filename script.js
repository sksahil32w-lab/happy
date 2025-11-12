// -------------------- ELEMENTS --------------------
const clickButton = document.getElementById("click-button");
const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2-container");
const step3 = document.getElementById("step3-container");

const bgVideo = document.getElementById("bg-video");
const music = document.getElementById("bg-music");
const finalBg = document.getElementById("final-bg");
const finalMusic = document.getElementById("final-music");

const step2Gif = document.getElementById("step2-gif");
const gift = document.getElementById("gift");
const giftText = document.getElementById("gift-text");
const emojis = document.querySelectorAll(".emoji");
const step2Message = document.getElementById("step2-message");
const continueButton = document.getElementById("continue-button");

const fireworksCanvas = document.getElementById("fireworks");
const ctx = fireworksCanvas.getContext("2d");

// -------------------- FIREWORK SOUND --------------------
const fireworkSound = document.getElementById("fireworks-sound");

// -------------------- SET CANVAS --------------------
function resizeCanvas() {
  fireworksCanvas.width = window.innerWidth;
  fireworksCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// -------------------- AUDIO FADE --------------------
function fadeIn(audio, max = 0.5, speed = 0.01) {
  audio.volume = 0;
  audio.play().then(() => {
    const fade = setInterval(() => {
      if (audio.volume < max) audio.volume += speed;
      else clearInterval(fade);
    }, 100);
  }).catch(() => console.log("Autoplay blocked"));
}

function fadeOut(audio, callback) {
  const fade = setInterval(() => {
    if (audio.volume > 0.01) audio.volume -= 0.02;
    else {
      clearInterval(fade);
      audio.pause();
      audio.currentTime = 0;
      if (callback) callback();
    }
  }, 80);
}

// -------------------- STEP 1 → STEP 2 --------------------
clickButton.addEventListener("click", () => {
  step1.style.opacity = "0";
  setTimeout(() => {
    step1.style.display = "none";
    step2.style.display = "flex";
    step2.style.opacity = "0";
    bgVideo.style.display = "block";
    requestAnimationFrame(() => {
      bgVideo.style.opacity = "1";
      step2.style.opacity = "1";
    });
    fadeIn(music, 0.6, 0.015);
  }, 500);
});

// -------------------- EMOJI POP --------------------
let clickedCount = 0;

emojis.forEach(e => {
  e.addEventListener("click", () => {
    // Play pop sound
    const popSound = document.getElementById("pop-sound");
    popSound.currentTime = 0;
    popSound.play().catch(() => console.log("Pop sound blocked"));

    // Add pop animation
    e.classList.add("pop");

    // Remove element after animation
    setTimeout(() => {
      e.style.display = "none";
    }, 600);

    // Increment counter and check if all clicked
    clickedCount++;
    if (clickedCount === emojis.length) {
      step2Gif.style.opacity = "0";
      gift.style.opacity = "0";
      giftText.style.opacity = "0";
      setTimeout(() => {
        step2Gif.style.display = "none";
        gift.style.display = "none";
        giftText.style.display = "none";
        step2Message.style.opacity = "1";
        continueButton.style.opacity = "1";
      }, 1000);
    }
  });
});

// -------------------- STEP 2 → STEP 3 --------------------
continueButton.addEventListener("click", () => {
  fadeOut(music);
  step2.style.opacity = "0";
  setTimeout(() => {
    step2.style.display = "none";
    step3.style.display = "flex";
    finalBg.style.display = "block";
    requestAnimationFrame(() => {
      finalBg.style.opacity = "1";
      step3.style.opacity = "1";
      fadeIn(finalMusic, 0.6, 0.015);
      startFireworks();
    });
  }, 500);
});

// -------------------- FIREWORKS --------------------
let particles = [];

function random(min, max) {
  return Math.random() * (max - min) + min;
}

class Particle {
  constructor(x, y, color, vx, vy, life) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.alpha = 1;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.05; // gravity
    this.life--;
    this.alpha -= 0.015;
  }
  draw() {
    ctx.globalAlpha = this.alpha;
    ctx.shadowBlur = 15;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function createExplosion(x, y, color) {
  for (let i = 0; i < 80; i++) {
    const angle = (Math.PI * 2 * i) / 80;
    const speed = random(2, 6);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    particles.push(new Particle(x, y, color, vx, vy, 80));
  }

  // Play firework sound
  const soundClone = fireworkSound.cloneNode();
  soundClone.volume = 0.3 + Math.random() * 0.3; // volume 0.3–0.6
  soundClone.play().catch(() => console.log("Firework sound blocked"));
}

function startFireworks() {
  setInterval(() => {
    const x = random(100, window.innerWidth - 100);
    const y = random(100, window.innerHeight / 2);
    const color = `hsl(${random(0, 360)},100%,60%)`;
    createExplosion(x, y, color);
  }, 700);

  function animate() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    particles.forEach((p, i) => {
      p.update();
      p.draw();
      if (p.life <= 0 || p.alpha <= 0) particles.splice(i, 1);
    });
    requestAnimationFrame(animate);
  }
  animate();
}
