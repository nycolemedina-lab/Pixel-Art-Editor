// ==========================================================================
// Square Gradient - Pixel Art Sprite Editor (Editable Palette + Layers)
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
const addSwatchBtn = document.getElementById('add-swatch-btn');
const replaceSwatchBtn = document.getElementById('replace-swatch-btn');

const layersList = document.getElementById('layers-list');
const addLayerBtn = document.getElementById('add-layer-btn');

// 2. Editor State
let currentGridSize = parseInt(gridSizeSelect.value, 10);
let currentMode = 'draw'; // 'draw' | 'erase' | 'fill'
let isDrawing = false;
let isMirror = false;
let hasStrokeChanged = false;

// Layers State: index 0 is bottom layer, last index is top layer
let layers = [];
let activeLayerId = null;
let layerCounter = 1;

// History Stacks (stores deep copies of layers + activeLayerId)
let undoStack = [];
let redoStack = [];
const MAX_HISTORY = 40;

// Editable Palette State (saved in localStorage)
const DEFAULT_PALETTE = [
  '#000000', '#ffffff', '#0191b4', '#35bbca',
  '#fe7a15', '#f8d90f', '#d3dd18', '#e63946'
];
let paletteColors = loadPalette();
let selectedSwatchIndex = 0;
let recentColors = [];

function loadPalette() {
  try {
    const saved = JSON.parse(localStorage.getItem('squareGradientPalette'));
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch (e) {
    // Fallback to default palette
  }
  return [...DEFAULT_PALETTE];
}

function savePalette() {
  try {
    localStorage.setItem('squareGradientPalette', JSON.stringify(paletteColors));
  } catch (e) {
    // Ignore storage errors
  }
}

// 3. Layer Helpers
function createEmptyPixelData(size) {
  return Array(size * size).fill('');
}

function getActiveLayer() {
  return layers.find((l) => l.id === activeLayerId) || layers[0];
}

function createLayer(name) {
  return {
    id: `layer-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    name: name || `Layer ${layerCounter++}`,
    visible: true,
    pixels: createEmptyPixelData(currentGridSize)
  };
}

function renderLayersPanel() {
  layersList.innerHTML = '';

  // Display top layer first in the UI list
  [...layers].reverse().forEach((layer) => {
    const li = document.createElement('li');
    li.className = `layer-item${layer.id === activeLayerId ? ' active' : ''}`;
    li.addEventListener('click', (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
      activeLayerId = layer.id;
      renderLayersPanel();
    });

    // Visibility Toggle
    const visBtn = document.createElement('button');
    visBtn.type = 'button';
    visBtn.className = `layer-btn${layer.visible ? '' : ' hidden-layer'}`;
    visBtn.textContent = layer.visible ? '👁' : '🚫';
    visBtn.title = layer.visible ? 'Hide layer' : 'Show layer';
    visBtn.addEventListener('click', () => {
      layer.visible = !layer.visible;
      renderLayersPanel();
      renderCompositeGrid();
    });

    // Editable Name
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'layer-name';
    nameInput.value = layer.name;
    nameInput.setAttribute('aria-label', 'Layer name');
    nameInput.addEventListener('focus', () => {
      activeLayerId = layer.id;
    });
    nameInput.addEventListener('change', () => {
      layer.name = nameInput.value.trim() || 'Layer';
    });

    // Move Up (toward top / higher index)
    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'layer-btn';
    upBtn.textContent = '↑';
    upBtn.title = 'Move layer up';
    upBtn.addEventListener('click', () => {
      const idx = layers.findIndex((l) => l.id === layer.id);
      if (idx < layers.length - 1) {
        saveHistory();
        [layers[idx], layers[idx + 1]] = [layers[idx + 1], layers[idx]];
        renderLayersPanel();
        renderCompositeGrid();
      }
    });

    // Move Down (toward bottom / lower index)
    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.className = 'layer-btn';
    downBtn.textContent = '↓';
    downBtn.title = 'Move layer down';
    downBtn.addEventListener('click', () => {
      const idx = layers.findIndex((l) => l.id === layer.id);
      if (idx > 0) {
        saveHistory();
        [layers[idx], layers[idx - 1]] = [layers[idx - 1], layers[idx]];
        renderLayersPanel();
        renderCompositeGrid();
      }
    });

    // Delete Layer (keep at least 1 layer)
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'layer-btn';
    delBtn.textContent = '×';
    delBtn.title = 'Delete layer';
    delBtn.disabled = layers.length <= 1;
    delBtn.addEventListener('click', () => {
      if (layers.length <= 1) return;
      saveHistory();
      const idx = layers.findIndex((l) => l.id === layer.id);
      layers.splice(idx, 1);
      if (activeLayerId === layer.id) {
        activeLayerId = layers[Math.max(0, idx - 1)].id;
      }
      renderLayersPanel();
      renderCompositeGrid();
    });

    li.append(visBtn, nameInput, upBtn, downBtn, delBtn);
    layersList.appendChild(li);
  });
}

// Render all visible layers combined onto the grid DOM
function renderCompositeGrid() {
  const pixelEls = grid.querySelectorAll('.pixel');
  const total = currentGridSize * currentGridSize;

  for (let i = 0; i < total; i++) {
    let color = '';
    for (let l = layers.length - 1; l >= 0; l--) {
      if (layers[l].visible && layers[l].pixels[i]) {
        color = layers[l].pixels[i];
        break;
      }
    }
    if (pixelEls[i]) {
      pixelEls[i].style.backgroundColor = color;
    }
  }
}

// 4. History Helpers (Undo / Redo)
function cloneSnapshot() {
  return {
    activeLayerId,
    layers: layers.map((l) => ({
      id: l.id,
      name: l.name,
      visible: l.visible,
      pixels: [...l.pixels]
    }))
  };
}

function saveHistory() {
  undoStack.push(cloneSnapshot());
  if (undoStack.length > MAX_HISTORY) {
    undoStack.shift();
  }
  redoStack = [];
  updateHistoryButtons();
}

function restoreSnapshot(snapshot) {
  layers = snapshot.layers;
  activeLayerId = snapshot.activeLayerId;
  renderLayersPanel();
  renderCompositeGrid();
  updateHistoryButtons();
}

function updateHistoryButtons() {
  undoBtn.disabled = undoStack.length === 0;
  redoBtn.disabled = redoStack.length === 0;
}

// 5. Editable Palette & Recent Swatches
function renderEditablePalette() {
  presetSwatchesContainer.innerHTML = '';

  paletteColors.forEach((color, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'swatch-wrapper';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch${idx === selectedSwatchIndex ? ' selected' : ''}`;
    btn.style.backgroundColor = color;
    btn.title = `${color} (Right-click to replace with current color)`;
    btn.setAttribute('aria-label', `Select palette color ${color}`);

    btn.addEventListener('click', () => {
      selectedSwatchIndex = idx;
      colorPicker.value = color;
      if (currentMode === 'erase') setMode('draw');
      renderEditablePalette();
    });

    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      paletteColors[idx] = colorPicker.value.toLowerCase();
      selectedSwatchIndex = idx;
      savePalette();
      renderEditablePalette();
    });

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'swatch-delete';
    del.textContent = '×';
    del.title = 'Remove color';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      if (paletteColors.length <= 1) return;
      paletteColors.splice(idx, 1);
      selectedSwatchIndex = Math.min(selectedSwatchIndex, paletteColors.length - 1);
      savePalette();
      renderEditablePalette();
    });

    wrapper.append(btn, del);
    presetSwatchesContainer.appendChild(wrapper);
  });
}

