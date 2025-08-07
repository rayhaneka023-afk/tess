const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const unit = 20; // ukuran 1 unit dalam piksel
const originX = canvas.width / 2;
const originY = canvas.height / 2;

function toCanvasCoords(x, y) {
  return {
    x: originX + x * unit,
    y: originY - y * unit
  };
}

function drawGrid() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#ddd";
  ctx.lineWidth = 1;

  // Garis vertikal
  for (let x = 0; x <= canvas.width; x += unit) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Garis horizontal
  for (let y = 0; y <= canvas.height; y += unit) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawAxis() {
  ctx.strokeStyle = "black";
  ctx.lineWidth = 2;

  // Sumbu X
  ctx.beginPath();
  ctx.moveTo(0, originY);
  ctx.lineTo(canvas.width, originY);
  ctx.stroke();

  // Panah X
  ctx.beginPath();
  ctx.moveTo(canvas.width - 10, originY - 5);
  ctx.lineTo(canvas.width, originY);
  ctx.lineTo(canvas.width - 10, originY + 5);
  ctx.stroke();

  // Sumbu Y
  ctx.beginPath();
  ctx.moveTo(originX, 0);
  ctx.lineTo(originX, canvas.height);
  ctx.stroke();

  // Panah Y
  ctx.beginPath();
  ctx.moveTo(originX - 5, 10);
  ctx.lineTo(originX, 0);
  ctx.lineTo(originX + 5, 10);
  ctx.stroke();
}

function gambarGaris() {
  drawGrid();
  drawAxis();

  const x1 = parseInt(document.getElementById("x1").value);
  const y1 = parseInt(document.getElementById("y1").value);
  const x2 = parseInt(document.getElementById("x2").value);
  const y2 = parseInt(document.getElementById("y2").value);

  const m = (y2 - y1) / (x2 - x1);
  let x = x1;
  const N = x2 - x1 + 1;
  const tbody = document.querySelector("#tabelHasil tbody");
  tbody.innerHTML = "";

  ctx.fillStyle = "blue";

  for (let i = 0; i < N; i++) {
    const y = m * (x - x1) + y1;
    const yRound = Math.round(y);
    const pos = toCanvasCoords(x, yRound);

    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 3, 0, 2 * Math.PI);
    ctx.fill();

    const row = document.createElement("tr");
    row.innerHTML = `<td>${i + 1}</td><td>${x}</td><td>${yRound}</td>`;
    tbody.appendChild(row);

    x++;
  }
}


function gambarPoligon() {
  drawGrid();
  drawAxis();

  const titik = [
    [3, 3], [7, 2], [10, 5], [5, 8], [3, 3]
  ];

  ctx.beginPath();
  let awal = toCanvasCoords(titik[0][0], titik[0][1]);
  ctx.moveTo(awal.x, awal.y);

  for (let i = 1; i < titik.length; i++) {
    const { x, y } = toCanvasCoords(titik[i][0], titik[i][1]);
    ctx.lineTo(x, y);
  }

  ctx.strokeStyle = "green";
  ctx.stroke();

  ctx.fillStyle = "red";
  titik.forEach(([x, y]) => {
    const pos = toCanvasCoords(x, y);
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 3, 0, 2 * Math.PI);
    ctx.fill();
  });

  const tbody = document.querySelector("#tabelHasil tbody");
  tbody.innerHTML = titik.map((t, i) =>
    `<tr><td>${i + 1}</td><td>${t[0]}</td><td>${t[1]}</td></tr>`
  ).join('');
}



// Gambar grid & axis saat halaman pertama dibuka
drawGrid();
drawAxis();
