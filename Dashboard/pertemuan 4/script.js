function showTab(tabId) {
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    const buttons = document.querySelectorAll('.tab-button');
    buttons.forEach(button => {
        button.classList.remove('active');
    });

    document.getElementById(tabId).classList.add('active');
    const clickedButton = Array.from(buttons).find(button => button.getAttribute('onclick').includes(tabId));
    if (clickedButton) {
        clickedButton.classList.add('active');
    }
}

// Fungsi untuk menggambar sumbu X dan Y di tengah canvas
function drawFixedAxes(ctx, canvasWidth, canvasHeight) {
    const midX = canvasWidth / 2;
    const midY = canvasHeight / 2;

    ctx.strokeStyle = "#ccc"; // Warna abu-abu untuk sumbu
    ctx.lineWidth = 1;

    // Garis X
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(canvasWidth, midY);
    ctx.stroke();

    // Garis Y
    ctx.beginPath();
    ctx.moveTo(midX, 0);
    ctx.lineTo(midX, canvasHeight);
    ctx.stroke();

    // Panah untuk sumbu X
    ctx.beginPath();
    ctx.moveTo(canvasWidth, midY);
    ctx.lineTo(canvasWidth - 5, midY - 3);
    ctx.lineTo(canvasWidth - 5, midY + 3);
    ctx.fill();

    // Panah untuk sumbu Y
    ctx.beginPath();
    ctx.moveTo(midX, 0);
    ctx.lineTo(midX - 3, 5);
    ctx.lineTo(midX + 3, 5);
    ctx.fill();

    // Label untuk sumbu
    ctx.fillStyle = "#000";
    ctx.font = "12px Arial";
    ctx.fillText("X", canvasWidth - 15, midY + 15);
    ctx.fillText("Y", midX - 15, 15);
    ctx.fillText(`(0, 0)`, midX + 5, midY + 15); // Label titik asal (0,0)
}


// Lingkaran
function hitungLingkaran() {
    const canvas = document.getElementById("circleCanvas");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Gambar sumbu tetap di tengah
    drawFixedAxes(ctx, canvas.width, canvas.height);

    const xp = parseInt(document.getElementById("cxp").value);
    const yp = parseInt(document.getElementById("cyp").value);
    const r = parseInt(document.getElementById("cr").value);

    // Titik tengah canvas
    const midXCanvas = canvas.width / 2;
    const midYCanvas = canvas.height / 2;

    const tbody = document.querySelector("#tabelLingkaranHasil tbody");
    tbody.innerHTML = "";

    // Midpoint Circle Algorithm
    let x = 0;
    let y = r;
    let p = 1 - r;

    // Plot the first point (0, r) relative to the center of the circle,
    // then translate it to the canvas coordinate system where (0,0) is at midXCanvas, midYCanvas
    plotCirclePoints(ctx, x, y, xp, yp, tbody, midXCanvas, midYCanvas);

    while (x < y) {
        x++;
        if (p < 0) {
            p = p + 2 * x + 1;
        } else {
            y--;
            p = p + 2 * x + 1 - 2 * y;
        }
        plotCirclePoints(ctx, x, y, xp, yp, tbody, midXCanvas, midYCanvas);
    }

    // Draw the outline
    ctx.beginPath();
    // Offset lingkaran agar digambar relatif terhadap titik (0,0) di tengah canvas
    ctx.arc(xp + midXCanvas, midYCanvas - yp, r, 0, 2 * Math.PI); // yp dikurangi karena y-axis canvas terbalik
    ctx.strokeStyle = "blue";
    ctx.stroke();
}

