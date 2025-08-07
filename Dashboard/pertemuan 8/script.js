// Get references to HTML elements
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d'); // Get 2D rendering context

// Input elements
const pointAInput = document.getElementById('pointA');
const pointBInput = document.getElementById('pointB');
const pointCInput = document.getElementById('pointC');
const translateXInput = document.getElementById('translateX');
const translateYInput = document.getElementById('translateY');
const rotationAngleInput = document.getElementById('rotationAngle');
const pivotXInput = document.getElementById('pivotX');
const pivotYInput = document.getElementById('pivotY');

// Button elements
const drawOriginalBtn = document.getElementById('drawOriginalBtn');
const translateBtn = document.getElementById('translateBtn');
const rotateBtn = document.getElementById('rotateBtn');
const resetBtn = document.getElementById('resetBtn');

// Message box element for user feedback
const messageBox = document.getElementById('messageBox');

// Arrays to store triangle points
let originalPoints = []; // Stores the initial, untransformed points
let currentPoints = [];  // Stores the points after any transformation (translation/rotation) has been applied

/**
 * Displays a temporary message overlay on the canvas.
 * @param {string} message - The text message to display.
 * @param {number} duration - The duration in milliseconds for which the message is displayed. Default is 3000ms.
 */
function showMessage(message, duration = 3000) {
    messageBox.textContent = message; // Set message text
    messageBox.classList.add('visible'); // Make the message box visible
    setTimeout(() => {
        messageBox.classList.remove('visible'); // Hide the message box after the specified duration
    }, duration);
}

/**
 * Converts Cartesian coordinates (mathematical X,Y with origin at center, Y-axis up)
 * to Canvas coordinates (origin at top-left, Y-axis down).
 * This is crucial for drawing accurately on the HTML canvas.
 * @param {number} x - The x-coordinate in Cartesian system.
 * @param {number} y - The y-coordinate in Cartesian system.
 * @returns {{x: number, y: number}} - The converted coordinates suitable for canvas drawing.
 */
function toCanvasCoords(x, y) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    return {
        x: centerX + x, // Add x to center for horizontal positioning
        y: centerY - y  // Subtract y from center for vertical positioning (canvas Y increases downwards)
    };
}

/**
 * Draws a triangle on the canvas using the given points, color, and an optional label.
 * @param {Array<Object>} points - An array of point objects, e.g., [{x: 10, y: 20}, ...].
 * @param {string} color - The fill color for the triangle (e.g., 'red', 'rgba(0, 0, 255, 0.5)').
 * @param {string} label - Optional: 'original' or 'transformed' to add corresponding point labels (A,B,C or A',B',C').
 */
function drawTriangle(points, color, label = '') {
    if (points.length < 3) {
        console.error("Cannot draw a triangle with less than 3 points.");
        return;
    }

    ctx.beginPath(); // Start a new drawing path
    // Move to the first point after converting to canvas coordinates
    const p1Canvas = toCanvasCoords(points[0].x, points[0].y);
    ctx.moveTo(p1Canvas.x, p1Canvas.y);

    // Draw lines to the subsequent points
    for (let i = 1; i < points.length; i++) {
        const pCanvas = toCanvasCoords(points[i].x, points[i].y);
        ctx.lineTo(pCanvas.x, pCanvas.y);
    }
    ctx.closePath(); // Close the path to form a complete triangle

    ctx.fillStyle = color; // Set the fill color
    ctx.fill(); // Fill the triangle
    ctx.strokeStyle = '#333'; // Set the stroke (border) color
    ctx.lineWidth = 2; // Set the stroke width
    ctx.stroke(); // Draw the triangle border

    // Draw labels for each point if a label type is specified
    ctx.fillStyle = '#000'; // Text color for labels
    ctx.font = '12px Arial'; // Font style for labels

    if (label === 'original') {
        ctx.fillText('A', p1Canvas.x + 5, p1Canvas.y - 5);
        ctx.fillText('B', toCanvasCoords(points[1].x, points[1].y).x + 5, toCanvasCoords(points[1].x, points[1].y).y - 5);
        ctx.fillText('C', toCanvasCoords(points[2].x, points[2].y).x + 5, toCanvasCoords(points[2].x, points[2].y).y - 5);
    } else if (label === 'transformed') {
        ctx.fillText('A\'', p1Canvas.x + 5, p1Canvas.y - 5); // Use prime notation for transformed points
        ctx.fillText('B\'', toCanvasCoords(points[1].x, points[1].y).x + 5, toCanvasCoords(points[1].x, points[1].y).y - 5);
        ctx.fillText('C\'', toCanvasCoords(points[2].x, points[2].y).x + 5, toCanvasCoords(points[2].x, points[2].y).y - 5);
    }
}

/**
 * Draws the Cartesian coordinate system (grid lines and axes) on the canvas.
 * This function clears the canvas before drawing.
 */
