/* =====================================================================
   ✨ THINGS YOU'LL PROBABLY WANT TO EDIT ✨

   1) QUIZ QUESTIONS & ANSWERS  → see the `quizData` array right below.
      Each question is an object with:
        question:      the question text
        options:       array of answer strings (2 or 3 of them)
        correctIndex:  which option (0, 1, 2...) is correct
        dodgerIndex:   (optional) which option playfully runs away
                       from the cursor instead of being answerable

   2) THE ENVELOPE TEASER TEXT  → see `teaserMessage` below.

   3) THE LOVE LETTER            → see `loveLetterText` below.

   4) BACKGROUND MUSIC           → just add a file named "music.mp3"
      in this same folder, next to index.html. No code changes needed.
===================================================================== */

const quizData = [
  {
    question: "You're mad at me... what will I do?",
    options: [
      "Stay quiet, silently cuss myself out, then bring up the problem at the end",
      "Overthink all night and write you a letter",
      "Both 😅"
    ],
    correctIndex: 2
  },
  {
    question: "What do I love more?",
    options: [
      "Your boobs",
      "Your ass"
    ],
    correctIndex: 1
  },
  {
    question: "What do I prefer more?",
    options: [
      "EXO",
      "RGX Phantom / Vandal (purple variant)",
      "Rogue"
    ],
    correctIndex: 1
  },
  {
    question: "What do I like to do the most? Answer carefully 👀",
    options: [
      "Ragebait you",
      "Kiss you when you're feeling down, send you love, and be your cute sweet bf"
    ],
    correctIndex: 1,
    dodgerIndex: 0 // this option dodges the cursor — see setupDodger()
  }
];

const teaserMessage = `Hi supreme leader, dragon rider — I hope my queen is well when she finds this...

Wait, you thought this was going to be easyyy? No nO NO, we DonT Do ThaT.

Hehehehe, you gotta play a game for it... less gooooooo! 💕`;

const loveLetterText = `My dear Lara, my best person, my cute babe, my lovely dove, my hottie, my baddie, my cutooo, my supreme leader, my dih commander, my life, my wife —

I know you are going through a lot, my babe, and you are not getting enough rest. But babe, alll of that is worth it, cause the achievements you made are far greater. Everyone is proud of you, and if no one is, then remember: a person miles away from you will still be proud of you, and will always love you deeply from his heart, and be always proud of you.

I love you the way you are, my sweet Lara, and I am so proud of you for getting these achievements. I believe, and will always believe, that you will always slayyyy — whether it's business, work, project, Valorant, or being a gf (which you are, wonderfully).

And most importantly, you can rely on me as well. You can rant, you can ask, you can request — I will try my best for my bae.

I love you so so so so so so so so so so so so so so so so much.

Muaw <3`;

/* =====================================================================
   DOM REFERENCES
===================================================================== */
const startBtn            = document.getElementById('startBtn');
const teaserEnvelope      = document.getElementById('teaserEnvelope');
const teaserNoteText      = document.getElementById('teaserNoteText');
const continueToQuizBtn   = document.getElementById('continueToQuizBtn');

const progressText   = document.getElementById('progressText');
const progressFill    = document.getElementById('progressFill');
const questionText    = document.getElementById('questionText');
const answersContainer = document.getElementById('answersContainer');
const popupMessage    = document.getElementById('popupMessage');

const toLetterBtn    = document.getElementById('toLetterBtn');
const finalEnvelope  = document.getElementById('finalEnvelope');
const letterCard     = document.getElementById('letterCard');
const letterText     = document.getElementById('letterText');

const musicToggle = document.getElementById('musicToggle');
const musicIcon   = document.getElementById('musicIcon');
const bgMusic     = document.getElementById('bgMusic');

const heartsContainer = document.getElementById('floatingHearts');

const confettiCanvas = document.getElementById('confettiCanvas');
const confettiCtx     = confettiCanvas.getContext('2d');

let currentQuestion = 0;
let popupTimeoutId  = null;

/* =====================================================================
   SCREEN NAVIGATION
   Every top-level section has class "screen"; adding "is-active"
   fades it in (see style.css) while removing it from the others.
===================================================================== */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('is-active'));
  document.getElementById(id).classList.add('is-active');
}

/* =====================================================================
   TYPEWRITER EFFECT
   Reveals `text` inside `el` one character at a time.
===================================================================== */
function typeWriter(el, text, speed = 30, onDone) {
  el.textContent = '';
  let i = 0;
  (function step() {
    if (i < text.length) {
      el.textContent += text.charAt(i);
      i++;
      setTimeout(step, speed);
    } else if (onDone) {
      onDone();
    }
  })();
}

/* =====================================================================
   AMBIENT FLOATING HEARTS
===================================================================== */
const heartEmojis = ['❤️', '💕', '💗', '💖', '✨'];

function spawnHeart() {
  const span = document.createElement('span');
  span.className = 'heart-particle';
  span.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
  span.style.left = Math.random() * 100 + 'vw';
  span.style.fontSize = 14 + Math.random() * 18 + 'px';
  const duration = 8 + Math.random() * 7;
  span.style.animationDuration = duration + 's';
  heartsContainer.appendChild(span);
  setTimeout(() => span.remove(), duration * 1000 + 200);
}
setInterval(spawnHeart, 700);
for (let i = 0; i < 5; i++) setTimeout(spawnHeart, i * 300); // a few right away

