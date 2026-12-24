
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
