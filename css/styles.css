/* ==========================================================================
   Base styles for Square Gradient - Pixel Art Editor
   ========================================================================== */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Courier New', monospace;
  background-color: #f4f7f8;
  color: #1a252c;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 1.5rem 1rem;
  gap: 1rem;
}

header h1 {
  font-size: 1.6rem;
  text-align: center;
}

main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: 100%;
  max-width: 900px;
}

/* Toolbar & Controls */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
  justify-content: center;
}

button,
select {
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: bold;
  padding: 0.45rem 0.75rem;
  background-color: #ffffff;
  color: #1a252c;
  border: 2px solid #1a252c;
  cursor: pointer;
}

button:hover:not(:disabled),
select:hover {
  background-color: #e6eef0;
}

button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

button.active {
  background-color: #1a252c;
  color: #ffffff;
}

.small-btn {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
}

#export-btn {
  background-color: #fe7a15;
  color: #ffffff;
  border-color: #1a252c;
}

#export-btn:hover {
  background-color: #e06305;
}

input[type="color"] {
  width: 38px;
  height: 32px;
  border: 2px solid #1a252c;
  padding: 0;
  cursor: pointer;
  background: none;
}

/* Editable Palette Bar */
.palette-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  font-weight: bold;
}

.recent-label {
  margin-left: 0.5rem;
}

.swatch-list {
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
  align-items: center;
}

.swatch-wrapper {
  position: relative;
  display: inline-flex;
}

.swatch {
  width: 24px;
  height: 24px;
  border: 2px solid #1a252c;
  padding: 0;
  cursor: pointer;
}

.swatch.selected {
  outline: 2px solid #fe7a15;
  outline-offset: 1px;
}

.swatch-delete {
  position: absolute;
  top: -7px;
  right: -7px;
  width: 14px;
  height: 14px;
  padding: 0;
  font-size: 10px;
  line-height: 1;
  border: 1px solid #1a252c;
  background: #ffffff;
  color: #1a252c;
  display: none;
  align-items: center;
  justify-content: center;
}

.swatch-wrapper:hover .swatch-delete {
  display: flex;
}

/* Workspace Layout (Canvas + Layers) */
.workspace {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 1.25rem;
  width: 100%;
  flex-wrap: wrap;
}

/* Pixel Grid */
#pixel-grid {
  display: grid;
  width: 480px;
  height: 480px;
  max-width: 95vw;
  aspect-ratio: 1 / 1;
  border: 3px solid #1a252c;
  background-color: #ffffff;
  background-image:
    linear-gradient(45deg, #eaeaea 25%, transparent 25%),
    linear-gradient(-45deg, #eaeaea 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #eaeaea 75%),
    linear-gradient(-45deg, transparent 75%, #eaeaea 75%);
  background-size: 16px 16px;
  background-position: 0 0, 0 8px, 8px -8px, -8px 0;
  image-rendering: pixelated;
  user-select: none;
  touch-action: none;
}

.pixel {
  border: 1px solid rgba(0, 0, 0, 0.08);
  cursor: crosshair;
}

#pixel-grid.no-grid .pixel {
  border: none;
}

/* Layers Panel */
.layers-panel {
  width: 240px;
  max-width: 95vw;
  background: #ffffff;
  border: 3px solid #1a252c;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.layers-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #1a252c;
  padding-bottom: 0.4rem;
}

.layers-header h2 {
  font-size: 1rem;
}

.layers-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  max-height: 380px;
  overflow-y: auto;
}

.layer-item {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.35rem;
  border: 2px solid #cfd8dc;
  background: #f9fbfc;
  cursor: pointer;
}

.layer-item.active {
  border-color: #fe7a15;
  background: #fff3e6;
}

.layer-name {
  flex: 1;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: bold;
  border: none;
  background: transparent;
  color: #1a252c;
  min-width: 0;
  padding: 0.15rem;
}

.layer-name:focus {
  outline: 1px solid #1a252c;
  background: #ffffff;
}

.layer-btn {
  padding: 0.15rem 0.35rem;
  font-size: 0.7rem;
  border: 1px solid #1a252c;
}

.layer-btn.hidden-layer {
  opacity: 0.4;
}

footer {
  margin-top: auto;
  font-size: 0.85rem;
  color: #4a5a63;
}
