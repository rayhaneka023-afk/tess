// WebGL: gambar segitiga
function startWebGL() {
  const canvas = document.getElementById("webglCanvas");
  if (!canvas) {
    console.error("Canvas with ID 'webglCanvas' not found.");
    return;
  }
  const gl = canvas.getContext("webgl");

  if (!gl) {
    alert("Unable to initialize WebGL. Your browser or machine may not support it.");
    return;
  }

  // Handle context lost/restore
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    console.warn('WebGL context lost. Attempting to restore...');
  }, false);

  canvas.addEventListener('webglcontextrestored', () => {
    console.info('WebGL context restored. Reinitializing...');
    startWebGL(); // Reinitialize the WebGL context and draw
  }, false);

  const vs = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vs, `
    attribute vec2 position;
    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `);
  gl.compileShader(vs);

  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(fs, `
    precision mediump float; /* Added precision for fragment shader */
    void main() {
      gl_FragColor = vec4(0.2, 0.6, 1.0, 1.0);
    }
  `);
  gl.compileShader(fs);

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);

  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('Unable to initialize the shader program: ' + gl.getProgramInfoLog(prog));
    return;
  }

  gl.useProgram(prog);

  const vertices = new Float32Array([0, 1, -1, -1, 1, -1]);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  const posLoc = gl.getAttribLocation(prog, "position");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  gl.clearColor(1, 1, 1, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// Call WebGL initialization once the DOM is ready
document.addEventListener('DOMContentLoaded', startWebGL);

// Pengolahan Citra
const citraCanvas = document.getElementById("citraCanvas");
const ctx = citraCanvas.getContext("2d");
let originalImageData = null; // Renamed for clarity, stores the ImageData object

document.getElementById("upload").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const img = new Image();
  img.onload = () => {
    citraCanvas.width = img.width;
    citraCanvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    originalImageData = ctx.getImageData(0, 0, img.width, img.height);
  };
  img.onerror = () => { // Added error handling for image loading
    console.error("Failed to load image.");
    originalImageData = null;
    ctx.clearRect(0, 0, citraCanvas.width, citraCanvas.height); // Clear canvas on error
  };
  img.src = URL.createObjectURL(file);
});

function applyImageEffect(effectFn) {
  if (!originalImageData) return;

  // Create a new ImageData object to manipulate, copying original data
  const imageDataCopy = ctx.createImageData(originalImageData.width, originalImageData.height);
  imageDataCopy.data.set(originalImageData.data);

  effectFn(imageDataCopy); // Apply the effect to the copy

  ctx.putImageData(imageDataCopy, 0, 0); // Put the modified data back to the canvas
}

function convertToGrayscale() {
  applyImageEffect((imgData) => {
    for (let i = 0; i < imgData.data.length; i += 4) {
      const gray = (imgData.data[i] + imgData.data[i + 1] + imgData.data[i + 2]) / 3;
      imgData.data[i] = imgData.data[i + 1] = imgData.data[i + 2] = gray;
    }
  });
}

function convertToThreshold() {
  applyImageEffect((imgData) => {
    const threshold = 128;
    for (let i = 0; i < imgData.data.length; i += 4) {
      const avg = (imgData.data[i] + imgData.data[i + 1] + imgData.data[i + 2]) / 3;
      const val = avg > threshold ? 255 : 0;
      imgData.data[i] = imgData.data[i + 1] = imgData.data[i + 2] = val;
    }
  });
}

function adjustContrast(amount = 100) { // Added 'amount' parameter for flexibility
  applyImageEffect((imgData) => {
    const factor = (259 * (amount + 128)) / (255 * (259 - amount)); // More generic contrast formula
    for (let i = 0; i < imgData.data.length; i += 4) {
      for (let j = 0; j < 3; j++) { // R, G, B channels
        let color = imgData.data[i + j];
        color = factor * (color - 128) + 128;
        imgData.data[i + j] = Math.max(0, Math.min(255, color));
      }
    }
  });
}

function klasifikasikanGambar() {
  if (!originalImageData) {
    document.getElementById("klasifikasiHasil").textContent = "Tidak ada gambar untuk diklasifikasikan.";
    return;
  }
  let totalBrightness = 0;
  for (let i = 0; i < originalImageData.data.length; i += 4) {
    totalBrightness += (originalImageData.data[i] + originalImageData.data[i + 1] + originalImageData.data[i + 2]) / 3;
  }
  const avgBrightness = totalBrightness / (originalImageData.data.length / 4);
  const result = avgBrightness > 127 ? "Gambar Terang" : "Gambar Gelap";
  document.getElementById("klasifikasiHasil").textContent = `Hasil Klasifikasi: ${result} (Rata-rata Kecerahan: ${avgBrightness.toFixed(2)})`;
}