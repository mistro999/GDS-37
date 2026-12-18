class GameObject {
    constructor(obj) {
        this.x = 0;
        this.y = 0;
        this.width = 40;
        this.height = 40;
        this.color = "#ffffff";
        this.vx = 0;
        this.vy = 0;
        this.speed = 3;
        this.angle = 0;
        this.radius = 20;
        this.type = "default";
        this.collected = false;
        this.text = "";

        if (obj !== undefined) {
            for (let key in obj) {
                this[key] = obj[key];
            }
        }
    }

    move() {
        this.x += this.vx;
        this.y += this.vy;
    }

    drawRect(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle * Math.PI / 180);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.restore();
    }

    drawCircle(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    left() { return this.x - this.width / 2; }
    right() { return this.x + this.width / 2; }
    top() { return this.y - this.height / 2; }
    bottom() { return this.y + this.height / 2; }

    hitTestObject(other) {
        return (
            this.left() < other.right() &&
            this.right() > other.left() &&
            this.top() < other.bottom() &&
            this.bottom() > other.top()
        );
    }

    distanceTo(targetX, targetY) {
        let dx = targetX - this.x;
        let dy = targetY - this.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}
