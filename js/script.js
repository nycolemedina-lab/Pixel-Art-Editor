
function createGrid(size) {
    // 1. Grab the container element from your HTML
    const grid = document.getElementById('pixel-grid');

    // Clear out any old pixels (useful if the user switches from 16x16 to 32x32)
    grid.innerHTML = '';

    // 2. Set the CSS grid columns using .style (note the backticks ` ` for ${size})
    grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    // 3. Standard JavaScript loop from 0 up to size * size
    for (let i = 0; i < size * size; i++) {
        const pixel = document.createElement('div');
        pixel.classList.add('pixel'); // Gives it a class so you can style it in CSS
        grid.appendChild(pixel);
    }
}

// 1. Grab elements from index.html
const grid = document.getElementById('pixel-grid');
const colorPicker = document.getElementById('color-picker');
const drawBtn = document.getElementById('draw-btn');
const eraseBtn = document.getElementById('erase-btn');
const clearBtn = document.getElementById('clear-btn');

// 2. Track the editor's current state
let isDrawing = false;
let currentMode = 'draw'; // 'draw' or 'erase'

// Stop drawing if the mouse button is released anywhere on the page
window.addEventListener('mouseup', () => {
    isDrawing = false;
});

// 3. Function that paints or erases a single pixel
function paintPixel(pixel) {
    if (currentMode === 'draw') {
        pixel.style.backgroundColor = colorPicker.value;
    } else if (currentMode === 'erase') {
        pixel.style.backgroundColor = ''; // Clears back to transparent/white
    }
}

// 4. Build the grid and attach listeners to each pixel
function createGrid(size) {
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    for (let i = 0; i < size * size; i++) {
        const pixel = document.createElement('div');
        pixel.classList.add('pixel');

        // Paint when first clicked
        pixel.addEventListener('mousedown', (e) => {
            e.preventDefault(); // Prevents accidental browser drag-and-drop
            isDrawing = true;
            paintPixel(pixel);
        });

        // Paint while dragging across other pixels
        pixel.addEventListener('mouseenter', () => {
            if (isDrawing) {
                paintPixel(pixel);
            }
        });

        grid.appendChild(pixel);
    }
}

// 5. Wire up the toolbar buttons
drawBtn.addEventListener('click', () => {
    currentMode = 'draw';
});

eraseBtn.addEventListener('click', () => {
    currentMode = 'erase';
});

clearBtn.addEventListener('click', () => {
    const pixels = document.querySelectorAll('.pixel');
    pixels.forEach((pixel) => {
        pixel.style.backgroundColor = '';
    });
});

// Start with a 16x16 canvas
createGrid(16);

// Grab the Export button and track the current grid size
const exportBtn = document.getElementById('export-btn');
let currentGridSize = 16;

// Inside your createGrid(size) function, remember to update:
// currentGridSize = size;

exportBtn.addEventListener('click', () => {
    const scale = 16; // Exports a 16x16 grid as a crisp 256x256 PNG
    const canvas = document.createElement('canvas');
    canvas.width = currentGridSize * scale;
    canvas.height = currentGridSize * scale;

    const ctx = canvas.getContext('2d');
    const pixels = document.querySelectorAll('.pixel');

    // Fill each painted pixel onto the hidden canvas
    pixels.forEach((pixel, index) => {
        const color = pixel.style.backgroundColor;
        if (color) {
            const x = (index % currentGridSize) * scale;
            const y = Math.floor(index / currentGridSize) * scale;
            ctx.fillStyle = color;
            ctx.fillRect(x, y, scale, scale);
        }
    });

    // Convert canvas to PNG and trigger download
    const link = document.createElement('a');
    link.download = 'square-gradient-art.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});
