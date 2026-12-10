class GameObject {
  constructor(x, y, width, height, color, shape = "rect") {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.shape = shape;

    this.vx = 0;
    this.vy = 0;
    this.ax = 0;
    this.ay = 0;
    this.friction = 1;
    this.angle = 0;
  }

  draw(ctx) {
    ctx.fillStyle = this.color;

    if (this.shape === "circle") {
      const radius = this.width / 2;
      ctx.beginPath();
      ctx.arc(this.x + radius, this.y + radius, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.closePath();
    } else {
      ctx.fillRect(this.x, this.y, this.width, this.height);
    }
  }

  move() {
    this.vx += this.ax;
    this.vy += this.ay;

    this.vx *= this.friction;

    this.x += this.vx;
    this.y += this.vy;
  }

  overlaps(other) {
    return (
      this.x < other.x + other.width &&
      this.x + this.width > other.x &&
      this.y < other.y + other.height &&
      this.y + this.height > other.y
    );
  }
}