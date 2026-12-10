const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 800;

// Object Literal for game configuration
const config = {
  defaultColor: "#ffff00",
  collectColor: "#19e619",
  deathColor: "#dc143c",
  playerAccel: 1.2,
  playerFriction: 0.85,
  gravity: 0.05
};

const player = new GameObject(
  canvas.width / 2 - 25,
  canvas.height - 50 - 25,
  50,
  50,
  config.defaultColor,
  "rect"
);
player.friction = config.playerFriction;

let colorTimeout = null;
let score = 0;
let gameState = "start"; // State machine tracker: "start", "play", "gameover"

function flashPlayerColor(tempColor) {
  player.color = tempColor;
  if (colorTimeout) clearTimeout(colorTimeout);
  colorTimeout = setTimeout(() => {
    player.color = config.defaultColor;
  }, 500);
}

// Random numbers for spawn position, initial speed, and trig angle
function resetFallingObject(obj) {
  obj.x = Math.random() * (canvas.width - obj.width);
  obj.y = -obj.height - Math.random() * 400;
  obj.vy = 1 + Math.random() * 2;
  obj.ay = config.gravity;
  obj.angle = Math.random() * Math.PI * 2;
}

// Arrays of falling objects
const hazards = [];
const items = [];

for (let i = 0; i < 5; i++) {
  const circle = new GameObject(0, 0, 25, 25, config.deathColor, "circle");
  resetFallingObject(circle);
  hazards.push(circle);

  const square = new GameObject(0, 0, 25, 25, config.collectColor, "rect");
  resetFallingObject(square);
  items.push(square);
}

function resetAllObjects() {
  for (let h of hazards) resetFallingObject(h);
  for (let item of items) resetFallingObject(item);
}

// State Machine using an Object Literal
const states = {
  start: function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "black";
    ctx.font = "bold 40px Arial";
    ctx.textAlign = "center";
    ctx.fillText("DODGE AND CATCH", canvas.width / 2, canvas.height / 2 - 40);

    ctx.font = "22px Arial";
    ctx.fillText("Catch Green Squares | Dodge Red Circles", canvas.width / 2, canvas.height / 2 + 10);
    ctx.fillText("Press SPACE to Start", canvas.width / 2, canvas.height / 2 + 50);

    if (keys[" "]) {
      score = 0;
      resetAllObjects();
      gameState = "play";
    }
  },

  play: function () {
    // Physics: Acceleration + Friction
    if (keys["a"]) {
      player.ax = -config.playerAccel;
    } else if (keys["d"]) {
      player.ax = config.playerAccel;
    } else {
      player.ax = 0;
    }

    player.move();

    // Screen boundaries
    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    }
    if (player.x + player.width > canvas.width) {
      player.x = canvas.width - player.width;
      player.vx = 0;
    }

    // Update hazards (Trigonometry wave + Gravity)
    for (let h of hazards) {
      h.angle += 0.05;
      h.vx = Math.sin(h.angle) * 2;
      h.move();

      if (h.y > canvas.height) {
        resetFallingObject(h);
      }

      if (player.overlaps(h)) {
        flashPlayerColor(config.deathColor);
        gameState = "gameover";
        return;
      }
    }

    // Update items (Gravity)
    for (let item of items) {
      item.move();

      if (item.y > canvas.height) {
        resetFallingObject(item);
      }

      if (player.overlaps(item)) {
        flashPlayerColor(config.collectColor);
        score += 1;
        resetFallingObject(item);
      }
    }

    // Draw gameplay
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    player.draw(ctx);

    for (let h of hazards) h.draw(ctx);
    for (let item of items) item.draw(ctx);

    // HUD
    ctx.fillStyle = "black";
    ctx.font = "bold 30px Arial";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("Score: " + score, 50, 35);
  },

  gameover: function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    player.draw(ctx);

    ctx.fillStyle = "black";
    ctx.font = "bold 40px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 40);

    ctx.font = "26px Arial";
    ctx.fillText("Final Score: " + score, canvas.width / 2, canvas.height / 2 + 10);
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 55);

    if (keys["r"]) {
      score = 0;
      player.color = config.defaultColor;
      player.x = canvas.width / 2 - 25;
      player.vx = 0;
      resetAllObjects();
      gameState = "play";
    }
  }
};

function gameLoop() {
  states[gameState]();
  requestAnimationFrame(gameLoop);
}

gameLoop();