function gambarPiksel() {
    const w = parseInt(document.getElementById('width').value);
    const h = parseInt(document.getElementById('height').value);
    const canvas = document.getElementById('pixelCanvas');
    const ctx = canvas.getContext('2d');

    const pixelSize = Math.floor(canvas.width / w);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const r = Math.floor(Math.random() * 256);
            const g = Math.floor(Math.random() * 256);
            const b = Math.floor(Math.random() * 256);
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
        }
    }

    const totalPixel = w * h;
    const fileSizeBytes = totalPixel * 3;
    document.getElementById('outputInfo').innerHTML = `
        <p><strong>Total Piksel:</strong> ${w} x ${h} = ${totalPixel} piksel</p>
        <p><strong>Ukuran File (tanpa kompresi):</strong> ${fileSizeBytes} byte ≈ ${(fileSizeBytes / (1024 * 1024)).toFixed(2)} MB</p>
    `;
}

// Gambar otomatis saat pertama dibuka
gambarPiksel();