function drawCoordinateSystem() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear the entire canvas

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const gridSize = 20; // Defines the size of each grid square

    // Draw grid lines
    ctx.strokeStyle = '#e2e8f0'; // Light gray for grid lines
    ctx.lineWidth = 0.5;

    // Draw horizontal grid lines
    for (let i = 0; i <= canvas.height; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }
    // Draw vertical grid lines
    for (let i = 0; i <= canvas.width; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }

    // Draw X and Y axes
    ctx.strokeStyle = '#64748b'; // Darker gray for axes
    ctx.lineWidth = 1.5;

    // Draw X-axis
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(canvas.width, centerY);
    ctx.stroke();

    // Draw Y-axis
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, canvas.height);
    ctx.stroke();

    // Draw and label the origin (0,0) point
    ctx.fillStyle = '#000'; // Black color for text and origin dot
    ctx.beginPath();
    ctx.arc(centerX, centerY, 3, 0, Math.PI * 2); // Small circle at the origin
    ctx.fill();
    ctx.fillText('0', centerX + 5, centerY + 15); // Label for origin

    // Draw axis labels
    ctx.font = '14px Arial'; // Font for axis labels
    ctx.fillText('X', canvas.width - 20, centerY + 20); // X-axis label
    ctx.fillText('Y', centerX - 20, 20); // Y-axis label
}

/**
 * Parses a string representation of a point (e.g., "10,20") into an object {x: 10, y: 20}.
 * @param {string} pointString - The string to parse.
 * @returns {Object|null} - An object with 'x' and 'y' properties, or null if parsing fails.
 */
function parsePoint(pointString) {
    const parts = pointString.split(',').map(Number); // Split by comma and convert parts to numbers
    // Check if exactly two numbers were parsed and they are not NaN
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return { x: parts[0], y: parts[1] };
    }
    return null; // Return null for invalid input format
}

/**
 * Retrieves and parses the initial triangle points from the input fields.
 * Validates the input and shows a message if any point is invalid.
 * @returns {Array<Object>|null} - An array of point objects [{x, y}, ...] or null if validation fails.
 */
function getInitialPoints() {
    // Parse each point string from the input fields
    const pA = parsePoint(pointAInput.value);
    const pB = parsePoint(pointBInput.value);
    const pC = parsePoint(pointCInput.value);

    // If any point parsing failed, show an error message and return null
    if (!pA || !pB || !pC) {
        showMessage('Koordinat segitiga tidak valid. Harap masukkan format x,y (contoh: 10,10).');
        return null;
    }
    return [pA, pB, pC]; // Return the array of valid points
}

// --- Event Listeners for User Interactions ---

/**
 * Event listener for the "Gambar Segitiga Awal" (Draw Original Triangle) button.
 * It gets the points from input, draws the coordinate system, and then the triangle.
 */
drawOriginalBtn.addEventListener('click', () => {
    originalPoints = getInitialPoints(); // Get the initial triangle points from input
    if (originalPoints) {
        currentPoints = [...originalPoints]; // Initialize currentPoints with a copy of originalPoints
        drawCoordinateSystem(); // Clear canvas and redraw axes
        drawTriangle(originalPoints, 'rgba(59, 130, 246, 0.6)', 'original'); // Draw original triangle in blue
        showMessage('Segitiga awal berhasil digambar!'); // Provide user feedback
    }
});

/**
 * Event listener for the "Lakukan Translasi" (Perform Translation) button.
 * Applies a translation to the current triangle points and redraws them.
 */
translateBtn.addEventListener('click', () => {
    // Check if a triangle has been drawn first
    if (currentPoints.length === 0) {
        showMessage('Harap gambar segitiga awal terlebih dahulu.');
        return;
    }

    // Get translation values (tx, ty) from input
    const tx = parseFloat(translateXInput.value);
    const ty = parseFloat(translateYInput.value);

    // Validate translation inputs
    if (isNaN(tx) || isNaN(ty)) {
        showMessage('Nilai translasi (tx, ty) tidak valid.');
        return;
    }

    // Calculate new points using the translation formula: x' = x + tx, y' = y + ty
    const translatedPoints = currentPoints.map(p => ({
        x: p.x + tx,
        y: p.y + ty
    }));

    // Redraw the canvas: coordinate system, original triangle (faded), and translated triangle
    drawCoordinateSystem();
    drawTriangle(originalPoints, 'rgba(59, 130, 246, 0.3)', 'original'); // Draw original faded
    drawTriangle(translatedPoints, 'rgba(34, 197, 94, 0.6)', 'transformed'); // Draw translated in green
    currentPoints = translatedPoints; // Update currentPoints to the newly translated points
    showMessage('Translasi berhasil dilakukan!'); // Provide user feedback
});

/**
 * Event listener for the "Lakukan Rotasi" (Perform Rotation) button.
 * Applies a rotation to the current triangle points around a specified pivot.
 */
