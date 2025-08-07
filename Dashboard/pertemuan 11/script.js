const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const zoomSlider = document.getElementById("zoomLevel");

function drawAliasedLine(scale = 5) {
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Grid (optional)
    for (let x = 0; x < width; x += scale) {
        for (let y = 0; y < height; y += scale) {
            ctx.strokeStyle = "#eee";
            ctx.strokeRect(x, y, scale, scale);
        }
    }

    // Gambar garis ALIAS (patah-patah)
    ctx.fillStyle = "black";
    for (let x = 0; x < 100; x++) {
        const y = x;
        ctx.fillRect(x * scale, y * scale / 2, scale, scale);
    }

    // Gambar garis ANTIALIAS di bawahnya
    for (let x = 0; x < 100; x++) {
        const y = x;
        const alpha = 0.5 + 0.5 * Math.sin(x / 10);
        ctx.fillStyle = `rgba(0,0,0,${alpha.toFixed(2)})`;
        ctx.fillRect(x * scale, height / 2 + y * scale / 2, scale, scale);
    }

    ctx.font = "14px sans-serif";
    ctx.fillStyle = "black";
    ctx.fillText("Aliased", 10, 20);
    ctx.fillText("Antialiased", 10, height / 2 + 20);
}

// Event handler
zoomSlider.addEventListener("input", () => {
    const scale = parseInt(zoomSlider.value);
    drawAliasedLine(scale);
});

// Initial render
drawAliasedLine(5);