function renderRecentSwatches() {
  recentSwatchesContainer.innerHTML = '';
  recentColors.forEach((color) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.style.backgroundColor = color;
    btn.title = color;
    btn.setAttribute('aria-label', `Select recent color ${color}`);
    btn.addEventListener('click', () => {
      colorPicker.value = color;
      if (currentMode === 'erase') setMode('draw');
    });
    recentSwatchesContainer.appendChild(btn);
  });
}

function addRecentColor(hexColor) {
  const normalized = hexColor.toLowerCase();
  if (recentColors[0] === normalized) return;
  recentColors = [normalized, ...recentColors.filter((c) => c !== normalized)].slice(0, 6);
  renderRecentSwatches();
}

// 6. Tool Mode Helper
function setMode(mode) {
  currentMode = mode;
  [drawBtn, eraseBtn, fillBtn].forEach((btn) => btn.classList.remove('active'));
  if (mode === 'draw') drawBtn.classList.add('active');
  if (mode === 'erase') eraseBtn.classList.add('active');
  if (mode === 'fill') fillBtn.classList.add('active');
}

// 7. Painting & Flood Fill (on Active Layer)
function paintSingleIndex(index, color) {
  const layer = getActiveLayer();
  if (!layer || index < 0 || index >= layer.pixels.length) return;
  if (layer.pixels[index] !== color) {
    layer.pixels[index] = color;
    hasStrokeChanged = true;
  }
}

