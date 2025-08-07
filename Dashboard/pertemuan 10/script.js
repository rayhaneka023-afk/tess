const canvas = document.getElementById("viewport");
const ctx = canvas.getContext("2d");

const xwmin = 50, xwmax = 300, ywmin = 50, ywmax = 300;

const INSIDE = 0, LEFT = 1, RIGHT = 2, BOTTOM = 4, TOP = 8;

function computeOutCode(x, y) {
    let code = INSIDE;
    if (x < xwmin) code |= LEFT;
    else if (x > xwmax) code |= RIGHT;
    if (y < ywmin) code |= BOTTOM;
    else if (y > ywmax) code |= TOP;
    return code;
}

function cohenSutherland(x1, y1, x2, y2) {
    let out1 = computeOutCode(x1, y1);
    let out2 = computeOutCode(x2, y2);
    let accept = false;
    let log = [];
    let formulas = [];

    while (true) {
        if (!(out1 | out2)) {
            accept = true;
            log.push("Kedua titik berada di dalam window.");
            break;
        } else if (out1 & out2) {
            log.push("Garis berada sepenuhnya di luar window.");
            break;
        } else {
            let x, y;
            let outCodeOut = out1 ? out1 : out2;
            let label = outCodeOut === out1 ? "Titik 1" : "Titik 2";

            if (outCodeOut & TOP) {
                y = ywmax;
                x = x1 + (x2 - x1) * (ywmax - y1) / (y2 - y1);
                log.push(`Potong atas (${label})`);
                formulas.push(`x = ${x1} + (${x2} - ${x1}) * (${ywmax} - ${y1}) / (${y2} - ${y1}) = ${x.toFixed(2)}<br>y = ${ywmax}`);
            } else if (outCodeOut & BOTTOM) {
                y = ywmin;
                x = x1 + (x2 - x1) * (ywmin - y1) / (y2 - y1);
                log.push(`Potong bawah (${label})`);
                formulas.push(`x = ${x1} + (${x2} - ${x1}) * (${ywmin} - ${y1}) / (${y2} - ${y1}) = ${x.toFixed(2)}<br>y = ${ywmin}`);
            } else if (outCodeOut & RIGHT) {
                x = xwmax;
                y = y1 + (y2 - y1) * (xwmax - x1) / (x2 - x1);
                log.push(`Potong kanan (${label})`);
                formulas.push(`y = ${y1} + (${y2} - ${y1}) * (${xwmax} - ${x1}) / (${x2 - x1}) = ${y.toFixed(2)}<br>x = ${xwmax}`);
            } else if (outCodeOut & LEFT) {
                x = xwmin;
                y = y1 + (y2 - y1) * (xwmin - x1) / (x2 - x1);
                log.push(`Potong kiri (${label})`);
                formulas.push(`y = ${y1} + (${y2} - ${y1}) * (${xwmin} - ${x1}) / (${x2 - x1}) = ${y.toFixed(2)}<br>x = ${xwmin}`);
            }

            if (outCodeOut === out1) {
                x1 = x; y1 = y; out1 = computeOutCode(x1, y1);
            } else {
                x2 = x; y2 = y; out2 = computeOutCode(x2, y2);
            }
        }
    }

    return accept ? { x1, y1, x2, y2, log, formulas } : null;
}

function draw() {
    let x1 = parseFloat(document.getElementById("x1").value);
    let y1 = parseFloat(document.getElementById("y1").value);
    let x2 = parseFloat(document.getElementById("x2").value);
    let y2 = parseFloat(document.getElementById("y2").value);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Gambar window
    ctx.strokeStyle = "red";
    ctx.strokeRect(xwmin, ywmin, xwmax - xwmin, ywmax - ywmin);

    // Garis asli
    ctx.strokeStyle = "gray";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const result = cohenSutherland(x1, y1, x2, y2);
    const output = document.getElementById("output");
    const formulaBox = document.getElementById("dynamic-formula");

    if (result) {
        ctx.strokeStyle = "green";
        ctx.beginPath();
        ctx.moveTo(result.x1, result.y1);
        ctx.lineTo(result.x2, result.y2);
        ctx.stroke();

        output.innerHTML = `<h2>Hasil Clipping:</h2>
        <p>Garis: (${result.x1.toFixed(2)}, ${result.y1.toFixed(2)}) ke (${result.x2.toFixed(2)}, ${result.y2.toFixed(2)})</p>
        <h3>Langkah:</h3>
        <ul>${result.log.map(line => `<li>${line}</li>`).join('')}</ul>`;

        formulaBox.innerHTML = `
        <h2>Perhitungan Rumus Dinamis:</h2>
        <ol>${result.formulas.map(f => `<li>${f}</li>`).join('')}</ol>
        `;
    } else {
        output.innerHTML = `<h2>Garis Tidak Ditampilkan</h2><p>Garis sepenuhnya di luar window.</p>`;
        formulaBox.innerHTML = "";
    }
}