/* =====================================================================
   BACKGROUND MUSIC TOGGLE
===================================================================== */
musicToggle.addEventListener('click', () => {
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {
      // No music.mp3 added yet, or the browser blocked it — that's fine.
    });
    musicToggle.classList.add('is-playing');
    musicIcon.textContent = '🎶';
    musicToggle.title = 'Pause music';
  } else {
    bgMusic.pause();
    musicToggle.classList.remove('is-playing');
    musicIcon.textContent = '🎵';
    musicToggle.title = 'Play music';
  }
});

/* =====================================================================
   TINY SOUND EFFECTS (Web Audio API — no external files needed)
===================================================================== */
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playTone(freqStart, freqEnd, duration, type, delay) {
  const ctx = getAudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), t0 + duration);
  gain.gain.setValueAtTime(0.16, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function playCorrectSound() {
  playTone(523.25, 523.25, 0.12, 'sine', 0);     // C5
  playTone(659.25, 659.25, 0.12, 'sine', 0.1);   // E5
  playTone(783.99, 987.77, 0.25, 'sine', 0.2);   // G5 -> B5
}

function playWrongSound() {
  playTone(300, 160, 0.35, 'sawtooth', 0);
}

/* =====================================================================
   POPUP TOAST (correct / wrong feedback message)
===================================================================== */
function showPopup(text, type) {
  popupMessage.textContent = text;
  popupMessage.className = `popup show ${type}`;
  clearTimeout(popupTimeoutId);
  popupTimeoutId = setTimeout(() => popupMessage.classList.remove('show'), 1500);
}

/* =====================================================================
   WELCOME SCREEN → TEASER ENVELOPE
===================================================================== */
startBtn.addEventListener('click', () => {
  getAudioCtx(); // unlock audio on this first user gesture
  startBtn.classList.add('is-hidden');
  teaserEnvelope.classList.add('is-open');

  setTimeout(() => {
    typeWriter(teaserNoteText, teaserMessage, 26, () => {
      continueToQuizBtn.classList.remove('is-hidden');
    });
  }, 550); // let the flap finish opening first
});

continueToQuizBtn.addEventListener('click', () => {
  showScreen('quizScreen');
  currentQuestion = 0;
  renderQuestion();
});

/* =====================================================================
   QUIZ LOGIC
===================================================================== */
function renderQuestion() {
  const q = quizData[currentQuestion];

  progressText.textContent = `Question ${currentQuestion + 1} of ${quizData.length}`;
  progressFill.style.width = `${(currentQuestion / quizData.length) * 100}%`;

  questionText.textContent = q.question;
  answersContainer.removeAttribute('style'); // clear any leftover sizing from a previous dodge question
  answersContainer.classList.remove('dodge-mode');
  answersContainer.innerHTML = '';

  if (typeof q.dodgerIndex === 'number') {
    renderDodgeQuestion(q); // special layout — see below
    return;
  }

  q.options.forEach((optionText, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'answer-btn';
    btn.textContent = optionText;
    btn.addEventListener('click', () => handleAnswer(i, btn, q));
    answersContainer.appendChild(btn);
  });
}

// Renders a question where one option (q.dodgerIndex) playfully dodges
// the cursor/tap and can never be selected. Rather than trusting flex
// re-flow (which shifted the real answer into the dodging button's old
// spot and let it steal clicks), we measure both buttons' natural
// positions once, then pin the real answer permanently and only ever
// let the dodging button roam a zone that sits strictly above it —
// so the two boxes can never overlap, at any screen size.
function renderDodgeQuestion(q) {
  answersContainer.classList.add('dodge-mode');

  const btnEls = q.options.map((text) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'answer-btn';
    b.textContent = text;
    answersContainer.appendChild(b);
    return b;
  });

  // measure each button's natural width/height while still in normal flow
  const sizes = btnEls.map((b) => {
    const r = b.getBoundingClientRect();
    return { width: r.width, height: r.height };
  });

  const dodgeIdx = q.dodgerIndex;
  const realIdx = btnEls.findIndex((_, i) => i !== dodgeIdx);

  const realBtn = btnEls[realIdx];
  const dodgeBtn = btnEls[dodgeIdx];
  const realSize = sizes[realIdx];
  const dodgeSize = sizes[dodgeIdx];

  // The layout is two stacked zones: a generous "dodge zone" on top
  // (where the runaway button can roam freely) and a "safe zone"
  // right below it (where the real answer lives, fixed, always
  // clickable). A gap between the zones guarantees they never touch,
  // regardless of where the dodge button randomly lands.
  const gap = 18;
  const dodgeZoneHeight = Math.max(170, dodgeSize.height + 110);
  const totalHeight = dodgeZoneHeight + gap + realSize.height;

  answersContainer.style.position = 'relative';
  answersContainer.style.height = totalHeight + 'px';

  realBtn.style.position = 'absolute';
  realBtn.style.top = (dodgeZoneHeight + gap) + 'px';
  realBtn.style.left = '0px';
  realBtn.style.width = realSize.width + 'px';
  realBtn.addEventListener('click', () => handleAnswer(realIdx, realBtn, q));

  dodgeBtn.classList.add('dodger');
  dodgeBtn.style.position = 'absolute';
  dodgeBtn.style.top = '0px';
  dodgeBtn.style.left = '0px';
  dodgeBtn.style.width = dodgeSize.width + 'px';

  const maxDodgeTop = Math.max(dodgeZoneHeight - dodgeSize.height, 0);
  const maxDodgeLeft = Math.max(answersContainer.clientWidth - dodgeSize.width, 0);

  function dodge() {
    dodgeBtn.style.top = Math.random() * maxDodgeTop + 'px';
    dodgeBtn.style.left = Math.random() * maxDodgeLeft + 'px';
  }

  dodgeBtn.addEventListener('mouseenter', dodge);
  dodgeBtn.addEventListener('touchstart', (e) => { e.preventDefault(); dodge(); }, { passive: false });
  dodgeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    dodge(); // clicking it just teases it away again, never counts as an answer
  });
}