function applyBrush(index) {
  const color = currentMode === 'erase' ? '' : colorPicker.value.toLowerCase();
  if (currentMode === 'draw') {
    addRecentColor(color);
  }

  paintSingleIndex(index, color);

  if (isMirror) {
    const row = Math.floor(index / currentGridSize);
    const col = index % currentGridSize;
    const mirrorCol = currentGridSize - 1 - col;
    const mirrorIndex = row * currentGridSize + mirrorCol;
    paintSingleIndex(mirrorIndex, color);
  }

  renderCompositeGrid();
}

function floodFill(startIndex, newHexColor) {
  const layer = getActiveLayer();
  if (!layer) return;

  const targetColor = layer.pixels[startIndex] || '';
  const replacementColor = newHexColor.toLowerCase();
  if (targetColor === replacementColor) return;

  saveHistory();
  addRecentColor(replacementColor);

  const stack = [startIndex];
  const visited = new Set();

  while (stack.length > 0) {
    const idx = stack.pop();
    if (visited.has(idx)) continue;
    visited.add(idx);

    if ((layer.pixels[idx] || '') !== targetColor) continue;
    layer.pixels[idx] = replacementColor;

    const row = Math.floor(idx / currentGridSize);
    const col = idx % currentGridSize;

    if (col > 0) stack.push(idx - 1);
    if (col < currentGridSize - 1) stack.push(idx + 1);
    if (row > 0) stack.push(idx - currentGridSize);
    if (row < currentGridSize - 1) stack.push(idx + currentGridSize);
  }

  renderCompositeGrid();
}

function handlePixelAction(index, isInitialClick) {
  const layer = getActiveLayer();
  if (!layer || !layer.visible) return;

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

// 8. Build Grid
function createGrid(size) {
  currentGridSize = size;
  grid.innerHTML = '';
  grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

  undoStack = [];
  redoStack = [];
  layerCounter = 1;
  layers = [createLayer('Layer 1')];
  activeLayerId = layers[0].id;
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

  renderLayersPanel();
  renderCompositeGrid();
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

function stopDrawing() {
  if (isDrawing && !hasStrokeChanged && currentMode !== 'fill') {
    undoStack.pop();
    updateHistoryButtons();
  }
  isDrawing = false;
  hasStrokeChanged = false;
}

window.addEventListener('mouseup', stopDrawing);
window.addEventListener('touchend', stopDrawing);

// 9. Wire up Controls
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
  redoStack.push(cloneSnapshot());
  restoreSnapshot(undoStack.pop());
});

redoBtn.addEventListener('click', () => {
  if (redoStack.length === 0) return;
  undoStack.push(cloneSnapshot());
  restoreSnapshot(redoStack.pop());
});

clearBtn.addEventListener('click', () => {
  const layer = getActiveLayer();
  if (!layer) return;
  saveHistory();
  layer.pixels = createEmptyPixelData(currentGridSize);
  renderCompositeGrid();
});

// Editable Palette Buttons
addSwatchBtn.addEventListener('click', () => {
  const color = colorPicker.value.toLowerCase();
  paletteColors.push(color);
  selectedSwatchIndex = paletteColors.length - 1;
  savePalette();
  renderEditablePalette();
});

replaceSwatchBtn.addEventListener('click', () => {
  if (paletteColors.length === 0) return;
  paletteColors[selectedSwatchIndex] = colorPicker.value.toLowerCase();
  savePalette();
  renderEditablePalette();
});

// Add Layer Button
addLayerBtn.addEventListener('click', () => {
  saveHistory();
  const newLayer = createLayer();
  layers.push(newLayer);
  activeLayerId = newLayer.id;
  renderLayersPanel();
  renderCompositeGrid();
});

// Export PNG (Merges all visible layers)
exportBtn.addEventListener('click', () => {
  const scale = currentGridSize === 32 ? 16 : 32;
  const canvas = document.createElement('canvas');
  canvas.width = currentGridSize * scale;
  canvas.height = currentGridSize * scale;

  const ctx = canvas.getContext('2d');

  // Draw from bottom layer to top layer
  layers.forEach((layer) => {
    if (!layer.visible) return;
    layer.pixels.forEach((color, index) => {
      if (!color) return;
      const x = (index % currentGridSize) * scale;
      const y = Math.floor(index / currentGridSize) * scale;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, scale, scale);
    });
  });

  const link = document.createElement('a');
  link.download = 'square-gradient-art.png';
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});

// 10. Initialize Editor
renderEditablePalette();
createGrid(currentGridSize);
