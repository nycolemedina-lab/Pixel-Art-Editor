// ==========================================================================
// Square Gradient - Pixel Art Sprite Editor
// ==========================================================================

// 1. Grab DOM elements
const grid = document.getElementById('pixel-grid');
const colorPicker = document.getElementById('color-picker');
const drawBtn = document.getElementById('draw-btn');
const eraseBtn = document.getElementById('erase-btn');
const fillBtn = document.getElementById('fill-btn');
const mirrorBtn = document.getElementById('mirror-btn');
const gridToggleBtn = document.getElementById('grid-toggle-btn');
const gridSizeSelect = document.getElementById('grid-size');
const undoBtn = document.getElementById('undo-btn');
const redoBtn = document.getElementById('redo-btn');
const clearBtn = document.getElementById('clear-btn');
const exportBtn = document.getElementById('export-btn');
const presetSwatchesContainer = document.getElementById('preset-swatches');
const recentSwatchesContainer = document.getElementById('recent-swatches');

// 2. Editor State
let currentGridSize = parseInt(gridSizeSelect.value, 10);
let currentMode = 'draw'; // 'draw' | 'erase' | 'fill'
let isDrawing = false;
let isMirror = false;
let hasStrokeChanged = false;

// History stacks for Undo / Redo (stores arrays of backgroundColor strings)
let undoStack = [];
let redoStack = [];
const MAX_HISTORY = 40;

// Swatches
const PRESET_COLORS = [
  '#000000', '#ffffff', '#0191b4', '#35bbca',
  '#fe7a15', '#f8d90f', '#d3dd18', '#e63946'
];
let recentColors = [];

// 3. History Helpers (Undo / Redo)
function getGridState() {
  return Array.from(document.querySelectorAll('.pixel')).map(
    (p) => p.style.backgroundColor || ''
  );
}

function applyGridState(state) {
  const pixels = document.querySelectorAll('.pixel');
  pixels.forEach((pixel, i) => {
    pixel.style.backgroundColor = state[i] || '';
  });
}

function saveHistory() {
  undoStack.push(getGridState());
  if (undoStack.length > MAX_HISTORY) {
    undoStack.shift();
  }
  redoStack = [];
  updateHistoryButtons();
}

function updateHistoryButtons() {
  undoBtn.disabled = undoStack.length === 0;
  redoBtn.disabled = redoStack.length === 0;
}

// 4. Recent Color Swatches
function renderSwatches(container, colors) {
  container.innerHTML = '';
  colors.forEach((color) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.style.backgroundColor = color;
    btn.title = color;
    btn.setAttribute('aria-label', `Select color ${color}`);
    btn.addEventListener('click', () => {
      colorPicker.value = color;
      if (currentMode === 'erase') {
        setMode('draw');
      }
    });
    container.appendChild(btn);
  });
}

function addRecentColor(hexColor) {
  const normalized = hexColor.toLowerCase();
  if (recentColors[0] === normalized) return;
  recentColors = [normalized, ...recentColors.filter((c) => c !== normalized)].slice(0, 6);
  renderSwatches(recentSwatchesContainer, recentColors);
}

// 5. Tool Mode Helper
function setMode(mode) {
  currentMode = mode;
  [drawBtn, eraseBtn, fillBtn].forEach((btn) => btn.classList.remove('active'));
  if (mode === 'draw') drawBtn.classList.add('active');
  if (mode === 'erase') eraseBtn.classList.add('active');
  if (mode === 'fill') fillBtn.classList.add('active');
}

// 6. Painting & Flood Fill
function paintSingleIndex(index, color) {
  const pixels = document.querySelectorAll('.pixel');
  if (!pixels[index]) return;
  if (pixels[index].style.backgroundColor !== color) {
    pixels[index].style.backgroundColor = color;
    hasStrokeChanged = true;
  }
}

function applyBrush(index) {
  const color = currentMode === 'erase' ? '' : colorPicker.value;
  if (currentMode === 'draw') {
    addRecentColor(colorPicker.value);
  }

  paintSingleIndex(index, color);

  if (isMirror) {
    const row = Math.floor(index / currentGridSize);
    const col = index % currentGridSize;
    const mirrorCol = currentGridSize - 1 - col;
    const mirrorIndex = row * currentGridSize + mirrorCol;
    paintSingleIndex(mirrorIndex, color);
  }
}

function floodFill(startIndex, newHexColor) {
  const pixels = document.querySelectorAll('.pixel');
  const startPixel = pixels[startIndex];
  if (!startPixel) return;

  // Use a temp element so browser converts hex to the exact same rgb() format
  const targetColor = startPixel.style.backgroundColor;
  const temp = document.createElement('div');
  temp.style.backgroundColor = newHexColor;
  const replacementColor = temp.style.backgroundColor;

  if (targetColor === replacementColor) return;

  saveHistory();
  addRecentColor(newHexColor);

  const stack = [startIndex];
  const visited = new Set();

  while (stack.length > 0) {
    const idx = stack.pop();
    if (visited.has(idx)) continue;
    visited.add(idx);

    const pixel = pixels[idx];
    if (!pixel || pixel.style.backgroundColor !== targetColor) continue;

    pixel.style.backgroundColor = replacementColor;

    const row = Math.floor(idx / currentGridSize);
    const col = idx % currentGridSize;

    if (col > 0) stack.push(idx - 1);
    if (col < currentGridSize - 1) stack.push(idx + 1);
    if (row > 0) stack.push(idx - currentGridSize);
    if (row < currentGridSize - 1) stack.push(idx + currentGridSize);
  }
}

