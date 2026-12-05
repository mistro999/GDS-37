const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let score = 0;
let misses = 0;
const maxMissesBeforeAttack = 3;
let gameState = "playing"; // "playing", "win", "dead"

const shotgun = new GameObject(canvas.width / 2 - 20, canvas.height - 45, 40, 40, "#111111");
let ducks = [];
let pellets = [];

function spawnDucks(count) {
    ducks = [];
    for (let i = 0; i < count; i++) {
        const x = 60 + Math.random() * (canvas.width - 140);
        const y = 40 + Math.random() * 180;
        const duck = new GameObject(x, y, 36, 22, "#222222");
        duck.vx = (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 1.5);
        duck.vy = (Math.random() - 0.5) * 1.2;
        ducks.push(duck);
    }
}

function resetGame() {
    score = 0;
    misses = 0;
    pellets = [];
    gameState = "playing";
    spawnDucks(8);
}

function fireShotgun(targetX, targetY) {
    if (gameState !== "playing") return;

    const baseAngle = Math.atan2(targetY - shotgun.centerY, targetX - shotgun.centerX);
    const pelletCount = 6;
    const spread = 0.22; // Shotgun cone width in radians
    const pelletSpeed = 14;

    // Track this shot group to see if any pellet hits a duck
    const shotTracker = { hitAnyDuck: false, activePellets: pelletCount };

    for (let i = 0; i < pelletCount; i++) {
        const offset = (Math.random() - 0.5) * spread;
        const angle = baseAngle + offset;

        const pellet = new GameObject(shotgun.centerX, shotgun.centerY, 6, 6, "#facc15");
        pellet.vx = Math.cos(angle) * pelletSpeed;
        pellet.vy = Math.sin(angle) * pelletSpeed;
        pellet.tracker = shotTracker;
        pellets.push(pellet);
    }
}

initControls(canvas, fireShotgun, resetGame);
resetGame();

function update() {
    if (gameState !== "playing") return;

    // Aim shotgun toward cursor
    shotgun.angle = Math.atan2(mouse.y - shotgun.centerY, mouse.x - shotgun.centerX);

    // Update shotgun pellets
    for (let i = pellets.length - 1; i >= 0; i--) {
        const p = pellets[i];
        p.move();

        let hit = false;
        for (const duck of ducks) {
            if (duck.alive && p.collidesWith(duck)) {
                duck.alive = false;
                score++;
                p.tracker.hitAnyDuck = true;
                hit = true;
                break;
            }
        }

        const outOfBounds = p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height;
        if (hit || outOfBounds) {
            p.tracker.activePellets--;
            // If all pellets from this blast are gone and none hit a duck, count 1 miss
            if (p.tracker.activePellets === 0 && !p.tracker.hitAnyDuck) {
                misses++;
                triggerDuckAttackIfNeeded();
            }
            pellets.splice(i, 1);
        }
    }

    // Update ducks
    let aliveCount = 0;
    for (const duck of ducks) {
        if (!duck.alive) continue;
        aliveCount++;

        if (duck.aggressive) {
            // Dive toward the shotgun
            const dx = shotgun.centerX - duck.centerX;
            const dy = shotgun.centerY - duck.centerY;
            const dist = Math.hypot(dx, dy);
            const attackSpeed = 2.6;

            duck.vx = (dx / dist) * attackSpeed;
            duck.vy = (dy / dist) * attackSpeed;
            duck.move();

            // Check if angry duck reaches the shotgun
            if (duck.collidesWith(shotgun)) {
                gameState = "dead";
                return;
            }
        } else {
            // Normal flying patrol in upper sky
            duck.move();
            if (duck.x <= 10 || duck.x + duck.width >= canvas.width - 10) {
                duck.vx *= -1;
            }
            if (duck.y <= 20 || duck.y + duck.height >= canvas.height * 0.55) {
                duck.vy *= -1;
            }
        }
    }

    // Check win condition
    if (aliveCount === 0) {
        gameState = "win";
    }
}

function triggerDuckAttackIfNeeded() {
    if (misses >= maxMissesBeforeAttack) {
        for (const duck of ducks) {
            if (duck.alive && !duck.aggressive) {
                duck.aggressive = true;
                // Make attacking ducks visibly larger as they close in
                duck.width = 52;
                duck.height = 32;
            }
        }
    }
}

function draw() {
    // Always clear the canvas first
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Empty canvas with centered end-state message
    if (gameState === "win") {
        ctx.fillStyle = "#7f1d1d";
        ctx.font = "bold 56px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillText("YOU WIN", canvas.width / 2, canvas.height / 2);

        ctx.fillStyle = "#222222";
        ctx.font = "18px 'Courier New', monospace";
        ctx.fillText("Press R to play again", canvas.width / 2, canvas.height / 2 + 45);
        return;
    }

    if (gameState === "dead") {
        ctx.fillStyle = "#7f1d1d";
        ctx.font = "bold 56px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillText("YOU DIED", canvas.width / 2, canvas.height / 2);

        ctx.fillStyle = "#222222";
        ctx.font = "18px 'Courier New', monospace";
        ctx.fillText("Press R to try again", canvas.width / 2, canvas.height / 2 + 45);
        return;
    }

    // Draw ducks
    for (const duck of ducks) {
        duck.drawDuck(ctx);
    }

    // Draw shotgun pellets
    for (const p of pellets) {
        p.drawPellet(ctx);
    }

    // Draw shotgun
    shotgun.drawShotgun(ctx);

    // Draw Scoreboard in top-right corner
    ctx.fillStyle = "#111111";
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.textAlign = "right";
    ctx.fillText(`Score: ${score}`, canvas.width - 20, 30);
    ctx.fillText(`Misses: ${misses}`, canvas.width - 20, 52);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();