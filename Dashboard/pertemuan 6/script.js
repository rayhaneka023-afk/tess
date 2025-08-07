const canvas = document.getElementById("fillCanvas");
const ctx = canvas.getContext("2d");
const statusMessage = document.getElementById("statusMessage");
const tbody = document.querySelector("#tabelFillHasil tbody");

let drawingMode = true; // true = menggambar batas, false = mode mengisi
let lastX, lastY; // Untuk menggambar garis
let fillCounter = 0; // Untuk membatasi jumlah piksel di tabel output

// --- Helper Functions for Color Conversion and Comparison ---

// Mengonversi HEX ke RGBA array [R, G, B, A]
function hexToRgbA(hex) {
    let c;
    if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
        c = hex.substring(1).split('');
        if (c.length === 3) {
            c = [c[0], c[0], c[1], c[1], c[2], c[2]];
        }
        c = '0x' + c.join('');
        return [(c >> 16) & 255, (c >> 8) & 255, c & 255, 255]; // A selalu 255 (solid)
    }
    // Jika hex tidak valid, return warna default (e.g., hitam)
    console.warn("Invalid HEX color:", hex);
    return [0, 0, 0, 255];
}

// Mendapatkan warna piksel pada koordinat (x, y) sebagai array [R, G, B, A]
function getPixelColor(x, y) {
    // Pastikan koordinat dalam batas canvas
    if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) {
        return [-1, -1, -1, -1]; // Mengembalikan nilai yang tidak mungkin cocok
    }
    const imageData = ctx.getImageData(x, y, 1, 1);
    return Array.from(imageData.data); // Konversi Uint8ClampedArray ke Array biasa
}

// Membandingkan dua array warna RGBA
function colorsMatch(color1, color2) {
    if (!color1 || !color2 || color1.length !== 4 || color2.length !== 4) return false;
    return color1[0] === color2[0] &&
           color1[1] === color2[1] &&
           color1[2] === color2[2] &&
           color1[3] === color2[3];
}

// --- Boundary-Fill Algorithm (Iteratif) ---
function boundaryFill(startX, startY, fillColorHex, borderColorHex) {
    const fillColor = hexToRgbA(fillColorHex);
    const borderColor = hexToRgbA(borderColorHex);
    const originalColor = getPixelColor(startX, startY); // Warna piksel awal yang akan diisi

    // Jika titik awal sudah sama dengan warna isi atau warna batas, tidak perlu mengisi
    if (colorsMatch(originalColor, fillColor) || colorsMatch(originalColor, borderColor)) {
        statusMessage.textContent = "Pewarnaan dibatalkan: Titik awal sudah diwarnai atau berada di batas.";
        return;
    }
    
    tbody.innerHTML = ""; // Bersihkan tabel hasil
    fillCounter = 0; // Reset counter untuk tabel

    // Menggunakan stack untuk implementasi iteratif (menghindari rekursi tak terbatas)
    const pixelStack = [{ x: startX, y: startY }];
    // Menggunakan Set untuk melacak piksel yang sudah diproses agar tidak mengulang
    const processedPixels = new Set(); 

    statusMessage.textContent = `Memulai pewarnaan dari (${startX}, ${startY}). Harap tunggu...`;

    // Loop selama ada piksel di dalam stack
    while (pixelStack.length > 0) {
        const { x, y } = pixelStack.pop(); // Ambil piksel dari stack

        // Buat key unik untuk piksel
        const pixelKey = `${x},${y}`;

        // Periksa apakah piksel sudah di luar batas atau sudah diproses
        if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height || processedPixels.has(pixelKey)) {
            continue;
        }

        // Tambahkan piksel ke Set yang sudah diproses
        processedPixels.add(pixelKey);

        const currentColor = getPixelColor(x, y);

        // Jika piksel saat ini adalah warna batas atau sudah diwarnai dengan fillColor, lewati
        if (colorsMatch(currentColor, borderColor) || colorsMatch(currentColor, fillColor)) {
            continue;
        }

        // Warnai piksel
        ctx.fillStyle = fillColorHex;
        ctx.fillRect(x, y, 1, 1); // Gambar 1x1 piksel

        // Tambahkan ke tabel output (hanya beberapa sampel awal)
        if (fillCounter < 20) { // Hanya menampilkan 20 piksel pertama di tabel
            const row = document.createElement("tr");
            row.innerHTML = `<td>${x}</td><td>${y}</td>`;
            tbody.appendChild(row);
        }
        fillCounter++;

        // Tambahkan tetangga ke stack (4-connected: atas, bawah, kiri, kanan)
        pixelStack.push({ x: x + 1, y: y });
        pixelStack.push({ x: x - 1, y: y });
        pixelStack.push({ x: x, y: y + 1 });
        pixelStack.push({ x: x, y: y - 1 });
    }
    statusMessage.textContent = `Pewarnaan selesai. Total ${fillCounter} piksel diwarnai.`;
}

