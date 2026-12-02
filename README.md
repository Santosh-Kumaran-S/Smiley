# Ex07 Smiley Drawing using HTML5 Canvas
## Date: 02/12/2026
## Reg.No: 26005061
## AIM:
To design a web application to draw a smiley face using HTML5 Canvas and JavaScript.
## DESIGN STEPS:
### Step 1:
Create an HTML5 web page with a Canvas element for drawing the smiley face.

### Step 2:
Set the width and height of the Canvas and define its drawing area.

### Step 3:
Use JavaScript to obtain the Canvas context and draw the circular face using the arc() method.

### Step 4:
Use different colors and drawing methods to create the face, eyes, nose and smiling mouth.

### Step 5:
Use CSS to create an attractive webpage and properly align the Canvas.

### Step 6:
Validate the HTML and CSS code and execute the web application in Localhost.

## PROGRAM
~~~

index.html 

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sketchpad - Canvas Drawing App</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>

  <h1>Sketchpad</h1>
  <p class="subtitle">Draw freehand, lines, rectangles and circles.</p>

  <div class="app">
    <div class="toolbar">

      <div class="group" role="group" aria-label="Tools">
        <span class="group-label">Shape</span>
        <button class="tool active" data-tool="pen" title="Freehand pen">&#9998; Pen</button>
        <button class="tool" data-tool="line" title="Draw a straight line">&#9585; Line</button>
        <button class="tool" data-tool="rect" title="Draw a rectangle">&#9645; Rectangle</button>
        <button class="tool" data-tool="circle" title="Draw a circle from its center">&#9711; Circle</button>
        <button class="tool" data-tool="eraser" title="Erase parts of the drawing">&#9003; Erase</button>
      </div>

      <div class="group">
        <label class="group-label" for="color">Color</label>
        <input type="color" id="color" value="#4f46e5">
      </div>

      <div class="group">
        <label class="group-label" for="width">Line width</label>
        <input type="range" id="width" min="1" max="40" value="4">
        <span class="width-value" id="widthValue">4 px</span>
      </div>

      <div class="group">
        <label class="fill-option"><input type="checkbox" id="fill"> Fill shapes</label>
      </div>

      <div class="group">
        <button id="undo" title="Undo last action">&#8630; Undo</button>
        <button id="save" title="Download as PNG">&#11015; Save</button>
        <button id="clear" class="danger" title="Clear the whole canvas">&#128465; Clear Canvas</button>
      </div>

    </div>

    <div class="canvas-wrap">
      <canvas id="canvas" width="1000" height="600"></canvas>
      <p class="status" id="status">Tool: Pen</p>
    </div>
  </div>

  <footer>Designed by Santosh Kumaran S</footer>

  <script src="script.js"></script>
</body>
</html>

scripts.js

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const colorInput = document.getElementById("color");
const widthInput = document.getElementById("width");
const widthValue = document.getElementById("widthValue");
const fillInput = document.getElementById("fill");
const statusText = document.getElementById("status");
const toolButtons = document.querySelectorAll(".tool");

const toolNames = { pen: "Pen", line: "Line", rect: "Rectangle", circle: "Circle", eraser: "Eraser" };
const ERASER_SCALE = 3;   // the eraser is thicker than the pen
const MAX_HISTORY = 30;

let tool = "pen";
let drawing = false;
let startX = 0, startY = 0;
let snapshot = null;      // canvas picture taken before a shape is dragged
let history = [];         // saved states used by Undo

// ---------- Setup ----------
function resetCanvas() {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function saveState() {
  history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  if (history.length > MAX_HISTORY) history.shift();
}

function updateStatus() {
  statusText.textContent = "Tool: " + toolNames[tool] + "  |  Width: " + widthInput.value + " px";
}

ctx.lineCap = "round";
ctx.lineJoin = "round";
resetCanvas();
saveState();

// ---------- Helpers ----------
// Convert mouse/touch position to canvas pixels (the canvas is scaled by CSS)
function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

function applyStyle() {
  const isEraser = tool === "eraser";
  ctx.strokeStyle = isEraser ? "#ffffff" : colorInput.value;
  ctx.fillStyle = colorInput.value;
  ctx.lineWidth = isEraser ? widthInput.value * ERASER_SCALE : widthInput.value;
}

function drawShape(x, y) {
  applyStyle();
  ctx.beginPath();

  if (tool === "line") {
    ctx.moveTo(startX, startY);
    ctx.lineTo(x, y);
  } else if (tool === "rect") {
    ctx.rect(startX, startY, x - startX, y - startY);
  } else if (tool === "circle") {
    const radius = Math.hypot(x - startX, y - startY);
    ctx.arc(startX, startY, radius, 0, Math.PI * 2);
  }

  if (fillInput.checked && tool !== "line") ctx.fill();
  ctx.stroke();
}

// ---------- Drawing events (pointer events work for mouse, pen and touch) ----------
canvas.addEventListener("pointerdown", (e) => {
  canvas.setPointerCapture(e.pointerId);
  drawing = true;
  const p = getPos(e);
  startX = p.x;
  startY = p.y;
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

  if (tool === "pen" || tool === "eraser") {
    applyStyle();
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX, startY);   // makes a dot on a simple click
    ctx.stroke();
  }
});

