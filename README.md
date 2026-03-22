# NeuralPalace

<div align="center">

**Neural Palace - Visual Memory Navigation Tool**

*A Visual Memory Palace Navigator*

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Android-lightgrey.svg)]()
[![Release](https://img.shields.io/badge/release-v1.1-green.svg)](https://github.com/sideonkeibulllll/NeuralPalace-memory-palace/releases)

English | [简体中文](README_CN.md)

</div>

---

## Introduction

NeuralPalace is a visual navigation tool based on the memory palace technique, helping users build, manage, and navigate complex knowledge systems through spatial memory methods.

The Memory Palace (Method of Loci) is an ancient mnemonic technique that achieves efficient memorization by associating information with familiar spatial locations. NeuralPalace digitizes this technique, providing features like infinite canvas, node connections, and path planning, making the construction of memory palaces intuitive and efficient.

## Features

### Core Functions
- **Node System** - Create, edit, delete memory nodes with custom names, colors, and sizes
- **Smart Connections** - Direction-based automatic node recognition, connect by pointing arrows
- **Geometric Shapes** - Support for rectangles, circles, triangles as auxiliary markers
- **Infinite Canvas** - Boundary-free workspace with free zoom and pan

### Interaction Experience
- **Multi-mode Operations** - Select, pan, node, connection, shape tool modes
- **Quick Gestures** - Right-click drag to pan, scroll to zoom, double-click to edit
- **Android Support** - Long-press drag to pan, touch zoom

### Performance Optimization
- **QuadTree Spatial Index** - O(log n) node lookup efficiency
- **GPU Hardware Acceleration** - Full GPU acceleration enabled in Electron
- **Viewport Culling** - Render only visible area content
- **Node Caching** - Konva.js caching mechanism reduces redraws

### Data Management
- **JSON Export/Import** - Complete project data save and restore
- **PNG Export** - High-resolution image export

## Installation

### Windows Desktop

```bash
# Clone repository
git clone https://github.com/sideonkeibulllll/NeuralPalace-memory-palace.git
cd NeuralPalace-memory-palace

# Install dependencies
npm install

# Start application
npm start

# Build executable
npm run build:win
```

### Android

```bash
# Prepare web resources and sync to Android
npm run sync:android

# Open android directory in Android Studio to build
# Or use Gradle command line
cd android && ./gradlew assembleDebug
```

## User Guide

### Toolbar

| Tool | Shortcut | Description |
|------|----------|-------------|
| Select | - | Select, move, edit elements |
| Pan | - | Drag canvas |
| Node | - | Click to place memory nodes |
| Connection | - | Drag from node to create connection lines |
| Rectangle | - | Draw rectangular areas |
| Circle | - | Draw circular areas |
| Triangle | - | Draw triangular areas |

### Quick Operations

| Action | Windows | Android |
|--------|---------|---------|
| Zoom | Mouse scroll | Pinch to zoom |
| Pan | Right-click drag / Pan mode | Long-press 0.5s then drag |
| Edit Node | Double-click node | Double-click node |
| Delete | Delete / Backspace | Delete button |

### Node Editing

Double-click a node to open the edit panel:
- **Name** - Node label text
- **Color** - Node fill color
- **Size** - Node radius

### Connection Operations

1. Select the "Connection" tool
2. Press and drag from the starting node
3. Point the arrow toward the target node direction
4. Release mouse, automatically connects to the nearest node in that direction

Connections automatically skip intermediate nodes on the extension line.

## Technical Architecture

```
NeuralPalace
├── Electron      # Windows desktop application framework
├── Capacitor     # Cross-platform mobile app wrapper
├── Konva.js      # Canvas 2D rendering engine
└── QuadTree      # Spatial index data structure
```

### Performance Optimization Strategies

1. **Spatial Index** - QuadTree implementation for O(log n) lookup
2. **Layer Separation** - FastLayer for non-interactive grid layer
3. **Node Caching** - `node.cache()` enables GPU texture caching
4. **Throttled Updates** - Viewport data updates limited to 100ms intervals
5. **Hardware Acceleration** - Electron enables full GPU acceleration flags

## Project Structure

```
NeuralPalace-memory-palace/
├── main.js              # Electron main process
├── renderer.js          # Renderer process core logic
├── index.html           # Main page
├── styles.css           # Style file
├── build-web.js         # Web resource build script
├── capacitor.config.json # Capacitor configuration
├── icon.ico             # Windows application icon
├── icon.png             # Application icon PNG
├── android/             # Android project directory
├── web/                 # Web resource directory
├── dist/                # Build output directory
└── release/             # Release package directory
```

## Development

```bash
# Development mode
npm start

# Build Windows version
npm run build:win

# Sync Android resources
npm run sync:android
```

## License

[MIT License](LICENSE)

## Acknowledgments

- [Konva.js](https://konvajs.org/) - Powerful Canvas framework
- [Electron](https://www.electronjs.org/) - Cross-platform desktop applications
- [Capacitor](https://capacitorjs.com/) - Cross-platform mobile applications

---

<div align="center">

**Build your memory palace, one node at a time.**

</div>
