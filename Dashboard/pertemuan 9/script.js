const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const width = canvas.width;
const height = canvas.height;
const scale = 40;
const centerX = width / 2;
const centerY = height / 2;

// Bentuk awal: persegi
const originalShape = [
  { x: 1, y: 1 },
  { x: 3, y: 1 },
  { x: 3, y: 3 },
  { x: 1, y: 3 }
];
let currentShape = JSON.parse(JSON.stringify(originalShape));

// Gambar sistem koordinat
function drawAxes() {
  ctx.strokeStyle = "#bbb";
  ctx.lineWidth = 1;

  // Horizontal lines
  for (let y = -5; y <= 5; y++) {
    ctx.beginPath();
    ctx.moveTo(0, centerY - y * scale);
    ctx.lineTo(width, centerY - y * scale);
    ctx.stroke();
  }

  // Vertical lines
  for (let x = -8; x <= 8; x++) {
    ctx.beginPath();
    ctx.moveTo(centerX + x * scale, 0);
    ctx.lineTo(centerX + x * scale, height);
    ctx.stroke();
  }

  // X axis
  ctx.strokeStyle = "#000";
  ctx.beginPath();
  ctx.moveTo(0, centerY);
  ctx.lineTo(width, centerY);
  ctx.stroke();

  // Y axis
  ctx.beginPath();
  ctx.moveTo(centerX, 0);
  ctx.lineTo(centerX, height);
  ctx.stroke();
}

// Konversi koordinat dunia ke kanvas
function toCanvas(p) {
  return {
    x: centerX + p.x * scale,
    y: centerY - p.y * scale
  };
}

// Gambar bentuk
function drawShape(shape, color = "red") {
  ctx.beginPath();
  const start = toCanvas(shape[0]);
  ctx.moveTo(start.x, start.y);
  for (let i = 1; i < shape.length; i++) {
    const pt = toCanvas(shape[i]);
    ctx.lineTo(pt.x, pt.y);
  }
  ctx.closePath();
  ctx.fillStyle = "rgba(220, 38, 38, 0.3)";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.stroke();
}

// Transformasi dasar
function reflectX() {
  const before = currentShape.map(p => ({ ...p }));
  const after = currentShape.map(p => ({ x: p.x, y: -p.y }));
  currentShape = after;
  render();
  logTransform(
    "Refleksi Sumbu X",
    "x' = x\ny' = -y",
    before, after
  );
}


function reflectY() {
  const before = currentShape.map(p => ({ ...p }));
  const after = currentShape.map(p => ({ x: -p.x, y: p.y }));
  currentShape = after;
  render();
  logTransform(
    "Refleksi Sumbu Y",
    "x' = -x\ny' = y",
    before, after
  );
}


function rotate180() {
  const before = currentShape.map(p => ({ ...p }));
  const after = currentShape.map(p => ({ x: -p.x, y: -p.y }));
  currentShape = after;
  render();
  logTransform(
    "Rotasi 180°",
    "x' = -x\ny' = -y",
    before, after
  );
}


function applyShear() {
  const shy = parseFloat(document.getElementById("shearSlider").value);
  document.getElementById("shearValue").textContent = shy.toFixed(1);
  const before = originalShape.map(p => ({ ...p }));
  const after = before.map(p => ({ x: p.x, y: p.y + shy * p.x }));
  currentShape = after;
  render();
  logTransform(
    `Shear X (shy = ${shy})`,
    "x' = x\ny' = y + shy * x",
    before, after
  );
}

function resetShape() {
  currentShape = JSON.parse(JSON.stringify(originalShape));
  document.getElementById("shearSlider").value = 0;
  document.getElementById("shearValue").textContent = "0";
  document.getElementById("logBox").textContent = "(Belum ada transformasi)";
  render();
}


// Render semua
function render() {
  ctx.clearRect(0, 0, width, height);
  drawAxes();
  drawShape(currentShape);
}
function logTransform(name, formula, before, after) {
  const logBox = document.getElementById("logBox");
  let text = `=== ${name} ===\n${formula}\n\n`;

  for (let i = 0; i < before.length; i++) {
    const a = before[i];
    const b = after[i];
    text += `Titik ${i + 1}: (${a.x}, ${a.y}) → (${b.x.toFixed(2)}, ${b.y.toFixed(2)})\n`;
  }

  logBox.textContent = text;
}

// Inisialisasi
resetShape();
