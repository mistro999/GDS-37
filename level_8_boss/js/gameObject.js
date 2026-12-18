class GameObject {
    constructor(x, y, width, height, color = "#ffffff") {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;

        this.vx = 0;
        this.vy = 0;
        this.angle = 0;
        this.speed = 3;
        this.pattern = "straight";
    }

    drawRect(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    drawCircle(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
    }

    drawBalloon(ctx) {
        let centerX = this.x + this.width / 2;
        let centerY = this.y + this.height / 2;
        let radius = this.width / 2;

        // Balloon string
        ctx.strokeStyle = "#cccccc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, this.bottom);
        ctx.lineTo(centerX, this.bottom + 14);
        ctx.stroke();

        // Balloon body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();

        // Little shine highlight
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.beginPath();
        ctx.arc(centerX - radius * 0.3, centerY - radius * 0.3, radius * 0.25, 0, Math.PI * 2);
        ctx.fill();
    }

    drawGun(ctx) {
        let centerX = this.x + this.width / 2;
        let centerY = this.y + this.height / 2;

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(this.angle);

        // Gun barrel
        ctx.fillStyle = "#b2bec3";
        ctx.fillRect(0, -6, 36, 12);

        // Gun base
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    get left() { return this.x; }
    get right() { return this.x + this.width; }
    get top() { return this.y; }
    get bottom() { return this.y + this.height; }

    intersects(other) {
        return this.left < other.right &&
               this.right > other.left &&
               this.top < other.bottom &&
               this.bottom > other.top;
    }
}