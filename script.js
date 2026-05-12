const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const finalScoreEl = document.getElementById('final-score');
const gameOverOverlay = document.getElementById('game-over-overlay');
const restartBtn = document.getElementById('restart-btn');

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;
const TICK_INTERVAL = 150;

let snake, food, direction, nextDirection, score, gameLoop, isRunning;

function init() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = '0';
  gameOverOverlay.classList.add('hidden');
  isRunning = true;
  spawnFood();
  draw();
}

function spawnFood() {
  const occupied = new Set(snake.map(c => `${c.x},${c.y}`));
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (occupied.has(`${pos.x},${pos.y}`));
  food = pos;
}

function update() {
  if (!isRunning) return;

  direction = { ...nextDirection };
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
    gameOver();
    return;
  }

  for (const seg of snake) {
    if (head.x === seg.x && head.y === seg.y) {
      gameOver();
      return;
    }
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if ((i + j) % 2 === 0) {
        ctx.fillStyle = '#1b1b38';
        ctx.fillRect(i * CELL_SIZE, j * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }
  }

  snake.forEach((seg, idx) => {
    const x = seg.x * CELL_SIZE;
    const y = seg.y * CELL_SIZE;
    const pad = 1;
    const r = idx === 0 ? CELL_SIZE * 0.3 : CELL_SIZE * 0.2;

    ctx.fillStyle = idx === 0 ? '#4ecca3' : '#36b37e';
    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad, CELL_SIZE - pad * 2, CELL_SIZE - pad * 2, r);
    ctx.fill();

    if (idx === 0) {
      ctx.fillStyle = '#fff';
      const eyeSize = 3;
      const off = CELL_SIZE * 0.2;
      const cx = x + CELL_SIZE / 2;
      const cy = y + CELL_SIZE / 2;
      ctx.beginPath();
      ctx.arc(cx - off + direction.x * 2, cy - off + direction.y * 2, eyeSize, 0, Math.PI * 2);
      ctx.arc(cx + off + direction.x * 2, cy + off + direction.y * 2, eyeSize, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  ctx.fillStyle = '#e94560';
  const fx = food.x * CELL_SIZE + CELL_SIZE / 2;
  const fy = food.y * CELL_SIZE + CELL_SIZE / 2;
  ctx.beginPath();
  ctx.arc(fx, fy, CELL_SIZE * 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(fx - 3, fy - 3, 3, 0, Math.PI * 2);
  ctx.fill();
}

function gameOver() {
  isRunning = false;
  clearInterval(gameLoop);
  finalScoreEl.textContent = score;
  gameOverOverlay.classList.remove('hidden');
}

function startGame() {
  clearInterval(gameLoop);
  init();
  gameLoop = setInterval(update, TICK_INTERVAL);
}

function setDirection(dx, dy) {
  if (!isRunning) return;
  if (dx === -direction.x && dy === -direction.y) return;
  nextDirection = { x: dx, y: dy };
}

document.addEventListener('keydown', e => {
  switch (e.key) {
    case 'ArrowUp': setDirection(0, -1); e.preventDefault(); break;
    case 'ArrowDown': setDirection(0, 1); e.preventDefault(); break;
    case 'ArrowLeft': setDirection(-1, 0); e.preventDefault(); break;
    case 'ArrowRight': setDirection(1, 0); e.preventDefault(); break;
  }
});

document.getElementById('up-btn').addEventListener('click', () => setDirection(0, -1));
document.getElementById('down-btn').addEventListener('click', () => setDirection(0, 1));
document.getElementById('left-btn').addEventListener('click', () => setDirection(-1, 0));
document.getElementById('right-btn').addEventListener('click', () => setDirection(1, 0));

restartBtn.addEventListener('click', startGame);

let touchStartX = 0, touchStartY = 0;
canvas.addEventListener('touchstart', e => {
  const t = e.touches[0];
  touchStartX = t.clientX;
  touchStartY = t.clientY;
}, { passive: true });

canvas.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

canvas.addEventListener('touchend', e => {
  if (touchStartX === 0) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  const minSwipe = 20;

  if (absDx < minSwipe && absDy < minSwipe) return;

  if (absDx > absDy) {
    setDirection(dx > 0 ? 1 : -1, 0);
  } else {
    setDirection(0, dy > 0 ? 1 : -1);
  }

  touchStartX = 0;
  touchStartY = 0;
}, { passive: true });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js');
  });
}

startGame();
