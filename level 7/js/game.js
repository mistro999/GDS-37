var canvas = document.getElementById("canvas");
var context = canvas.getContext("2d");

var interval = 1000 / 60;
var timer = setInterval(animate, interval);

var gameState = "play";
var playerMoved = false;

var player = new GameObject({
    x: 240,
    y: 410,
    width: 26,
    height: 26,
    color: "#6b3e26"
});
var playerSpeed = 3.5;

var heli = new GameObject({
    x: -100,
    y: 560,
    width: 60,
    height: 24,
    color: "#555555"
});
var heliSpeed = 1.2;

var laserTimer = 0;
var laserCycle = 260;
var laserState = "idle";
var targetX = 0;
var targetY = 0;

var trees = [];
function initTrees() {
    trees = [];
    for (var tx = 70; tx < canvas.width; tx += 130) {
        trees.push({
            x: tx,
            y: 65,
            scale: 0.65,
            collider: new GameObject({ x: tx, y: 78, width: 24, height: 22 })
        });
    }
    for (var bx = 70; bx < canvas.width; bx += 165) {
        trees.push({
            x: bx,
            y: 425,
            scale: 1.1,
            collider: new GameObject({ x: bx, y: 448, width: 38, height: 32 })
        });
    }
}
initTrees();

var cars = [];
var topColors = ["#2e8b57", "#9e1b1b", "#8b7d6b", "#76c776", "#5bc0de"];
var bottomColors = ["#6a5acd", "#6495ed", "#8c564b", "#cd853f", "#d2691e"];

function initCars() {
    cars = [];
    for (var i = 0; i < 5; i++) {
        cars.push(new GameObject({
            x: i * 175 + 60,
            y: 175,
            width: 75,
            height: 42,
            vx: rand(2.5, 3.2),
            color: topColors[i % topColors.length]
        }));
    }
    for (var j = 0; j < 5; j++) {
        cars.push(new GameObject({
            x: j * 175 + 90,
            y: 265,
            width: 75,
            height: 42,
            vx: -rand(2.5, 3.2),
            color: bottomColors[j % bottomColors.length]
        }));
    }
}
initCars();

function resetGame() {
    player.x = 240;
    player.y = 410;
    playerMoved = false;
    heli.x = -100;
    heli.y = 560;
    laserTimer = 0;
    laserState = "idle";
    initCars();
    gameState = "play";
}

function drawEnvironment() {
    context.fillStyle = "#469c65";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "#b5aca0";
    context.fillRect(0, 102, canvas.width, 28);
    context.strokeStyle = "#8a8175";
    context.lineWidth = 2;
    for (var sx = 0; sx < canvas.width; sx += 40) {
        context.strokeRect(sx, 102, 40, 28);
    }

    context.fillRect(0, 310, canvas.width, 28);
    for (var bx = 0; bx < canvas.width; bx += 40) {
        context.strokeRect(bx, 310, 40, 28);
    }

    context.fillStyle = "#141414";
    context.fillRect(0, 130, canvas.width, 180);

    context.fillStyle = "#e6b800";
    context.fillRect(0, 132, canvas.width, 4);
    context.fillRect(0, 304, canvas.width, 4);

    context.fillStyle = "#ffffff";
    for (var x = 10; x < canvas.width; x += 55) {
        context.fillRect(x, 217, 32, 8);
    }

    for (var i = 0; i < trees.length; i++) {
        drawTree(trees[i].x, trees[i].y, trees[i].scale);
    }
}

function drawTree(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);

    context.fillStyle = "#4a2e16";
    context.fillRect(-10, 0, 20, 45);
    context.fillRect(-22, 35, 44, 12);

    context.fillStyle = "#76c924";
    context.beginPath();
    context.arc(0, -15, 32, 0, Math.PI * 2);
    context.arc(-20, -5, 22, 0, Math.PI * 2);
    context.arc(20, -5, 22, 0, Math.PI * 2);
    context.fill();

    context.restore();
}

function movePlayerWithTreeCollision() {
    var prevX = player.x;
    var prevY = player.y;

    if (w || a || s || d) {
        playerMoved = true;
    }

    if (a) player.x -= playerSpeed;
    if (d) player.x += playerSpeed;

    for (var i = 0; i < trees.length; i++) {
        if (player.overlaps(trees[i].collider)) {
            player.x = prevX;
            break;
        }
    }

    if (w) player.y -= playerSpeed;
    if (s) player.y += playerSpeed;

    for (var j = 0; j < trees.length; j++) {
        if (player.overlaps(trees[j].collider)) {
            player.y = prevY;
            break;
        }
    }

    if (player.left() < 0) player.x = player.width / 2;
    if (player.right() > canvas.width) player.x = canvas.width - player.width / 2;
    if (player.bottom() > canvas.height) player.y = canvas.height - player.height / 2;
}

