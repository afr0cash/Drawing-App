const canvas = document.getElementById("drawing-canvas");
const ctx = canvas.getContext("2d");

const colorPicker = document.getElementById("color-picker");
const bgColorPicker = document.getElementById("bg-color-picker");
const brushSize = document.getElementById("brush-size");
const brushSizeValue = document.getElementById("brush-size-value");
const clearBtn = document.getElementById("clear-btn");
const downloadBtn = document.getElementById("download-btn");
const eraseBtn = document.getElementById("erase-btn");
const drawBtn = document.getElementById("draw-btn");

const DPI = window.devicePixelRatio || 1;
let drawing = false;
let currentTool = "brush";
let lastX = 0;
let lastY = 0;
let demoDrawn = false;
let hasUserDrawing = false;

function setCanvasDimensions() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * DPI;
  canvas.height = rect.height * DPI;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(DPI, DPI);
}

function drawDemoDesign() {
  demoDrawn = true;
  hasUserDrawing = false;
  
  // Get canvas dimensions (accounting for DPI scaling)
  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;
  const centerX = width / 2;
  const centerY = height / 2;
  
  ctx.save();
  
  // Draw a simple circle in the center
  ctx.strokeStyle = "#1e88e5";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 100, 0, Math.PI * 2);
  ctx.stroke();
  
  // Draw another circle
  ctx.strokeStyle = "#42a5f5";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 150, 0, Math.PI * 2);
  ctx.stroke();
  
  // Draw lines from center
  ctx.strokeStyle = "#64b5f6";
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    const x = centerX + Math.cos(angle) * 120;
    const y = centerY + Math.sin(angle) * 120;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  
  // Draw some dots
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    const x = centerX + Math.cos(angle) * 120;
    const y = centerY + Math.sin(angle) * 120;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // Draw text
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px Arial";
  ctx.fillText("Canvas Studio", 50, 50);
  ctx.fillStyle = "#90caf9";
  ctx.font = "20px Arial";
  ctx.fillText("Day 38 - 100 Days of Code", 50, 80);
  
  ctx.restore();
}

function paintBackground(color) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

function setStroke() {
  ctx.strokeStyle = currentTool === "eraser" ? bgColorPicker.value : colorPicker.value;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = Number(brushSize.value);
}

function startDrawing(x, y) {
  drawing = true;
  [lastX, lastY] = [x, y];
  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
}

function draw(x, y) {
  if (!drawing) return;
  ctx.lineTo(x, y);
  ctx.stroke();
  [lastX, lastY] = [x, y];
  hasUserDrawing = true;
}

function stopDrawing() {
  drawing = false;
  ctx.closePath();
}

function canvasCoordinates(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left),
    y: (evt.clientY - rect.top),
  };
}

function handlePointerDown(evt) {
  evt.preventDefault();
  const x = evt.offsetX ?? canvasCoordinates(evt).x;
  const y = evt.offsetY ?? canvasCoordinates(evt).y;
  setStroke();
  startDrawing(x, y);
}

function handlePointerMove(evt) {
  if (!drawing) return;
  evt.preventDefault();
  const x = evt.offsetX ?? canvasCoordinates(evt).x;
  const y = evt.offsetY ?? canvasCoordinates(evt).y;
  draw(x, y);
}

function handlePointerUp(evt) {
  if (!drawing) return;
  evt.preventDefault();
  stopDrawing();
}

function enableTool(tool) {
  currentTool = tool;
  if (tool === "eraser") {
    eraseBtn.classList.add("active");
    drawBtn.classList.remove("active");
    canvas.style.cursor = "crosshair";
  } else {
    drawBtn.classList.add("active");
    eraseBtn.classList.remove("active");
    canvas.style.cursor = "crosshair";
  }
}

function updateBrushSizeLabel() {
  brushSizeValue.textContent = `${brushSize.value} px`;
}

function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  paintBackground(bgColorPicker.value);
  demoDrawn = false;
  hasUserDrawing = false;
}

function downloadCanvas() {
  const link = document.createElement("a");
  link.download = "canvas-studio.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function resizeCanvas() {
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  const tempCtx = tempCanvas.getContext("2d");
  tempCtx.drawImage(canvas, 0, 0);

  setCanvasDimensions();
  paintBackground(bgColorPicker.value);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(
    tempCanvas,
    0,
    0,
    tempCanvas.width,
    tempCanvas.height,
    0,
    0,
    canvas.width,
    canvas.height
  );
  ctx.restore();

  if (!hasUserDrawing && demoDrawn) {
    drawDemoDesign();
  }
}

// Event listeners
canvas.addEventListener("mousedown", handlePointerDown);
canvas.addEventListener("mousemove", handlePointerMove);
canvas.addEventListener("mouseup", handlePointerUp);
canvas.addEventListener("mouseleave", stopDrawing);

canvas.addEventListener("touchstart", (evt) => {
  const touch = evt.touches[0];
  if (!touch) return;
  const simulatedEvent = new MouseEvent("mousedown", {
    clientX: touch.clientX,
    clientY: touch.clientY,
  });
  canvas.dispatchEvent(simulatedEvent);
});

canvas.addEventListener("touchmove", (evt) => {
  const touch = evt.touches[0];
  if (!touch) return;
  const simulatedEvent = new MouseEvent("mousemove", {
    clientX: touch.clientX,
    clientY: touch.clientY,
  });
  canvas.dispatchEvent(simulatedEvent);
});

canvas.addEventListener("touchend", () => {
  const simulatedEvent = new MouseEvent("mouseup");
  canvas.dispatchEvent(simulatedEvent);
});

colorPicker.addEventListener("input", () => {
  if (currentTool === "brush") {
    setStroke();
  }
});

bgColorPicker.addEventListener("input", () => {
  paintBackground(bgColorPicker.value);
  if (demoDrawn && !hasUserDrawing) {
    drawDemoDesign();
  }
});

brushSize.addEventListener("input", () => {
  updateBrushSizeLabel();
  setStroke();
});

clearBtn.addEventListener("click", clearCanvas);
downloadBtn.addEventListener("click", downloadCanvas);
eraseBtn.addEventListener("click", () => enableTool("eraser"));
drawBtn.addEventListener("click", () => enableTool("brush"));

window.addEventListener("resize", resizeCanvas);

// Initialize when page loads
window.addEventListener('load', function() {
  setCanvasDimensions();
  paintBackground(bgColorPicker.value);
  drawDemoDesign();
  updateBrushSizeLabel();
  enableTool("brush");
});

