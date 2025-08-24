const foodImg = new Image();
foodImg.src = "assets/apple.png"; // adjust path to your folder

const obstacleImg = new Image();
obstacleImg.src = "assets/skull.png"; // adjust path

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("status");
const timerText = document.getElementById("timer");
const scoreBoard = document.getElementById("scoreBoard");
const modeSelect = document.getElementById("modeSelect");
const gameUI = document.getElementById("gameUI");

let snake, direction, food, badFoods, box, score, bestScore, gameOver, timeLeft;
let gameInterval, timerInterval;

// ✅ Start game
function startGame() {
  modeSelect.style.display = "none";
  gameUI.style.display = "block";
  canvas.focus(); // ensure keyboard works
  initGame();
}

// ✅ Initialize/reset
function initGame() {
  snake = [{ x: 200, y: 200 }];
  direction = "RIGHT";
  box = 20;
  score = 0;
  gameOver = false;
  timeLeft = 60; // 1 minute round
  bestScore = localStorage.getItem("bestScore") || 0;

  food = randomPosition();
  badFoods = [randomPosition()];

  updateScore();
  timerText.textContent = `⏳ Time Left: ${timeLeft}`;

  clearInterval(gameInterval);
  clearInterval(timerInterval);

  gameInterval = setInterval(draw, 1000 / 10); // ✅ slower speed
  timerInterval = setInterval(updateTimer, 1000);
}

// ✅ Random grid position
function randomPosition() {
  return {
    x: Math.floor(Math.random() * (canvas.width / box)) * box,
    y: Math.floor(Math.random() * (canvas.height / box)) * box
  };
}

// ✅ Key controls (no instant reversals)
document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  else if (event.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  else if (event.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  else if (event.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
});

// ✅ Timer countdown
function updateTimer() {
  timeLeft--;
  timerText.textContent = `⏳ Time Left: ${timeLeft}`;
  if (timeLeft <= 0) {
    endGame("⏳ Time's Up!");
  }
}

// ✅ Draw game
function draw() {
  if (gameOver) return;

  // Checkerboard background
  for (let row = 0; row < canvas.height / box; row++) {
    for (let col = 0; col < canvas.width / box; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? "#1b2a38" : "#203a43";
      ctx.fillRect(col * box, row * box, box, box);
    }
  }

  // Draw snake (balls with glow)
  for (let i = 0; i < snake.length; i++) {
    ctx.beginPath();
    ctx.arc(snake[i].x + box / 2, snake[i].y + box / 2, box / 2, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? "#2a87ff" : "#1e3c72";
    ctx.shadowColor = i === 0 ? "#2a87ff" : "#1e3c72";
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Good food 🍏
  ctx.drawImage(foodImg, food.x, food.y, box, box);

  // Bad foods 💀
  badFoods.forEach(bad => {
    ctx.drawImage(obstacleImg, bad.x, bad.y, box, box);
  });

  // Snake movement
  let snakeX = snake[0].x;
  let snakeY = snake[0].y;

  if (direction === "LEFT") snakeX -= box;
  if (direction === "UP") snakeY -= box;
  if (direction === "RIGHT") snakeX += box;
  if (direction === "DOWN") snakeY += box;

  // ✅ Wrap around edges
  if (snakeX < 0) snakeX = canvas.width - box;
  if (snakeY < 0) snakeY = canvas.height - box;
  if (snakeX >= canvas.width) snakeX = 0;
  if (snakeY >= canvas.height) snakeY = 0;

  // Eat good food
  if (snakeX === food.x && snakeY === food.y) {
    score++;
    updateScore();
    food = randomPosition();

    // Add new obstacle occasionally
    if (score % 2 === 0) {
      badFoods.push(randomPosition());
    }
  } else {
    snake.pop(); // remove tail
  }

  // If eats bad food
  for (let bad of badFoods) {
    if (snakeX === bad.x && snakeY === bad.y) {
      endGame("💀 Hit Obstacle!");
      return;
    }
  }

  let newHead = { x: snakeX, y: snakeY };

  // Self-collision check
  if (collision(newHead, snake)) {
    endGame("💀 You Died!");
    return;
  }

  snake.unshift(newHead);
  statusText.textContent = `Score: ${score}`;
}

// ✅ Collision check
function collision(head, array) {
  return array.some(part => head.x === part.x && head.y === part.y);
}

// ✅ End game
function endGame(message) {
  clearInterval(gameInterval);
  clearInterval(timerInterval);
  gameOver = true;
  statusText.textContent = `${message} Final Score: ${score}`;

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("bestScore", bestScore);
  }
  updateScore();
}

// ✅ Scoreboard
function updateScore() {
  scoreBoard.textContent = `Score: ${score} | Best: ${bestScore}`;
}

// ✅ Restart
function restart() {
  initGame();
  statusText.textContent = "Game restarted! Use Arrow Keys to Control";
  canvas.focus();
}

// ✅ Exit
function exitGame() {
  window.location.href = "../index.html";
}