// --- Event Listeners untuk Menggambar Batas ---

// Mouse Down: Mulai menggambar atau memulai fill
canvas.addEventListener('mousedown', (e) => {
    // Dapatkan posisi mouse relatif terhadap canvas
    const rect = canvas.getBoundingClientRect();
    const mouseX = Math.floor(e.clientX - rect.left);
    const mouseY = Math.floor(e.clientY - rect.top);

    if (drawingMode) {
        lastX = mouseX;
        lastY = mouseY;
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        canvas.addEventListener('mousemove', drawLine); // Mulai mendengarkan mousemove
    } else {
        // Mode mengisi: Panggil boundaryFill
        const borderColor = document.getElementById("borderColor").value;
        const fillColor = document.getElementById("fillColor").value;
        
        // Memanggil boundaryFill dengan sedikit delay agar UI sempat update status
        setTimeout(() => {
            boundaryFill(mouseX, mouseY, fillColor, borderColor);
        }, 10);
    }
});

// Mouse Up: Selesai menggambar
canvas.addEventListener('mouseup', () => {
    if (drawingMode) {
        canvas.removeEventListener('mousemove', drawLine); // Berhenti mendengarkan mousemove
        ctx.closePath();
    }
});

// Mouse Move: Menggambar garis (hanya dalam drawingMode)
function drawLine(e) {
    if (drawingMode) {
        const rect = canvas.getBoundingClientRect();
        const currentX = Math.floor(e.clientX - rect.left);
        const currentY = Math.floor(e.clientY - rect.top);
        
        ctx.lineTo(currentX, currentY); // Gambar garis ke posisi baru
        ctx.strokeStyle = document.getElementById("borderColor").value; // Ambil warna batas dari input
        ctx.lineWidth = 2; // Tebal garis
        ctx.lineCap = 'round'; // Ujung garis membulat
        ctx.stroke();
        
        lastX = currentX; // Update lastX, lastY
        lastY = currentY;
    }
}

// --- Kontrol UI ---

// Reset Canvas: Menghapus gambar, membersihkan tabel, dan kembali ke mode menggambar
function resetCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Hapus semua gambar di canvas
    tbody.innerHTML = ""; // Kosongkan tabel hasil
    drawingMode = true; // Set mode ke menggambar
    statusMessage.textContent = "Mode menggambar batas."; // Update status
    canvas.style.cursor = "crosshair"; // Ubah kursor
    fillCounter = 0; // Reset counter
}

// Start Fill: Mengubah mode ke pewarnaan
function startFill() {
    drawingMode = false; // Set mode ke mengisi
    statusMessage.textContent = "Mode pewarnaan. Klik di dalam area yang ingin diwarnai."; // Update status
    canvas.style.cursor = "pointer"; // Ubah kursor
}

// Inisialisasi: Panggil resetCanvas saat halaman dimuat
document.addEventListener('DOMContentLoaded', resetCanvas);