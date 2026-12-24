export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.displayPosition = 0;
    this.targetPosition = 0;
    this.vibration = 0;
    this.lastTime = performance.now();
    this.animationFrame = null;
  }

  start() {
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    this.lastTime = performance.now();
    this.animationFrame = requestAnimationFrame((time) => this.#frame(time));
  }

  setPosition(position, vibrate = false) {
    this.targetPosition = position;
    if (vibrate) this.vibration = 1;
  }

  #frame(time) {
    const delta = Math.min(32, time - this.lastTime);
    this.lastTime = time;
    this.displayPosition += (this.targetPosition - this.displayPosition) * Math.min(1, delta / 130);
    this.vibration *= 0.9;
    this.#draw();
    this.animationFrame = requestAnimationFrame((nextTime) => this.#frame(nextTime));
  }

  #draw() {
    const ctx = this.context;
    const width = this.canvas.width;
    const height = this.canvas.height;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#75d7ff");
    sky.addColorStop(1, "#dff7ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(255,255,255,.75)";
    this.#cloud(110, 82, 1);
    this.#cloud(720, 105, 0.8);
    this.#cloud(510, 55, 0.55);

    ctx.fillStyle = "#75c75f";
    ctx.beginPath();
    ctx.moveTo(0, 390);
    ctx.quadraticCurveTo(170, 330, 340, 390);
    ctx.quadraticCurveTo(570, 315, 960, 390);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#b65f35";
    ctx.fillRect(0, 438, width, 102);
    ctx.fillStyle = "#8e462b";
    ctx.fillRect(0, 438, width, 12);

    const flagX = 480 + this.displayPosition * 3;
    const leftBoundary = 180;
    const rightBoundary = 780;
    this.#boundary(leftBoundary, "P1");
    this.#boundary(rightBoundary, "P2");

    const playerOneX = 120 + this.displayPosition * 0.6;
    const playerTwoX = 840 + this.displayPosition * 0.6;
    const ropeY = 360 + Math.sin(performance.now() / 120) * this.vibration * 5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#63351f";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(playerOneX + 50, ropeY);
    ctx.quadraticCurveTo(flagX, ropeY + 12, playerTwoX - 50, ropeY);
    ctx.stroke();

    ctx.strokeStyle = "#e3ad73";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(playerOneX + 50, ropeY - 2);
    ctx.quadraticCurveTo(flagX, ropeY + 10, playerTwoX - 50, ropeY - 2);
    ctx.stroke();

    this.#character(playerOneX, 355, "#ff5b68", false);
    this.#character(playerTwoX, 355, "#23a9e1", true);
    this.#flag(flagX, ropeY);
  }

  #cloud(x, y, scale) {
    const ctx = this.context;
    ctx.beginPath();
    ctx.arc(x, y, 28 * scale, 0, Math.PI * 2);
    ctx.arc(x + 34 * scale, y - 12 * scale, 38 * scale, 0, Math.PI * 2);
    ctx.arc(x + 72 * scale, y, 30 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  #boundary(x, label) {
    const ctx = this.context;
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.fillRect(x - 4, 285, 8, 153);
    ctx.fillStyle = "#17223b";
    ctx.font = "800 18px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(label, x, 278);
  }

  #character(x, y, color, facingLeft) {
    const ctx = this.context;
    ctx.save();
    ctx.translate(x, y);
    if (facingLeft) ctx.scale(-1, 1);
    ctx.fillStyle = "#2f2f2f";
    ctx.beginPath();
    ctx.arc(0, -70, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffd0a4";
    ctx.beginPath();
    ctx.arc(0, -69, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-34, -43, 68, 90, 18);
    ctx.fill();
    ctx.strokeStyle = "#3a2c20";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(25, -17);
    ctx.lineTo(55, 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, 40);
    ctx.lineTo(-38, 86);
    ctx.moveTo(22, 40);
    ctx.lineTo(38, 86);
    ctx.stroke();
    ctx.restore();
  }

  #flag(x, y) {
    const ctx = this.context;
    ctx.strokeStyle = "#17223b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 95);
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 92);
    ctx.lineTo(x + 56, y - 75);
    ctx.lineTo(x + 4, y - 55);
    ctx.closePath();
    ctx.fill();
  }
}
