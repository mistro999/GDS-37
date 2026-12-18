var mouse = {
    x: 400,
    y: 250
};

window.addEventListener("mousemove", function(event) {
    let rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
});

window.addEventListener("mousedown", function(event) {
    if (event.button === 0 && gameState === "playing") {
        shootBullet();
    }
});

window.addEventListener("keydown", function(event) {
    // Select difficulty 1-10 ('0' key = 10)
    if (gameState === "menu") {
        if (event.key >= "1" && event.key <= "9") {
            startGame(parseInt(event.key));
        } else if (event.key === "0") {
            startGame(10);
        }
    }

    // Restart
    if (gameState === "gameover" && event.key.toLowerCase() === "r") {
        gameState = "menu";
    }
});