function moveHelicopterFollow() {
    if (!playerMoved) return;

    var desiredX = player.x;
    var desiredY = player.y + 70;

    var dx = desiredX - heli.x;
    var dy = desiredY - heli.y;
    var dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 1) {
        heli.x += (dx / dist) * heliSpeed;
        heli.y += (dy / dist) * heliSpeed;
    }
}

function drawCar(car) {
    car.drawRect(context);

    context.fillStyle = "rgba(255, 255, 255, 0.35)";
    context.fillRect(car.x - 18, car.y - 12, 36, 14);

    context.fillStyle = "#222222";
    context.fillRect(car.x - 28, car.y + 16, 16, 7);
    context.fillRect(car.x + 12, car.y + 16, 16, 7);
}

function drawHelicopter() {
    context.save();
    context.translate(heli.x, heli.y);

    context.fillStyle = "#5c5c5c";
    context.beginPath();
    context.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
    context.fill();

    context.fillRect(-42, -4, 22, 6);
    context.fillRect(-45, -10, 5, 14);

    context.strokeStyle = "#222222";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-15, 12);
    context.lineTo(-15, 17);
    context.moveTo(15, 12);
    context.lineTo(15, 17);
    context.moveTo(-22, 17);
    context.lineTo(22, 17);
    context.stroke();

    context.fillStyle = "#222222";
    context.fillRect(-2, -20, 4, 9);
    var bladeWidth = Math.sin(Date.now() * 0.04) * 38;
    context.fillRect(-bladeWidth, -21, bladeWidth * 2, 3);

    context.restore();
}

function updateAndDrawLaser() {
    if (!playerMoved) return;
    if (heli.x < 20 || heli.y > canvas.height - 20) return;

    laserTimer++;

    if (laserTimer < 140) {
        laserState = "idle";
    } else if (laserTimer < 190) {
        laserState = "tracking";
        targetX = player.x;
        targetY = player.y;
    } else if (laserTimer < 225) {
        laserState = "locked";
    } else if (laserTimer < laserCycle) {
        laserState = "firing";
    } else {
        laserTimer = 0;
        laserState = "idle";
    }

    if (laserState === "tracking") {
        context.save();
        context.strokeStyle = "rgba(255, 0, 0, 0.35)";
        context.lineWidth = 2;
        context.setLineDash([6, 6]);
        context.beginPath();
        context.moveTo(heli.x, heli.y - 10);
        context.lineTo(targetX, targetY);
        context.stroke();
        context.restore();

    } else if (laserState === "locked") {
        context.save();
        context.strokeStyle = "#ffaa00";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(heli.x, heli.y - 10);
        context.lineTo(targetX, targetY);
        context.stroke();

        context.strokeStyle = "#ff0000";
        context.strokeRect(targetX - 16, targetY - 16, 32, 32);
        context.restore();

    } else if (laserState === "firing") {
        context.save();
        context.strokeStyle = "#ff1a1a";
        context.lineWidth = 6;
        context.beginPath();
        context.moveTo(heli.x, heli.y - 10);
        context.lineTo(targetX, targetY);
        context.stroke();

        context.fillStyle = "rgba(255, 50, 50, 0.7)";
        context.beginPath();
        context.arc(targetX, targetY, 18, 0, Math.PI * 2);
        context.fill();
        context.restore();

        var dx = player.x - targetX;
        var dy = player.y - targetY;
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 20) {
            gameState = "lose_laser";
        }
    }
}

function drawEndScreen(title, subtitle, bgColor) {
    context.fillStyle = bgColor;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "#ffffff";
    context.textAlign = "center";

    context.font = "bold 46px Arial";
    context.fillText(title, canvas.width / 2, canvas.height / 2 - 20);

    context.font = "22px Arial";
    context.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 25);

    context.font = "18px Arial";
    context.fillText("Press R to Play Again", canvas.width / 2, canvas.height / 2 + 75);
}

function animate() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === "play") {
        drawEnvironment();
        movePlayerWithTreeCollision();

        if (player.y <= 85) {
            gameState = "win_cross";
        }

        for (var i = 0; i < cars.length; i++) {
            var c = cars[i];
            c.move();

            if (c.vx > 0 && c.left() > canvas.width) {
                c.x = -c.width;
            } else if (c.vx < 0 && c.right() < 0) {
                c.x = canvas.width + c.width;
            }

            drawCar(c);

            if (player.overlaps(c)) {
                gameState = "lose_car";
            }
        }

        player.drawRect(context);

        moveHelicopterFollow();
        drawHelicopter();
        updateAndDrawLaser();

    } else if (gameState === "win_cross") {
        drawEndScreen("YOU WIN!", "You made it across the road safely!", "rgba(34, 139, 34, 0.9)");
        if (r) resetGame();

    } else if (gameState === "lose_car") {
        drawEndScreen("YOU LOSE!", "You got run over by a car!", "rgba(178, 34, 34, 0.9)");
        if (r) resetGame();

    } else if (gameState === "lose_laser") {
        drawEndScreen("YOU LOSE!", "The helicopter laser got you!", "rgba(178, 34, 34, 0.9)");
        if (r) resetGame();
    }
}