canvas.addEventListener("pointermove", (e) => {
  if (!drawing) return;
  const p = getPos(e);

  if (tool === "pen" || tool === "eraser") {
    applyStyle();
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  } else {
    ctx.putImageData(snapshot, 0, 0);   // remove the previous preview
    drawShape(p.x, p.y);
  }
});

function stopDrawing() {
  if (!drawing) return;
  drawing = false;
  ctx.beginPath();
  saveState();
}
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

// ---------- Controls ----------
toolButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    toolButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    tool = btn.dataset.tool;
    updateStatus();
  });
});

widthInput.addEventListener("input", () => {
  widthValue.textContent = widthInput.value + " px";
  updateStatus();
});

document.getElementById("clear").addEventListener("click", () => {
  resetCanvas();
  saveState();
});

document.getElementById("undo").addEventListener("click", () => {
  if (history.length > 1) {
    history.pop();
    ctx.putImageData(history[history.length - 1], 0, 0);
  }
});

document.getElementById("save").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "my-drawing.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

updateStatus();

style.css

* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  font-family: "Segoe UI", Roboto, Arial, sans-serif;
  background: #eef1f8;
  color: #1f2937;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 12px;
}

h1 { margin: 0 0 4px; font-size: 1.8rem; color: #3730a3; }
.subtitle { margin: 0 0 16px; color: #6b7280; font-size: 0.95rem; }

.app { width: 100%; max-width: 1040px; }

/* ---------- Toolbar ---------- */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 22px;
  align-items: center;
  background: #fff;
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(30, 41, 90, 0.1);
  margin-bottom: 14px;
}

.group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.group-label { font-size: 0.8rem; font-weight: 600; color: #6b7280; }

button {
  font: inherit;
  cursor: pointer;
  border: 1px solid #d1d5db;
  background: #f9fafb;
  color: #1f2937;
  padding: 8px 12px;
  border-radius: 8px;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}
button:hover { background: #e0e7ff; border-color: #818cf8; }
button:focus-visible, input:focus-visible { outline: 3px solid #a5b4fc; outline-offset: 2px; }

.tool.active {
  background: #4f46e5;
  border-color: #4f46e5;
  color: #fff;
}

.danger { border-color: #fca5a5; color: #b91c1c; }
.danger:hover { background: #fee2e2; border-color: #ef4444; }

input[type="color"] {
  width: 44px;
  height: 36px;
  padding: 2px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
}

input[type="range"] { width: 130px; accent-color: #4f46e5; }
.width-value { min-width: 38px; font-variant-numeric: tabular-nums; font-size: 0.9rem; }

label.fill-option { display: flex; align-items: center; gap: 6px; font-size: 0.9rem; cursor: pointer; }

/* ---------- Canvas ---------- */
.canvas-wrap {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(30, 41, 90, 0.1);
  padding: 10px;
}

canvas {
  display: block;
  width: 100%;
  height: auto;
  border: 2px dashed #c7d2fe;
  border-radius: 8px;
  cursor: crosshair;
  touch-action: none; /* lets touch screens draw instead of scrolling */
  background: #fff;
}

.status { margin: 10px 4px 0; font-size: 0.85rem; color: #6b7280; }

footer { margin-top: 18px; font-size: 0.85rem; color: #6b7280; }

@media (max-width: 600px) {
  h1 { font-size: 1.4rem; }
  .toolbar { gap: 12px; padding: 10px; }
  input[type="range"] { width: 100px; }
}

~~~




## OUTPUT
![alt text](<Screenshot 2026-12-02 205342.png>)


## RESULT
Thus the program for creating Smiley using HTML5 Canvas graphics is successfully executed.
