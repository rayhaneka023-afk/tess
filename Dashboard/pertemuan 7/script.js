const canvas = document.getElementById('canvas3D');
const ctx = canvas.getContext('2d');
const descBox = document.getElementById('deskripsi');

const rotateXInput = document.getElementById('rotateX');
const rotateYInput = document.getElementById('rotateY');
const rotateZInput = document.getElementById('rotateZ');

// Titik awal kubus (8 titik)
const points = [
  [-1, -1, -1], [1, -1, -1],
  [1, 1, -1],  [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1],
  [1, 1, 1],   [-1, 1, 1]
];

// Sisi-sisi (pasangan indeks titik)
const edges = [
  [0,1],[1,2],[2,3],[3,0],
  [4,5],[5,6],[6,7],[7,4],
  [0,4],[1,5],[2,6],[3,7]
];

function degToRad(deg) {
  return deg * Math.PI / 180;
}

function rotate(point, rx, ry, rz) {
  let [x, y, z] = point;

  // Rotasi X
  let cosX = Math.cos(rx), sinX = Math.sin(rx);
  [y, z] = [y * cosX - z * sinX, y * sinX + z * cosX];

  // Rotasi Y
  let cosY = Math.cos(ry), sinY = Math.sin(ry);
  [x, z] = [x * cosY + z * sinY, -x * sinY + z * cosY];

  // Rotasi Z
  let cosZ = Math.cos(rz), sinZ = Math.sin(rz);
  [x, y] = [x * cosZ - y * sinZ, x * sinZ + y * cosZ];

  return [x, y, z];
}

function project([x, y, z]) {
  const scale = 100 / (z + 5); // perspektif sederhana
  return [x * scale + canvas.width/2, -y * scale + canvas.height/2];
}

function drawScene() {
  const rx = degToRad(parseFloat(rotateXInput.value));
  const ry = degToRad(parseFloat(rotateYInput.value));
  const rz = degToRad(parseFloat(rotateZInput.value));

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const rotatedPoints = points.map(p => rotate(p, rx, ry, rz));
  const projected = rotatedPoints.map(project);

  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;

  for (const [a, b] of edges) {
    const [x1, y1] = projected[a];
    const [x2, y2] = projected[b];
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  updateDescription(rx, ry, rz);
}

function updateDescription(rx, ry, rz) {
  const degX = (rx * 180 / Math.PI).toFixed(1);
  const degY = (ry * 180 / Math.PI).toFixed(1);
  const degZ = (rz * 180 / Math.PI).toFixed(1);

  descBox.innerHTML = `
    <b>Perhitungan Proyeksi (dinamis)</b><br>
    Sudut rotasi:<br>
    ➤ X: ${degX}° &nbsp;&nbsp;
    ➤ Y: ${degY}° &nbsp;&nbsp;
    ➤ Z: ${degZ}°<br><br>
    Matriks rotasi secara berturut-turut digunakan:<br>
    <code>
    R<sub>x</sub> = 
    [[1, 0, 0],
     [0, cos(${degX}), -sin(${degX})],
     [0, sin(${degX}), cos(${degX})]]
    </code><br><br>
    <code>
    R<sub>y</sub> = 
    [[cos(${degY}), 0, sin(${degY})],
     [0, 1, 0],
     [-sin(${degY}), 0, cos(${degY})]]
    </code><br><br>
    <code>
    R<sub>z</sub> = 
    [[cos(${degZ}), -sin(${degZ}), 0],
     [sin(${degZ}), cos(${degZ}), 0],
     [0, 0, 1]]
    </code>
  `;
}

[rotateXInput, rotateYInput, rotateZInput].forEach(input => {
  input.addEventListener('input', drawScene);
});

drawScene();
