class GameObject {
    constructor(x, y, width, height, color) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.vx = 0;
        this.vy = 0;
        this.angle = 0;
        this.alive = true;
        this.aggressive = false;
    }

    get centerX() {
        return this.x + this.width / 2;
    }

    get centerY() {
        return this.y + this.height / 2;
    }

    move() {
        this.x += this.vx;
        this.y += this.vy;
    }

    // Draws V-shaped bird silhouettes like your storyboard
    drawDuck(ctx) {
        if (!this.alive) return;

        ctx.save();
        ctx.strokeStyle = this.aggressive ? "#991b1b" : this.color;
        ctx.lineWidth = this.aggressive ? 5 : 4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.height);
        ctx.lineTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.stroke();
        ctx.restore();
    }

    // Draws the shotgun at the bottom of the screen rotating toward the mouse
    drawShotgun(ctx) {
        ctx.save();
        ctx.translate(this.centerX, this.centerY);
        ctx.rotate(this.angle);

        // Barrel
        ctx.fillStyle = "#111111";
        ctx.fillRect(0, -7, 95, 14);

        // Pump / Forend
        ctx.fillStyle = "#4a2e1b";
        ctx.fillRect(35, -8, 30, 16);

        // Stock / Handle
        ctx.fillStyle = "#111111";
        ctx.fillRect(-15, -6, 20, 26);

        ctx.restore();
    }

    drawPellet(ctx) {
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
    }

    collidesWith(other) {
        return (
            this.x < other.x + other.width &&
            this.x + this.width > other.x &&
            this.y < other.y + other.height &&
            this.y + this.height > other.y
        );
    }
}