function handlePixelAction(index, isInitialClick) {
  if (currentMode === 'fill') {
    if (isInitialClick) {
      floodFill(index, colorPicker.value);
    }
    return;
  }

  if (isInitialClick) {
    saveHistory();
    hasStrokeChanged = false;
  }
  applyBrush(index);
}

// 7. Build Grid
function createGrid(size) {
  currentGridSize = size;
  grid.innerHTML = '';
  grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  undoStack = [];
  redoStack = [];
  updateHistoryButtons();

  for (let i = 0; i < size * size; i++) {
    const pixel = document.createElement('div');
    pixel.classList.add('pixel');
    pixel.dataset.index = i;

    pixel.addEventListener('mousedown', (e) => {
      e.preventDefault();
      isDrawing = true;
      handlePixelAction(i, true);
    });

    pixel.addEventListener('mouseenter', () => {
      if (isDrawing) {
        handlePixelAction(i, false);
      }
    });

    grid.appendChild(pixel);
  }
}

// Touch Support (Mobile Drawing)
grid.addEventListener('touchstart', (e) => {
  e.preventDefault();
  const touch = e.touches[0];
  const target = document.elementFromPoint(touch.clientX, touch.clientY);
  if (target && target.classList.contains('pixel')) {
    isDrawing = true;
    handlePixelAction(parseInt(target.dataset.index, 10), true);
  }
}, { passive: false });

grid.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (!isDrawing) return;
  const touch = e.touches[0];
  const target = document.elementFromPoint(touch.clientX, touch.clientY);
  if (target && target.classList.contains('pixel')) {
    handlePixelAction(parseInt(target.dataset.index, 10), false);
  }
}, { passive: false });

// Stop Drawing
function stopDrawing() {
  if (isDrawing && !hasStrokeChanged && currentMode !== 'fill') {
    // Nothing changed on this stroke; remove redundant snapshot
    undoStack.pop();
    updateHistoryButtons();
  }
  isDrawing = false;
  hasStrokeChanged = false;
}

window.addEventListener('mouseup', stopDrawing);
window.addEventListener('touchend', stopDrawing);

// 8. Wire up Toolbar Buttons
drawBtn.addEventListener('click', () => setMode('draw'));
eraseBtn.addEventListener('click', () => setMode('erase'));
fillBtn.addEventListener('click', () => setMode('fill'));

mirrorBtn.addEventListener('click', () => {
  isMirror = !isMirror;
  mirrorBtn.textContent = isMirror ? 'Mirror: On' : 'Mirror: Off';
  mirrorBtn.setAttribute('aria-pressed', String(isMirror));
  mirrorBtn.classList.toggle('active', isMirror);
});

gridToggleBtn.addEventListener('click', () => {
  const hidden = grid.classList.toggle('no-grid');
  gridToggleBtn.textContent = hidden ? 'Grid: Off' : 'Grid: On';
  gridToggleBtn.setAttribute('aria-pressed', String(!hidden));
});

gridSizeSelect.addEventListener('change', (e) => {
  createGrid(parseInt(e.target.value, 10));
});

undoBtn.addEventListener('click', () => {
  if (undoStack.length === 0) return;
  redoStack.push(getGridState());
  const prevState = undoStack.pop();
  applyGridState(prevState);
  updateHistoryButtons();
});

redoBtn.addEventListener('click', () => {
  if (redoStack.length === 0) return;
  undoStack.push(getGridState());
  const nextState = redoStack.pop();
  applyGridState(nextState);
  updateHistoryButtons();
});

clearBtn.addEventListener('click', () => {
  saveHistory();
  document.querySelectorAll('.pixel').forEach((pixel) => {
    pixel.style.backgroundColor = '';
  });
});

// Export PNG
exportBtn.addEventListener('click', () => {
  const scale = currentGridSize === 32 ? 16 : 32; // Exports crisp 512x512 or 256x256 PNG
  const canvas = document.createElement('canvas');
  canvas.width = currentGridSize * scale;
  canvas.height = currentGridSize * scale;

  const ctx = canvas.getContext('2d');
  const pixels = document.querySelectorAll('.pixel');

  pixels.forEach((pixel, index) => {
    const color = pixel.style.backgroundColor;
    if (color) {
      const x = (index % currentGridSize) * scale;
      const y = Math.floor(index / currentGridSize) * scale;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, scale, scale);
    }
  });

  const link = document.createElement('a');
  link.download = 'square-gradient-art.png';
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});

// 9. Initialize Editor
renderSwatches(presetSwatchesContainer, PRESET_COLORS);
createGrid(currentGridSize);