function plotCirclePoints(ctx, x, y, xp, yp, tbody, midXCanvas, midYCanvas) {
    // Plot points using 8-way symmetry
    const points = [
        {x: x, y: y}, {x: -x, y: y}, {x: x, y: -y}, {x: -x, y: -y},
        {x: y, y: x}, {x: -y, y: x}, {x: y, y: -x}, {x: -y, y: -x}
    ];

    points.forEach(point => {
        // Transformasi koordinat:
        // 1. Titik relatif terhadap pusat lingkaran (point.x, point.y)
        // 2. Ditranslasikan ke pusat lingkaran yang diinput pengguna (xp, yp)
        // 3. Kemudian ditranslasikan ke sistem koordinat canvas,
        //    dimana (0,0) kartesius ada di (midXCanvas, midYCanvas)
        const plotX = point.x + xp + midXCanvas;
        const plotY = midYCanvas - (point.y + yp); // Y-axis canvas terbalik

        ctx.fillStyle = "red";
        ctx.beginPath();
        ctx.arc(plotX, plotY, 2.5, 0, 2 * Math.PI);
        ctx.fill();
    });

    // Add only the first quadrant points to the table
    // Koordinat yang ditampilkan di tabel adalah koordinat kartesius biasa,
    // bukan koordinat canvas
    const row = document.createElement("tr");
    row.innerHTML = `<td>${x + xp}</td><td>${y + yp}</td>`;
    tbody.appendChild(row);
}

// Elips
function hitungElips() {
    const canvas = document.getElementById("ellipseCanvas");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Gambar sumbu tetap di tengah
    drawFixedAxes(ctx, canvas.width, canvas.height);

    const xc = parseInt(document.getElementById("exc").value);
    const yc = parseInt(document.getElementById("eyc").value);
    const rx = parseInt(document.getElementById("erx").value);
    const ry = parseInt(document.getElementById("ery").value);

    // Titik tengah canvas
    const midXCanvas = canvas.width / 2;
    const midYCanvas = canvas.height / 2;

    const tbody = document.querySelector("#tabelElipsHasil tbody");
    tbody.innerHTML = "";

    // Midpoint Ellipse Algorithm

    // Region 1
    let x = 0;
    let y = ry;
    let p1 = (ry * ry) - (rx * rx * ry) + (0.25 * rx * rx);

    plotEllipsePoints(ctx, x, y, xc, yc, tbody, midXCanvas, midYCanvas);

    while ((2 * ry * ry * x) < (2 * rx * rx * y)) {
        x++;
        if (p1 < 0) {
            p1 = p1 + (2 * ry * ry * x) + (ry * ry);
        } else {
            y--;
            p1 = p1 + (2 * ry * ry * x) - (2 * rx * rx * y) + (ry * ry);
        }
        plotEllipsePoints(ctx, x, y, xc, yc, tbody, midXCanvas, midYCanvas);
    }

    // Region 2
    let p2 = (ry * ry * (x + 0.5) * (x + 0.5)) + (rx * rx * (y - 1) * (y - 1)) - (rx * rx * ry * ry);

    while (y > 0) {
        y--;
        if (p2 > 0) {
            p2 = p2 - (2 * rx * rx * y) + (rx * rx);
        } else {
            x++;
            p2 = p2 + (2 * ry * ry * x) - (2 * rx * rx * y) + (rx * rx);
        }
        plotEllipsePoints(ctx, x, y, xc, yc, tbody, midXCanvas, midYCanvas);
    }

    // Draw the outline
    ctx.beginPath();
    // Offset elips agar digambar relatif terhadap titik (0,0) di tengah canvas
    ctx.ellipse(xc + midXCanvas, midYCanvas - yc, rx, ry, 0, 0, 2 * Math.PI); // yc dikurangi karena y-axis canvas terbalik
    ctx.strokeStyle = "blue";
    ctx.stroke();
}

function plotEllipsePoints(ctx, x, y, xc, yc, tbody, midXCanvas, midYCanvas) {
    // Plot points using 4-way symmetry
    const points = [
        {x: x, y: y}, {x: -x, y: y}, {x: x, y: -y}, {x: -x, y: -y}
    ];

    points.forEach(point => {
        // Transformasi koordinat
        const plotX = point.x + xc + midXCanvas;
        const plotY = midYCanvas - (point.y + yc); // Y-axis canvas terbalik

        ctx.fillStyle = "red";
        ctx.beginPath();
        ctx.arc(plotX, plotY, 2.5, 0, 2 * Math.PI);
        ctx.fill();
    });

    // Add only the first quadrant points to the table
    const row = document.createElement("tr");
    row.innerHTML = `<td>${x + xc}</td><td>${y + yc}</td>`;
    tbody.appendChild(row);
}

// Initial load
document.addEventListener('DOMContentLoaded', () => {
    showTab('circle'); // Show circle tab by default
    hitungLingkaran(); // Draw initial circle
});