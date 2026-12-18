function getRandomColor() {
    const colors = ["#ff4757", "#ffa502", "#2ed573", "#1e90ff", "#ff6b81", "#eccc68", "#a29bfe"];
    return colors[Math.floor(Math.random() * colors.length)];
}

function getRandomPattern() {
    const patterns = ["straight", "wave", "zigzag", "dash"];
    return patterns[Math.floor(Math.random() * patterns.length)];
}

function applyMovementPattern(balloon, difficulty) {
    balloon.angle += 0.05 + (difficulty * 0.01);

    if (balloon.pattern === "straight") {
        balloon.y -= balloon.speed;
    } 
    else if (balloon.pattern === "wave") {
        balloon.y -= balloon.speed;
        balloon.x += Math.sin(balloon.angle) * (2 + difficulty * 0.45);
    } 
    else if (balloon.pattern === "zigzag") {
        balloon.y -= balloon.speed * 0.9;
        balloon.x += balloon.vx;
        if (balloon.left <= 0 || balloon.right >= canvas.width) {
            balloon.vx *= -1;
        }
    } 
    else if (balloon.pattern === "dash") {
        // Bursts upward quickly in pulses
        let surge = Math.abs(Math.sin(balloon.angle)) * (1.5 + difficulty * 0.4);
        balloon.y -= (balloon.speed * 0.5) + surge;
    }

    // Keep wave balloons inside horizontal screen edges
    if (balloon.x < 0) balloon.x = 0;
    if (balloon.right > canvas.width) balloon.x = canvas.width - balloon.width;
}