rotateBtn.addEventListener('click', () => {
    // Check if a triangle has been drawn first
    if (currentPoints.length === 0) {
        showMessage('Harap gambar segitiga awal terlebih dahulu.');
        return;
    }

    // Get rotation parameters from input: angle in degrees, pivot X, pivot Y
    const angleDeg = parseFloat(rotationAngleInput.value);
    const xp = parseFloat(pivotXInput.value);
    const yp = parseFloat(pivotYInput.value);

    // Validate rotation inputs
    if (isNaN(angleDeg) || isNaN(xp) || isNaN(yp)) {
        showMessage('Nilai rotasi (sudut, xp, yp) tidak valid.');
        return;
    }

    // Convert angle from degrees to radians for trigonometric functions
    const angleRad = angleDeg * Math.PI / 180;
    const cosTheta = Math.cos(angleRad);
    const sinTheta = Math.sin(angleRad);

    // Calculate new points using the rotation formulas around a pivot point:
    // x' = xp + (x - xp)cosθ - (y - yp)sinθ
    // y' = yp + (x - xp)sinθ + (y - yp)cosθ
    const rotatedPoints = currentPoints.map(p => {
        const x_prime = xp + (p.x - xp) * cosTheta - (p.y - yp) * sinTheta;
        const y_prime = yp + (p.x - xp) * sinTheta + (p.y - yp) * cosTheta;
        return { x: x_prime, y: y_prime };
    });

    // Redraw the canvas: coordinate system, original triangle (faded), and rotated triangle
    drawCoordinateSystem();
    drawTriangle(originalPoints, 'rgba(59, 130, 246, 0.3)', 'original'); // Draw original faded
    drawTriangle(rotatedPoints, 'rgba(168, 85, 247, 0.6)', 'transformed'); // Draw rotated in purple
    currentPoints = rotatedPoints; // Update currentPoints to the newly rotated points

    // Draw a visual indicator for the pivot point on the canvas
    const pivotCanvasCoords = toCanvasCoords(xp, yp);
    ctx.fillStyle = 'red'; // Red color for the pivot dot
    ctx.beginPath();
    ctx.arc(pivotCanvasCoords.x, pivotCanvasCoords.y, 5, 0, Math.PI * 2); // Draw a small circle at the pivot
    ctx.fill();
    ctx.fillText('Pusat (' + xp + ',' + yp + ')', pivotCanvasCoords.x + 10, pivotCanvasCoords.y - 10); // Label the pivot
    showMessage('Rotasi berhasil dilakukan!'); // Provide user feedback
});

/**
 * Event listener for the "Reset Kanvas" (Reset Canvas) button.
 * Clears the canvas, resets point arrays, and resets input field values.
 */
resetBtn.addEventListener('click', () => {
    drawCoordinateSystem(); // Clear canvas and redraw axes
    originalPoints = []; // Clear stored original points
    currentPoints = []; // Clear stored current points
    // Reset input fields to their initial example values
    pointAInput.value = "10,10";
    pointBInput.value = "30,10";
    pointCInput.value = "10,30";
    translateXInput.value = "10";
    translateYInput.value = "20";
    rotationAngleInput.value = "90";
    pivotXInput.value = "0";
    pivotYInput.value = "0";
    showMessage('Kanvas dan pengaturan telah direset!'); // Provide user feedback
});

/**
 * Handles canvas resizing to ensure it remains responsive and redrawn correctly.
 * This function is called initially and whenever the browser window is resized.
 */
function resizeCanvas() {
    // Get the dimensions of the parent container to make the canvas responsive
    const canvasContainer = canvas.parentElement;
    const containerWidth = canvasContainer.clientWidth;
    const containerHeight = canvasContainer.clientHeight;

    // Set a base resolution for the canvas drawing buffer to maintain quality
    // These values can be adjusted based on desired detail vs. performance
    const baseCanvasWidth = 500;
    const baseCanvasHeight = 500;

    // Set the actual drawing surface dimensions of the canvas
    canvas.width = baseCanvasWidth;
    canvas.height = baseCanvasHeight;

    // Apply CSS styling to make the canvas element fit its container proportionally
    // This scales the visual display of the canvas without changing its drawing resolution
    canvas.style.width = `${Math.min(containerWidth, baseCanvasWidth)}px`;
    canvas.style.height = `${Math.min(containerHeight, baseCanvasHeight)}px`;

    // Redraw all content after resizing to ensure elements are scaled correctly
    drawCoordinateSystem();
    if (originalPoints.length > 0) {
        // Redraw original points (faded) if they exist
        drawTriangle(originalPoints, 'rgba(59, 130, 246, 0.3)', 'original');
        // Redraw the current (transformed) points
        drawTriangle(currentPoints, 'rgba(34, 197, 94, 0.6)', 'transformed');
        // Note: If the last operation was rotation, the pivot point would need to be redrawn here too.
        // For simplicity, this example only redraws the triangles.
    }
}

// Initial setup when the window loads
window.onload = drawCoordinateSystem; // Draw coordinate system when the page is fully loaded

// Add event listener for window resize to handle responsiveness
window.addEventListener('resize', resizeCanvas);
resizeCanvas(); // Call resizeCanvas once on load to set initial dimensions and draw.
