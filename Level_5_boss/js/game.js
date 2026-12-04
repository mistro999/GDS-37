var canvas = document.getElementById("canvas");
var context = canvas.getContext("2d");

var state = "Start";
var interval = 1000 / 60;
var timer = setInterval(animate, interval);

var enterPressed = false;
window.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        enterPressed = true;
    }
});
window.addEventListener("keyup", function(e) {
    if (e.key === "Enter") {
        enterPressed = false;
    }
});

var fX = 0.85;
var fY = 0.97;
var gravity = 1;
var dashSpeed = 28;
var dashCooldown = 0;

var player = new GameObject({ width: 22, height: 22, color: "#e67e22", jumpHeight: -16 });
player.facing = 1;

var goal = new GameObject({ width: 20, height: 10, x: 55, y: 80, color: "#00cccc" });
var goalDodged = false;

var wreckingBall = new GameObject({ width: 34, height: 34, color: "#222222" });
var wreckingAnchor = { x: 0, y: 0 };
var wreckingAngle = 0;

var plat6Dir = 1;
var plat14Dir = 1;

var plat10Timer = -1;
var plat17Timer = -1;

var platforms = [];
var platCoords = [
    { x: 45,  y: 380 },
    { x: 110, y: 345 },
    { x: 185, y: 320 },
    { x: 265, y: 305 },
    { x: 345, y: 295 },
    { x: 425, y: 285 },
    { x: 505, y: 270 },
    { x: 585, y: 245 },
    { x: 660, y: 215 },
    { x: 725, y: 185 },
    { x: 720, y: 150 },
    { x: 640, y: 125 },
    { x: 550, y: 115 },
    { x: 460, y: 110 },
    { x: 370, y: 115 },
    { x: 280, y: 110 },
    { x: 190, y: 105 },
    { x: 115, y: 100 },
    { x: 55,  y: 95 }
];

for (var i = 0; i < platCoords.length; i++) {
    platforms.push(new GameObject({
        width: 56,
        height: 10,
        x: platCoords[i].x,
        y: platCoords[i].y,
        color: "#111111"
    }));
}

wreckingAnchor.x = platforms[7].x;
wreckingAnchor.y = platforms[7].y - 85;

var winText = new GameObject({
    x: canvas.width / 2,
    y: canvas.height / 2,
    text: "YOU WIN",
    font: "bold 48px monospace",
    color: "#111111"
});

function loadState(newState) {
    state = newState;
    player.x = 45;
    player.y = 355;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    dashCooldown = 0;

    platforms[5].y = 285;
    platforms[13].y = 110;
    platforms[9].x = platCoords[9].x;
    platforms[9].y = 185;
    platforms[16].x = platCoords[16].x;
    platforms[16].y = 105;
    plat10Timer = -1;
    plat17Timer = -1;

    goal.x = 55;
    goal.y = 80;
    goalDodged = false;

    wreckingAngle = 0;
}

loadState("Start");

function animate() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (state === "Win") {
        winText.drawText();

        if (enterPressed) {
            enterPressed = false;
            loadState("Start");
        }
        return;
    }

    platforms[5].y += plat6Dir * 2.6;
    if (platforms[5].y > 340 || platforms[5].y < 220) {
        plat6Dir *= -1;
    }

    platforms[13].y += plat14Dir * 2.6;
    if (platforms[13].y > 175 || platforms[13].y < 65) {
        plat14Dir *= -1;
    }

    if (plat10Timer > 0) {
        plat10Timer--;
        platforms[9].x = platCoords[9].x + (Math.random() * 4 - 2);
        if (plat10Timer === 0) {
            platforms[9].y = 10000;
        }
    }
    if (plat17Timer > 0) {
        plat17Timer--;
        platforms[16].x = platCoords[16].x + (Math.random() * 4 - 2);
        if (plat17Timer === 0) {
            platforms[16].y = 10000;
        }
    }

    if (w && player.canJump && player.vy === 0) {
        player.canJump = false;
        player.vy += player.jumpHeight;
    }
    if (a) {
        player.vx += -player.ax * player.force;
        player.facing = -1;
    }
    if (d) {
        player.vx += player.ax * player.force;
        player.facing = 1;
    }

    if (dashCooldown > 0) dashCooldown--;
    if (typeof space !== "undefined" && space && dashCooldown === 0) {
        player.vx = dashSpeed * player.facing;
        player.vy = 0;
        dashCooldown = 65;
    }

    var currentFX = (player.y < 140) ? 0.95 : fX;
    player.vx *= currentFX;
    player.vy *= fY;
    player.vy += gravity;
    player.x += Math.round(player.vx);
    player.y += Math.round(player.vy);

    player.canJump = false;

    if (player.left().x < 0) {
        player.x = player.width / 2;
        player.vx = 0;
    }
    if (player.right().x > canvas.width) {
        player.x = canvas.width - player.width / 2;
        player.vx = 0;
    }
    if (player.top().y > canvas.height) {
        loadState(state);
    }

    for (var i = 0; i < platforms.length; i++) {
        var plat = platforms[i];

        while (plat.hitTestObject(player) && player.vy >= 0) {
            player.y--;
            player.vy = 0;
            player.canJump = true;

            if (i === 9 && plat10Timer === -1) {
                plat10Timer = 22;
            }
            if (i === 16 && plat17Timer === -1) {
                plat17Timer = 20;
            }
        }

        plat.drawRect();
    }

    wreckingAngle += 0.065;
    var swingLength = 75;
    wreckingBall.x = wreckingAnchor.x + Math.sin(wreckingAngle) * swingLength;
    wreckingBall.y = wreckingAnchor.y + Math.cos(wreckingAngle) * swingLength;
    wreckingBall.angle += 6;

    context.save();
    context.strokeStyle = "#373434";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(wreckingAnchor.x, wreckingAnchor.y);
    context.lineTo(wreckingBall.x, wreckingBall.y);
    context.stroke();
    context.restore();

    wreckingBall.drawSpikedCircle(12);

    if (player.hitTestObject(wreckingBall)) {
        loadState(state);
    }

    var distToGoal = Math.hypot(player.x - goal.x, player.y - goal.y);
    if (!goalDodged && distToGoal < 65) {
        goalDodged = true;
        goal.x = 25;
        goal.y = 55;
    }

    goal.drawRect();
    player.drawCircle();

    if (player.hitTestObject(goal)) {
        state = "Win";
    }

    context.font = "14px monospace";
    context.fillStyle = "#111111";
    context.textAlign = "left";
    context.fillText(dashCooldown === 0 ? "Dash [SPACE]: Ready" : "Dash [SPACE]: Recharging...", 15, 22);
}