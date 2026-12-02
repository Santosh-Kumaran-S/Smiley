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