function handleAnswer(selectedIndex, btnEl, q) {
  const allBtns = answersContainer.querySelectorAll('.answer-btn');
  allBtns.forEach((b) => (b.disabled = true));

  if (selectedIndex === q.correctIndex) {
    btnEl.classList.add('correct');
    playCorrectSound();
    showPopup('Ahhh so hot, mamamia 🔥✨', 'correct');
    progressFill.style.width = `${((currentQuestion + 1) / quizData.length) * 100}%`;

    setTimeout(() => {
      currentQuestion++;
      if (currentQuestion >= quizData.length) {
        goToCelebration();
      } else {
        renderQuestion();
      }
    }, 1400);
  } else {
    btnEl.classList.add('wrong');
    playWrongSound();
    showPopup('Wrong mommy, you got this 😭❤️', 'wrong');

    setTimeout(() => {
      btnEl.classList.remove('wrong');
      allBtns.forEach((b) => (b.disabled = false));
    }, 900);
  }
}

/* =====================================================================
   CELEBRATION SCREEN + CONFETTI
===================================================================== */
let confettiParticles = [];
let confettiAnimId = null;
const confettiColors = ['#F3B8CE', '#E7DBF6', '#D6E8F7', '#E8C79A', '#FADDE7'];

function resizeConfettiCanvas() {
  confettiCanvas.width = confettiCanvas.offsetWidth;
  confettiCanvas.height = confettiCanvas.offsetHeight;
}
window.addEventListener('resize', resizeConfettiCanvas);

function drawConfettiHeart(c, x, y, size) {
  c.beginPath();
  const top = size * 0.3;
  c.moveTo(x, y + top);
  c.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + top);
  c.bezierCurveTo(x - size / 2, y + (size + top) / 2, x, y + (size + top) / 2, x, y + size);
  c.bezierCurveTo(x, y + (size + top) / 2, x + size / 2, y + (size + top) / 2, x + size / 2, y + top);
  c.bezierCurveTo(x + size / 2, y, x, y, x, y + top);
  c.closePath();
  c.fill();
}

function startConfetti() {
  resizeConfettiCanvas();
  confettiParticles = Array.from({ length: 120 }, () => ({
    x: Math.random() * confettiCanvas.width,
    y: Math.random() * -confettiCanvas.height,
    size: 6 + Math.random() * 6,
    color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
    speedY: 2 + Math.random() * 3,
    speedX: (Math.random() - 0.5) * 2,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 8,
    shape: Math.random() > 0.5 ? 'rect' : 'heart'
  }));
  cancelAnimationFrame(confettiAnimId);
  animateConfetti();
}

function animateConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles.forEach((p) => {
    p.y += p.speedY;
    p.x += p.speedX;
    p.rotation += p.rotationSpeed;
    if (p.y > confettiCanvas.height + 20) {
      p.y = -20;
      p.x = Math.random() * confettiCanvas.width;
    }
    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rotation * Math.PI) / 180);
    confettiCtx.fillStyle = p.color;
    if (p.shape === 'heart') {
      drawConfettiHeart(confettiCtx, 0, 0, p.size);
    } else {
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    }
    confettiCtx.restore();
  });
  confettiAnimId = requestAnimationFrame(animateConfetti);
}

function stopConfetti() {
  cancelAnimationFrame(confettiAnimId);
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

function goToCelebration() {
  showScreen('celebrationScreen');
  startConfetti();
}

/* =====================================================================
   FINAL LOVE LETTER REVEAL
===================================================================== */
toLetterBtn.addEventListener('click', () => {
  stopConfetti();
  showScreen('letterScreen');
  setTimeout(openFinalEnvelope, 400);
});

function openFinalEnvelope() {
  finalEnvelope.classList.add('is-open');
  setTimeout(() => {
    document.querySelector('.envelope-stage--final').style.display = 'none';
    letterCard.classList.remove('is-hidden');
    typeWriter(letterText, loveLetterText, 16);
  }, 1000);
}