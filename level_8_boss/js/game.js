var canvas = document.getElementById("gameCanvas");
var ctx = canvas.getContext("2d");

var gameState = "menu"; // "menu", "playing", "gameover"
var difficulty = 1;
var score = 0;
var escaped = 0;
var maxEscaped = 5;

var spawnTimer = 0;
var spawnRate = 60;

var gun = new GameObject(canvas.width / 2 - 18, canvas.height - 45, 36, 36, "#00ffff");
var bullets = [];
var balloons = [];

function startGame(selectedDifficulty) {
    difficulty = selectedDifficulty;
    score = 0;
    escaped = 0;
    bullets = [];
    balloons = [];

    // Higher difficulty = faster spawns and fewer allowed escapes
    spawnRate = Math.max(18, 75 - (difficulty * 5));
    maxEscaped = Math.max(3, 11 - difficulty);
    spawnTimer = 0;

    gameState = "playing";
}

function aimGun() {
    let centerX = gun.x + gun.width / 2;
    let centerY = gun.y + gun.height / 2;
    gun.angle = Math.atan2(mouse.y - centerY, mouse.x - centerX);
}

function shootBullet() {
    let centerX = gun.x + gun.width / 2;
    let centerY = gun.y + gun.height / 2;
    let bulletSpeed = 12;

    // Spawn bullet at the tip of the barrel
    let tipX = centerX + Math.cos(gun.angle) * 32 - 4;
    let tipY = centerY + Math.sin(gun.angle) * 32 - 4;

    let bullet = new GameObject(tipX, tipY, 8, 8, "#ffeaa7");
    bullet.vx = Math.cos(gun.angle) * bulletSpeed;
    bullet.vy = Math.sin(gun.angle) * bulletSpeed;

    bullets.push(bullet);
}

function spawnBalloon() {
    let size = Math.max(24, 42 - difficulty); // Smaller balloons on harder modes
    let startX = Math.random() * (canvas.width - size);
    let color = getRandomColor();

    let balloon = new GameObject(startX, canvas.height, size, size, color);
    balloon.pattern = getRandomPattern();
    balloon.speed = 1.5 + (difficulty * 0.45) + (Math.random() * 1.2);
    balloon.vx = (Math.random() > 0.5 ? 1 : -1) * (2 + difficulty * 0.35);

    balloons.push(balloon);
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === "menu") {
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = "36px Arial";
        ctx.fillText("BALLOON POPPER", canvas.width / 2, 160);

        ctx.font = "22px Arial";
        ctx.fillStyle = "#cccccc";
        ctx.fillText("Aim with Mouse • Left Click to Shoot", canvas.width / 2, 220);
        ctx.fillText("Press keys 1 - 9 for Difficulty 1 - 9", canvas.width / 2, 275);
        ctx.fillText("Press 0 for Difficulty 10 (Extreme)", canvas.width / 2, 315);
    } 
    else if (gameState === "playing") {
        // Spawn balloons
        spawnTimer++;
        if (spawnTimer >= spawnRate) {
            spawnBalloon();
            spawnTimer = 0;
        }

        // Update and draw bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
            let b = bullets[i];
            b.x += b.vx;
            b.y += b.vy;
            b.drawCircle(ctx);

            // Remove off-screen bullets
            if (b.right < 0 || b.left > canvas.width || b.bottom < 0 || b.top > canvas.height) {
                bullets.splice(i, 1);
            }
        }

        // Update and draw balloons
        for (let i = balloons.length - 1; i >= 0; i--) {
            let bal = balloons[i];
            applyMovementPattern(bal, difficulty);
            bal.drawBalloon(ctx);

            let popped = false;

            // Check bullet hits
            for (let j = bullets.length - 1; j >= 0; j--) {
                if (bullets[j].intersects(bal)) {
                    bullets.splice(j, 1);
                    balloons.splice(i, 1);
                    score += 10 * difficulty;
                    popped = true;
                    break;
                }
            }

            if (popped) continue;

            // Check if balloon escaped off the top
            if (bal.bottom + 14 < 0) {
                balloons.splice(i, 1);
                escaped++;
                if (escaped >= maxEscaped) {
                    gameState = "gameover";
                }
            }
        }

        // Aim and draw gun on top
        aimGun();
        gun.drawGun(ctx);

        // HUD
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "left";
        ctx.font = "20px Arial";
        ctx.fillText("Difficulty: " + difficulty + "/10", 20, 35);
        ctx.fillText("Score: " + score, 20, 65);
        ctx.fillText("Escaped: " + escaped + " / " + maxEscaped, 20, 95);
    } 
    else if (gameState === "gameover") {
        ctx.fillStyle = "#ff4757";
        ctx.textAlign = "center";
        ctx.font = "42px Arial";
        ctx.fillText("GAME OVER", canvas.width / 2, 210);

        ctx.fillStyle = "#ffffff";
        ctx.font = "24px Arial";
        ctx.fillText("Final Score: " + score + " (Difficulty " + difficulty + ")", canvas.width / 2, 260);
        ctx.fillText("Press 'R' to choose difficulty again", canvas.width / 2, 310);
    }

    requestAnimationFrame(animate);
}

animate();