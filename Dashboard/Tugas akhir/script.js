document.addEventListener('DOMContentLoaded', () => {
    const pieCanvas = document.getElementById('salesChart');
    const pieCtx = pieCanvas.getContext('2d');
    const barCanvas = document.getElementById('barChart');
    const barCtx = barCanvas.getContext('2d');

    const productLegendContainer = document.querySelector('.legend');
    const barLegendContainer = document.querySelector('.bar-legend');
    const productInputFieldsContainer = document.getElementById('input-fields');
    const trendInputFieldsContainer = document.getElementById('trend-input-fields');
    const updateButton = document.getElementById('updateChart');
    const dailyViewButton = document.getElementById('dailyView');
    const weeklyViewButton = document.getElementById('weeklyView');

    let productSalesData = [
        { item: 'Kopi Kapal Api', sales: 300, color: '#FF6384' },
        { item: 'Kopi Good Day', sales: 200, color: '#36A2EB' },
        { item: 'Kopi ABC', sales: 150, color: '#FFCE56' },
        { item: 'Kopi Luwak', sales: 100, color: '#4BC0C0' },
        { item: 'Kopi Indocafe', sales: 250, color: '#9966FF' }
    ];

    let dailySalesTrendData = [
        { label: 'Senin', sales: 120 },
        { label: 'Selasa', sales: 150 },
        { label: 'Rabu', sales: 100 },
        { label: 'Kamis', sales: 180 },
        { label: 'Jumat', sales: 200 },
        { label: 'Sabtu', sales: 250 },
        { label: 'Minggu', sales: 130 }
    ];

    let weeklySalesTrendData = [
        { label: 'Minggu 1', sales: 800 },
        { label: 'Minggu 2', sales: 950 },
        { label: 'Minggu 3', sales: 700 },
        { label: 'Minggu 4', sales: 1100 }
    ];

    let currentView = 'daily';

    function setupCanvasDPI(canvas, ctx) {
        const dpi = window.devicePixelRatio || 1;
        const styleWidth = +getComputedStyle(canvas).getPropertyValue("width").slice(0, -2);
        const styleHeight = +getComputedStyle(canvas).getPropertyValue("height").slice(0, -2);
        canvas.width = styleWidth * dpi;
        canvas.height = styleHeight * dpi;
        ctx.scale(dpi, dpi);
    }

    function drawPieChart() {
        pieCtx.clearRect(0, 0, pieCanvas.width, pieCanvas.height);
        setupCanvasDPI(pieCanvas, pieCtx);
        productLegendContainer.innerHTML = '';

        const total = productSalesData.reduce((s, d) => s + d.sales, 0);
        let angle = 0;
        const cx = pieCanvas.offsetWidth / 2;
        const cy = pieCanvas.offsetHeight / 2;
        const r = Math.min(cx, cy) * 0.8;

        pieCtx.shadowColor = "rgba(0, 0, 0, 0.15)";
        pieCtx.shadowBlur = 10;

        productSalesData.forEach(data => {
            const slice = (data.sales / total) * 2 * Math.PI;
            pieCtx.beginPath();
            pieCtx.moveTo(cx, cy);
            pieCtx.arc(cx, cy, r, angle, angle + slice);
            pieCtx.closePath();
            pieCtx.fillStyle = data.color;
            pieCtx.fill();

            const mid = angle + slice / 2;
            pieCtx.fillStyle = "#fff";
            pieCtx.font = "bold 14px Arial";
            pieCtx.textAlign = "center";
            pieCtx.textBaseline = "middle";
            pieCtx.fillText(`${((data.sales / total) * 100).toFixed(1)}%`, cx + Math.cos(mid) * r / 1.5, cy + Math.sin(mid) * r / 1.5);
            angle += slice;

            const legendItem = document.createElement('div');
            legendItem.className = 'legend-item';
            legendItem.innerHTML = `<span class="legend-color" style="background:${data.color}"></span><span class="legend-label">${data.item} (${data.sales})</span>`;
            productLegendContainer.appendChild(legendItem);
        });
    }

    function drawBarChart() {
        barCtx.clearRect(0, 0, barCanvas.width, barCanvas.height);
        setupCanvasDPI(barCanvas, barCtx);
        barLegendContainer.innerHTML = '';

        const data = currentView === 'daily' ? dailySalesTrendData : weeklySalesTrendData;
        const padding = 40;
        const chartW = barCanvas.offsetWidth - 2 * padding;
        const chartH = barCanvas.offsetHeight - 2 * padding;
        const max = Math.max(...data.map(d => d.sales));
        const barW = chartW / data.length * 0.6;
        const spacing = chartW / data.length * 0.4;

        barCtx.beginPath();
        barCtx.moveTo(padding, padding + chartH);
        barCtx.lineTo(padding + chartW, padding + chartH);
        barCtx.moveTo(padding, padding + chartH);
        barCtx.lineTo(padding, padding);
        barCtx.strokeStyle = "#ddd";
        barCtx.lineWidth = 1;
        barCtx.stroke();

        data.forEach((d, i) => {
            const h = (d.sales / max) * chartH;
            const x = padding + i * (barW + spacing);
            const y = padding + chartH - h;

            const grad = barCtx.createLinearGradient(0, y, 0, y + h);
            grad.addColorStop(0, '#4facfe');
            grad.addColorStop(1, '#00f2fe');
            barCtx.fillStyle = grad;

            barCtx.beginPath();
            barCtx.moveTo(x, y + h);
            barCtx.lineTo(x, y + 6);
            barCtx.quadraticCurveTo(x, y, x + 6, y);
            barCtx.lineTo(x + barW - 6, y);
            barCtx.quadraticCurveTo(x + barW, y, x + barW, y + 6);
            barCtx.lineTo(x + barW, y + h);
            barCtx.closePath();
            barCtx.fill();

            barCtx.fillStyle = "#333";
            barCtx.font = "12px Arial";
            barCtx.textAlign = "center";
            barCtx.fillText(d.sales, x + barW / 2, y - 5);

            barCtx.fillStyle = "#555";
            barCtx.fillText(d.label, x + barW / 2, padding + chartH + 10);
        });

        barLegendContainer.textContent = currentView === 'daily' ? 'Jumlah Penjualan Harian' : 'Jumlah Penjualan Mingguan';
    }

    function generateProductInputFields() {
        productInputFieldsContainer.innerHTML = '';
        productSalesData.forEach((data, i) => {
            productInputFieldsContainer.innerHTML += `
                <div class="input-field-group">
                    <label for="product-${i}">${data.item}:</label>
                    <input type="number" id="product-${i}" value="${data.sales}" min="0" />
                </div>`;
        });
    }

    function generateTrendInputFields() {
        const data = currentView === 'daily' ? dailySalesTrendData : weeklySalesTrendData;
        trendInputFieldsContainer.innerHTML = '';
        data.forEach((d, i) => {
            trendInputFieldsContainer.innerHTML += `
                <div class="input-field-group">
                    <label for="trend-${i}">${d.label}:</label>
                    <input type="number" id="trend-${i}" value="${d.sales}" min="0" />
                </div>`;
        });
    }

    function updateAllSalesDataFromInputs() {
        productSalesData.forEach((d, i) => {
            d.sales = parseInt(document.getElementById(`product-${i}`).value) || 0;
        });

        const data = currentView === 'daily' ? dailySalesTrendData : weeklySalesTrendData;
        data.forEach((d, i) => {
            d.sales = parseInt(document.getElementById(`trend-${i}`).value) || 0;
        });

        drawPieChart();
        drawBarChart();
    }

    dailyViewButton.onclick = () => {
        currentView = 'daily';
        dailyViewButton.classList.add('active');
        weeklyViewButton.classList.remove('active');
        generateTrendInputFields();
        drawBarChart();
    };

    weeklyViewButton.onclick = () => {
        currentView = 'weekly';
        weeklyViewButton.classList.add('active');
        dailyViewButton.classList.remove('active');
        generateTrendInputFields();
        drawBarChart();
    };

    updateButton.onclick = updateAllSalesDataFromInputs;

    drawPieChart();
    drawBarChart();
    generateProductInputFields();
    generateTrendInputFields();
})