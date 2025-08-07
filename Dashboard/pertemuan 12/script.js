const canvas = document.getElementById("canvas3d");
const ctx = canvas.getContext("2d");

// Titik-titik kubus 3D
const points = [
  [-1, -1, -1], [1, -1, -1],
  [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1],
  [1, 1, 1], [-1, 1, 1]
];

// Sisi-sisi (edges)
const edges = [
  [0,1],[1,2],[2,3],[3,0],
  [4,5],[5,6],[6,7],[7,4],
  [0,4],[1,5],[2,6],[3,7]
];

let transformed = [];

function rotateAndTransform(point, rx, ry, rz, scale, tx, ty, tz) {
  // Skalasi dan translasi
  let x = point[0] * scale + tx;
  let y = point[1] * scale + ty;
  let z = point[2] * scale + tz;

  // Rotasi X
  let cosX = Math.cos(rx), sinX = Math.sin(rx);
  let y1 = y * cosX - z * sinX;
  let z1 = y * sinX + z * cosX;

  // Rotasi Y
  let cosY = Math.cos(ry), sinY = Math.sin(ry);
  let x1 = x * cosY + z1 * sinY;
  let z2 = -x * sinY + z1 * cosY;

  // Rotasi Z
  let cosZ = Math.cos(rz), sinZ = Math.sin(rz);
  let x2 = x1 * cosZ - y1 * sinZ;
  let y2 = x1 * sinZ + y1 * cosZ;

  return [x2, y2, z2];
}

function project([x, y, z]) {
  const fov = 300;
  const scale = fov / (z + 5);
  return [x * scale + canvas.width / 2, y * scale + canvas.height / 2];
}

function render3D() {
  const rx = parseFloat(document.getElementById("rotX").value) * Math.PI / 180;
  const ry = parseFloat(document.getElementById("rotY").value) * Math.PI / 180;
  const rz = parseFloat(document.getElementById("rotZ").value) * Math.PI / 180;
  const tx = parseFloat(document.getElementById("transX").value);
  const ty = parseFloat(document.getElementById("transY").value);
  const tz = parseFloat(document.getElementById("transZ").value);
  const scale = parseFloat(document.getElementById("scale3d").value);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  transformed = points.map(p => project(rotateAndTransform(p, rx, ry, rz, scale, tx, ty, tz)));

  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;

  for (let [a, b] of edges) {
    const [x1, y1] = transformed[a];
    const [x2, y2] = transformed[b];
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Gambar titik
  ctx.fillStyle = "red";
  for (let [x, y] of transformed) {
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fill();
  }
}

// Hover untuk info titik
canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const info = document.getElementById("hoverInfo");
  let found = false;

  for (let i = 0; i < transformed.length; i++) {
    const [x, y] = transformed[i];
    if (Math.hypot(mx - x, my - y) < 6) {
      info.innerHTML = `<strong>Titik ${i}:</strong> (${points[i].join(", ")})`;
      found = true;
      break;
    }
  }

  if (!found) {
    info.innerHTML = "<strong>Info:</strong> Arahkan kursor ke titik.";
  }
});

// Gambar awal
render3D();
