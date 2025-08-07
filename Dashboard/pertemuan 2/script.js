function updateColor() {
  let r = parseInt(document.getElementById('r').value);
  let g = parseInt(document.getElementById('g').value);
  let b = parseInt(document.getElementById('b').value);

  document.getElementById('rVal').textContent = r;
  document.getElementById('gVal').textContent = g;
  document.getElementById('bVal').textContent = b;

  convertRGBtoHSV(r, g, b);
  displayFormula(r, g, b);

}

function convertRGBtoHSV(r, g, b) {
  let rPrime = r / 255;
  let gPrime = g / 255;
  let bPrime = b / 255;

  let cMax = Math.max(rPrime, gPrime, bPrime);
  let cMin = Math.min(rPrime, gPrime, bPrime);
  let delta = cMax - cMin;

  let h = 0;
  if (delta === 0) h = 0;
  else if (cMax === rPrime) h = 60 * (((gPrime - bPrime) / delta) % 6);
  else if (cMax === gPrime) h = 60 * (((bPrime - rPrime) / delta) + 2);
  else if (cMax === bPrime) h = 60 * (((rPrime - gPrime) / delta) + 4);

  if (h < 0) h += 360;

  let s = (cMax === 0) ? 0 : delta / cMax;
  let v = cMax;

  h = h.toFixed(2);
  s = (s * 100).toFixed(2);
  v = (v * 100).toFixed(2);

  document.getElementById('output').innerHTML = `
    <p><strong>HSV:</strong></p>
    <p>H: ${h}°</p>
    <p>S: ${s}%</p>
    <p>V: ${v}%</p>
  `;

  document.getElementById('colorPreview').style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
}

function displayFormula(r, g, b) {
  const formulaDiv = document.getElementById('formulaOutput');
  let result = `Rumus Warna Titik Berdasarkan Input RGB:\n`;

  for (let i = 0; i < 3; i++) {
    const red   = Math.abs(Math.sin((r + i) * 0.05) * 255);
    const green = Math.abs(Math.sin((g + i) * 0.05 + 2) * 255);
    const blue  = Math.abs(Math.sin((b + i) * 0.05 + 4) * 255);

    result += `
Titik ke-${i}:
  Red   = |sin((${r} + ${i}) × 0.05)| × 255 = ${red.toFixed(2)}
  Green = |sin((${g} + ${i}) × 0.05 + 2)| × 255 = ${green.toFixed(2)}
  Blue  = |sin((${b} + ${i}) × 0.05 + 4)| × 255 = ${blue.toFixed(2)}\n`;
  }

  formulaDiv.textContent = result.trim();
}


// Jalankan saat halaman pertama kali dimuat
window.onload = updateColor;
