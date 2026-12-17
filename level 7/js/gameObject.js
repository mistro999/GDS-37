class GameObject {
    constructor(obj = {}) {
        this.x = obj.x || 0;
        this.y = obj.y || 0;
        this.width = obj.width || 30;
        this.height = obj.height || 30;
        this.vx = obj.vx || 0;
        this.vy = obj.vy || 0;
        this.color = obj.color || "#ffffff";
    }

    drawRect(context) {
        context.save();
        context.fillStyle = this.color;
        context.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
        context.restore();
    }

    move() {
        this.x += this.vx;
        this.y += this.vy;
    }

    left() { return this.x - this.width / 2; }
    right() { return this.x + this.width / 2; }
    top() { return this.y - this.height / 2; }
    bottom() { return this.y + this.height / 2; }

    overlaps(other) {
        return (
            this.right() > other.left() &&
            this.left() < other.right() &&
            this.bottom() > other.top() &&
            this.top() < other.bottom()
        );
    }
}