const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let xOrang = -100;
let v = 1;
let textX = 10, textY = 10;
let alpha = 0;
let increasing = true;
let isPaused = false;
let textColor = getRandomColor();
let speed = 10;
let scale = 1;
let rotation = 0;

const fullBgImage = new Image();
fullBgImage.src = "contoh.jpg";

document.getElementById("speedSlider").oninput = (e) => speed = parseInt(e.target.value);
document.getElementById("scaleSlider").oninput = (e) => scale = parseInt(e.target.value) / 100;
document.getElementById("rotateSlider").oninput = (e) => rotation = parseInt(e.target.value);

function getRandomColor() {
  return `rgba(${rand255()}, ${rand255()}, ${rand255()},`;
}
function rand255() {
  return Math.floor(Math.random() * 255);
}

function drawText() {
  ctx.font = "30px Comic Sans MS";
  ctx.fillStyle = `${textColor} ${alpha / 255})`;
  ctx.fillText("Rayhan Eka", 20 + textX, 50 + textY);
}

function drawPerson(x, y) {
  ctx.save();
  ctx.translate(x + 46, y + 50);
  ctx.scale(scale, scale);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-46, -50);

  ctx.lineWidth = 3;
  ctx.strokeStyle = "black";
  ctx.fillStyle = "blck";

  ctx.beginPath();
  ctx.arc(46, 20, 10, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(46, 30);
  ctx.lineTo(46, 70);
  ctx.lineTo(26, 100);
  ctx.moveTo(46, 70);
  ctx.lineTo(66, 100);
  ctx.moveTo(46, 40);
  ctx.lineTo(30, 60);
  ctx.moveTo(46, 40);
  ctx.lineTo(60, 60);
  ctx.stroke();

  ctx.restore();
}

function animate() {
  if (!isPaused) {
    ctx.drawImage(fullBgImage, 0, 0, canvas.width, canvas.height);

    alpha += increasing ? 5 : -5;
    if (alpha >= 240) increasing = false;
    if (alpha <= 15) increasing = true;

    textX = Math.random() * 10;
    textY = Math.random() * 10;
    drawText();

    drawPerson(xOrang, 100);

    xOrang += speed;
    v = v === 1 ? 2 : 1;
    if (xOrang > canvas.width) xOrang = -100;
  }
  requestAnimationFrame(animate);
}

function togglePause() {
  isPaused = !isPaused;
}

function resetPosition() {
  xOrang = -100;
}

function changeTextColor() {
  textColor = getRandomColor();
}

animate();
