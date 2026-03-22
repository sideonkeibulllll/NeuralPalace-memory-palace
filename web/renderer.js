class MemoryPalace {
    constructor() {
        this.stage = null;
        this.layer = null;
        this.currentTool = 'select';
        this.selectedShape = null;
        this.isDrawing = false;
        this.startPoint = null;
        this.tempShape = null;
        this.lineStartNode = null;
        this.nodes = [];
        this.lines = [];
        this.shapes = [];
        this.nodeIdCounter = 0;
        this.shapeIdCounter = 0;
        
        this.init();
    }

    init() {
        const container = document.getElementById('canvas-container');
        if (!container) {
            console.error('Canvas container not found!');
            return;
        }
        
        const width = container.clientWidth || 800;
        const height = container.clientHeight || 600;

        this.stage = new Konva.Stage({
            container: 'canvas-container',
            width: width,
            height: height,
            draggable: false
        });

        this.layer = new Konva.Layer();
        this.stage.add(this.layer);

        this.drawGrid();
        this.bindEvents();
        this.bindToolbarEvents();
        this.bindWindowEvents();
        
        console.log('Memory Palace initialized successfully!');
    }

    drawGrid() {
        const gridLayer = new Konva.Layer();
        const step = 40;
        const width = this.stage.width();
        const height = this.stage.height();

        for (let i = 0; i < width / step; i++) {
            gridLayer.add(new Konva.Line({
                points: [i * step, 0, i * step, height],
                stroke: 'rgba(255, 255, 255, 0.05)',
                strokeWidth: 1
            }));
        }

        for (let i = 0; i < height / step; i++) {
            gridLayer.add(new Konva.Line({
                points: [0, i * step, width, i * step],
                stroke: 'rgba(255, 255, 255, 0.05)',
                strokeWidth: 1
            }));
        }

        this.stage.add(gridLayer);
        gridLayer.moveToBottom();
    }

    getPointerPosition() {
        const pos = this.stage.getPointerPosition();
        if (!pos) return null;
        
        const scale = this.stage.scaleX();
        const stagePos = this.stage.position();
        
        return {
            x: (pos.x - stagePos.x) / scale,
            y: (pos.y - stagePos.y) / scale
        };
    }

    bindEvents() {
        this.stage.on('click tap', (e) => {
            const pos = this.getPointerPosition();
            if (!pos) return;
            this.handleCanvasClick(pos, e);
        });

        this.stage.on('mousedown touchstart', (e) => {
            const pos = this.getPointerPosition();
            if (!pos) return;
            this.handleMouseDown(pos, e);
        });

        this.stage.on('mousemove touchmove', (e) => {
            const pos = this.getPointerPosition();
            if (!pos) return;
            this.handleMouseMove(pos, e);
            this.updateStatusPosition(pos);
        });

        this.stage.on('mouseup touchend', (e) => {
            const pos = this.getPointerPosition();
            if (!pos) return;
            this.handleMouseUp(pos, e);
        });

        this.stage.on('wheel', (e) => {
            e.evt.preventDefault();
            const oldScale = this.stage.scaleX();
            const pointer = this.stage.getPointerPosition();
            if (!pointer) return;
            const scaleBy = 1.1;

            const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;
            const clampedScale = Math.max(0.1, Math.min(5, newScale));

            this.stage.scale({ x: clampedScale, y: clampedScale });
            const mousePointTo = {
                x: (pointer.x - this.stage.x()) / oldScale,
                y: (pointer.y - this.stage.y()) / oldScale
            };
            const newPos = {
                x: pointer.x - mousePointTo.x * clampedScale,
                y: pointer.y - mousePointTo.y * clampedScale
            };
            this.stage.position(newPos);
            this.stage.batchDraw();
            this.updateStatusZoom(clampedScale);
        });
    }

    handleCanvasClick(pos, e) {
        if (e.target !== this.stage) return;

        if (this.currentTool === 'node') {
            this.createNode(pos.x, pos.y);
        } else if (this.currentTool === 'select') {
            this.deselectAll();
        }
    }

    handleMouseDown(pos, e) {
        if (this.currentTool === 'pan') {
            this.stage.draggable(true);
            return;
        }

        if (['rect', 'circle', 'triangle'].includes(this.currentTool)) {
            this.isDrawing = true;
            this.startPoint = pos;
        }

        if (this.currentTool === 'line') {
            const clickedNode = this.findNodeAtPosition(pos);
            if (clickedNode) {
                this.lineStartNode = clickedNode;
                this.isDrawing = true;
                this.startPoint = { x: clickedNode.x(), y: clickedNode.y() };
            }
        }
    }

    handleMouseMove(pos, e) {
        if (!this.isDrawing || !this.startPoint) return;

        if (this.tempShape) {
            this.tempShape.destroy();
        }

        const width = pos.x - this.startPoint.x;
        const height = pos.y - this.startPoint.y;

        if (this.currentTool === 'rect') {
            this.tempShape = new Konva.Rect({
                x: width < 0 ? pos.x : this.startPoint.x,
                y: height < 0 ? pos.y : this.startPoint.y,
                width: Math.abs(width),
                height: Math.abs(height),
                stroke: '#e94560',
                strokeWidth: 2,
                fill: 'rgba(233, 69, 96, 0.1)'
            });
        } else if (this.currentTool === 'circle') {
            const radius = Math.sqrt(width * width + height * height);
            this.tempShape = new Konva.Circle({
                x: this.startPoint.x,
                y: this.startPoint.y,
                radius: radius,
                stroke: '#e94560',
                strokeWidth: 2,
                fill: 'rgba(233, 69, 96, 0.1)'
            });
        } else if (this.currentTool === 'triangle') {
            this.tempShape = new Konva.RegularPolygon({
                x: this.startPoint.x,
                y: this.startPoint.y,
                sides: 3,
                radius: Math.sqrt(width * width + height * height),
                stroke: '#e94560',
                strokeWidth: 2,
                fill: 'rgba(233, 69, 96, 0.1)'
            });
        } else if (this.currentTool === 'line' && this.lineStartNode) {
            this.tempShape = new Konva.Arrow({
                points: [this.startPoint.x, this.startPoint.y, pos.x, pos.y],
                stroke: '#e94560',
                strokeWidth: 2,
                fill: '#e94560',
                pointerLength: 10,
                pointerWidth: 10
            });
        }

        if (this.tempShape) {
            this.layer.add(this.tempShape);
            this.layer.draw();
        }
    }

    handleMouseUp(pos, e) {
        if (this.currentTool === 'pan') {
            this.stage.draggable(false);
        }

        if (this.isDrawing && this.tempShape) {
            if (this.currentTool !== 'line') {
                this.createShape(this.tempShape);
            }
            this.tempShape.destroy();
            this.tempShape = null;
        }

        if (this.currentTool === 'line' && this.lineStartNode) {
            const endNode = this.findNodeInDirection(this.startPoint, pos);
            if (endNode && endNode !== this.lineStartNode) {
                this.createLine(this.lineStartNode, endNode);
            }
            this.lineStartNode = null;
        }

        this.isDrawing = false;
        this.startPoint = null;
        this.layer.draw();
    }

    createNode(x, y) {
        const id = `node_${this.nodeIdCounter++}`;
        const node = new Konva.Group({
            id: id,
            x: x,
            y: y,
            draggable: this.currentTool === 'select',
            name: 'node'
        });

        const circle = new Konva.Circle({
            radius: 30,
            fill: '#4a90d9',
            stroke: '#ffffff',
            strokeWidth: 2,
            shadowColor: 'rgba(74, 144, 217, 0.5)',
            shadowBlur: 15,
            shadowOffset: { x: 0, y: 0 }
        });

        const label = new Konva.Text({
            text: `节点 ${this.nodeIdCounter}`,
            fontSize: 12,
            fill: '#ffffff',
            align: 'center',
            y: 40
        });
        label.x(-label.width() / 2);

        const zLabel = new Konva.Text({
            text: 'Z:0',
            fontSize: 10,
            fill: '#a0a0a0',
            y: 54
        });
        zLabel.x(-zLabel.width() / 2);

        node.add(circle, label, zLabel);

        node.on('click tap', (e) => {
            e.cancelBubble = true;
            if (this.currentTool === 'select') {
                this.selectNode(node);
            }
        });

        node.on('dragmove', () => {
            this.updateConnectedLines(node);
        });

        node.on('dblclick dbltap', () => {
            this.openNodeEditor(node);
        });

        this.nodes.push({
            id: id,
            shape: node,
            data: {
                name: `节点 ${this.nodeIdCounter}`,
                z: 0,
                color: '#4a90d9',
                size: 30
            }
        });

        this.layer.add(node);
        this.layer.draw();
    }

    createShape(tempShape) {
        const id = `shape_${this.shapeIdCounter++}`;
        
        let shape;
        const type = this.currentTool;
        
        if (type === 'rect') {
            shape = new Konva.Rect({
                x: tempShape.x(),
                y: tempShape.y(),
                width: tempShape.width(),
                height: tempShape.height(),
                fill: tempShape.fill(),
                stroke: tempShape.stroke(),
                strokeWidth: 2,
                draggable: this.currentTool === 'select',
                name: 'shape'
            });
        } else if (type === 'circle') {
            shape = new Konva.Circle({
                x: tempShape.x(),
                y: tempShape.y(),
                radius: tempShape.radius(),
                fill: tempShape.fill(),
                stroke: tempShape.stroke(),
                strokeWidth: 2,
                draggable: this.currentTool === 'select',
                name: 'shape'
            });
        } else if (type === 'triangle') {
            shape = new Konva.RegularPolygon({
                x: tempShape.x(),
                y: tempShape.y(),
                sides: 3,
                radius: tempShape.radius(),
                fill: tempShape.fill(),
                stroke: tempShape.stroke(),
                strokeWidth: 2,
                draggable: this.currentTool === 'select',
                name: 'shape'
            });
        }
        
        if (!shape) return;
        
        shape.id(id);
        
        const shapeData = {
            id: id,
            type: type,
            x: shape.x(),
            y: shape.y(),
            width: shape.width ? shape.width() : null,
            height: shape.height ? shape.height() : null,
            radius: shape.radius ? shape.radius() : null,
            fill: shape.fill(),
            stroke: shape.stroke()
        };

        shape.on('click tap', (e) => {
            e.cancelBubble = true;
            if (this.currentTool === 'select') {
                this.selectShape(shape);
            }
        });

        this.shapes.push({
            id: id,
            shape: shape,
            data: shapeData
        });

        this.layer.add(shape);
        this.layer.draw();
    }

    createLine(startNode, endNode) {
        const startPos = { x: startNode.x(), y: startNode.y() };
        const endPos = { x: endNode.x(), y: endNode.y() };

        const line = new Konva.Arrow({
            points: [startPos.x, startPos.y, endPos.x, endPos.y],
            stroke: '#e94560',
            strokeWidth: 2,
            fill: '#e94560',
            pointerLength: 10,
            pointerWidth: 10,
            name: 'line'
        });

        line.startNode = startNode;
        line.endNode = endNode;

        this.lines.push(line);
        this.layer.add(line);
        line.moveToBottom();
        this.layer.draw();
    }

    updateConnectedLines(node) {
        this.lines.forEach(line => {
            const points = line.points();
            if (line.startNode === node) {
                points[0] = node.x();
                points[1] = node.y();
            }
            if (line.endNode === node) {
                points[2] = node.x();
                points[3] = node.y();
            }
            line.points(points);
        });
        this.layer.draw();
    }

    findNodeAtPosition(pos) {
        let closestNode = null;
        let closestDistance = Infinity;
        
        for (const nodeData of this.nodes) {
            const node = nodeData.shape;
            const dx = pos.x - node.x();
            const dy = pos.y - node.y();
            const distance = Math.sqrt(dx * dx + dy * dy);
            const hitRadius = nodeData.data.size + 10;
            
            if (distance <= hitRadius && distance < closestDistance) {
                closestDistance = distance;
                closestNode = node;
            }
        }
        return closestNode;
    }

    findNodeInDirection(startPos, endPos) {
        const dx = endPos.x - startPos.x;
        const dy = endPos.y - startPos.y;
        const lineLength = Math.sqrt(dx * dx + dy * dy);
        
        if (lineLength < 20) return null;
        
        const dirX = dx / lineLength;
        const dirY = dy / lineLength;
        
        let bestNode = null;
        let bestScore = -Infinity;
        
        for (const nodeData of this.nodes) {
            const node = nodeData.shape;
            if (node === this.lineStartNode) continue;
            
            const nodeX = node.x();
            const nodeY = node.y();
            const toNodeX = nodeX - startPos.x;
            const toNodeY = nodeY - startPos.y;
            const distance = Math.sqrt(toNodeX * toNodeX + toNodeY * toNodeY);
            
            if (distance < 1) continue;
            
            const toDirX = toNodeX / distance;
            const toDirY = toNodeY / distance;
            const dotProduct = dirX * toDirX + dirY * toDirY;
            
            if (dotProduct > 0.5) {
                if (distance < lineLength * 0.8) continue;
                
                const score = dotProduct * 100 - distance * 0.01;
                if (score > bestScore) {
                    bestScore = score;
                    bestNode = node;
                }
            }
        }
        
        return bestNode;
    }

    selectNode(node) {
        this.deselectAll();
        this.selectedShape = node;
        
        const circle = node.children[0];
        circle.stroke('#e94560');
        circle.strokeWidth(3);
        
        this.layer.draw();
    }

    selectShape(shape) {
        this.deselectAll();
        this.selectedShape = shape;
        shape.stroke('#e94560');
        shape.strokeWidth(3);
        this.layer.draw();
    }

    deselectAll() {
        if (this.selectedShape) {
            if (this.selectedShape.name() === 'node') {
                const circle = this.selectedShape.children[0];
                circle.stroke('#ffffff');
                circle.strokeWidth(2);
            } else {
                this.selectedShape.stroke('#e94560');
                this.selectedShape.strokeWidth(2);
            }
            this.selectedShape = null;
        }
        this.layer.draw();
        this.hideNodeEditor();
    }

    openNodeEditor(node) {
        const nodeData = this.nodes.find(n => n.shape === node);
        if (!nodeData) return;

        const editor = document.getElementById('node-editor');
        editor.classList.remove('hidden');

        document.getElementById('node-name').value = nodeData.data.name;
        document.getElementById('node-z').value = nodeData.data.z;
        document.getElementById('node-color').value = nodeData.data.color;
        document.getElementById('node-size').value = nodeData.data.size;

        editor.currentNode = node;
    }

    hideNodeEditor() {
        document.getElementById('node-editor').classList.add('hidden');
    }

    applyNodeChanges() {
        const editor = document.getElementById('node-editor');
        const node = editor.currentNode;
        if (!node) return;

        const nodeData = this.nodes.find(n => n.shape === node);
        if (!nodeData) return;

        nodeData.data.name = document.getElementById('node-name').value;
        nodeData.data.z = parseInt(document.getElementById('node-z').value);
        nodeData.data.color = document.getElementById('node-color').value;
        nodeData.data.size = parseInt(document.getElementById('node-size').value);

        const circle = node.children[0];
        circle.fill(nodeData.data.color);
        circle.radius(nodeData.data.size);

        const label = node.children[1];
        label.text(nodeData.data.name);
        label.x(-label.width() / 2);

        const zLabel = node.children[2];
        zLabel.text(`Z:${nodeData.data.z}`);
        zLabel.x(-zLabel.width() / 2);

        this.layer.draw();
    }

    deleteSelected() {
        if (!this.selectedShape) return;

        if (this.selectedShape.name() === 'node') {
            const nodeId = this.selectedShape.id();
            this.lines = this.lines.filter(line => {
                if (line.startNode.id() === nodeId || line.endNode.id() === nodeId) {
                    line.destroy();
                    return false;
                }
                return true;
            });
            this.nodes = this.nodes.filter(n => n.shape !== this.selectedShape);
        } else if (this.selectedShape.name() === 'shape') {
            this.shapes = this.shapes.filter(s => s.shape !== this.selectedShape);
        } else if (this.selectedShape.name() === 'line') {
            this.lines = this.lines.filter(l => l !== this.selectedShape);
        }

        this.selectedShape.destroy();
        this.selectedShape = null;
        this.layer.draw();
    }

    setTool(tool) {
        this.currentTool = tool;
        
        const toolButtons = ['select', 'pan', 'node', 'line', 'rect', 'circle', 'triangle'];
        toolButtons.forEach(t => {
            const btn = document.getElementById(`btn-${t}`);
            if (btn) {
                btn.classList.remove('active');
            }
        });
        
        const activeBtn = document.getElementById(`btn-${tool}`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
        
        const toolNames = {
            'select': '选择',
            'pan': '平移',
            'node': '节点',
            'line': '连线',
            'rect': '矩形',
            'circle': '圆形',
            'triangle': '三角形'
        };
        document.getElementById('status-tool').textContent = `工具: ${toolNames[tool] || tool}`;
        
        this.updateDraggableState();
    }

    updateDraggableState() {
        const isDraggable = this.currentTool === 'select';
        
        this.nodes.forEach(n => {
            n.shape.draggable(isDraggable);
        });
        
        this.shapes.forEach(s => {
            s.shape.draggable(isDraggable);
        });
        
        this.layer.draw();
    }

    zoomIn() {
        const scale = Math.min(5, this.stage.scaleX() * 1.2);
        this.stage.scale({ x: scale, y: scale });
        this.stage.draw();
        this.updateStatusZoom(scale);
    }

    zoomOut() {
        const scale = Math.max(0.1, this.stage.scaleX() / 1.2);
        this.stage.scale({ x: scale, y: scale });
        this.stage.draw();
        this.updateStatusZoom(scale);
    }

    zoomReset() {
        this.stage.scale({ x: 1, y: 1 });
        this.stage.position({ x: 0, y: 0 });
        this.stage.draw();
        this.updateStatusZoom(1);
    }

    updateStatusZoom(scale) {
        document.getElementById('status-zoom').textContent = `缩放: ${Math.round(scale * 100)}%`;
    }

    updateStatusPosition(pos) {
        if (pos) {
            document.getElementById('status-position').textContent = `位置: ${Math.round(pos.x)}, ${Math.round(pos.y)}`;
        }
    }

    async exportPNG() {
        const scale = this.stage.scaleX();
        const pos = this.stage.position();
        
        this.stage.scale({ x: 1, y: 1 });
        this.stage.position({ x: 0, y: 0 });

        const dataURL = this.stage.toDataURL({ pixelRatio: 2 });

        this.stage.scale({ x: scale, y: scale });
        this.stage.position(pos);
        this.stage.draw();

        if (typeof require !== 'undefined') {
            const ipcRenderer = null;
            const result = await ipcRenderer.invoke('save-image', dataURL);
            if (result.success) {
                alert(`图片已保存到: ${result.path}`);
            }
        } else {
            const link = document.createElement('a');
            link.download = 'memory-palace.png';
            link.href = dataURL;
            link.click();
        }
    }

    async exportJSON() {
        const data = {
            version: '1.0',
            nodes: this.nodes.map(n => ({
                id: n.id,
                x: n.shape.x(),
                y: n.shape.y(),
                ...n.data
            })),
            lines: this.lines.map(l => ({
                startNodeId: l.startNode.id(),
                endNodeId: l.endNode.id()
            })),
            shapes: this.shapes.map(s => s.data)
        };

        const jsonData = JSON.stringify(data, null, 2);

        if (typeof require !== 'undefined') {
            const ipcRenderer = null;
            const result = await ipcRenderer.invoke('save-json', jsonData);
            if (result.success) {
                alert(`项目已保存到: ${result.path}`);
            }
        } else {
            const blob = new Blob([jsonData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = 'memory-palace.json';
            link.href = url;
            link.click();
            URL.revokeObjectURL(url);
        }
    }

    async importJSON() {
        let jsonData;

        if (typeof require !== 'undefined') {
            const ipcRenderer = null;
            const result = await ipcRenderer.invoke('load-json');
            if (!result.success) return;
            jsonData = result.data;
        } else {
            return;
        }

        try {
            const data = JSON.parse(jsonData);
            this.clearCanvas();
            this.loadData(data);
        } catch (e) {
            alert('无法解析项目文件');
        }
    }

    loadData(data) {
        if (data.nodes) {
            data.nodes.forEach(nodeData => {
                const id = nodeData.id || `node_${this.nodeIdCounter++}`;
                const node = new Konva.Group({
                    id: id,
                    x: nodeData.x,
                    y: nodeData.y,
                    draggable: this.currentTool === 'select',
                    name: 'node'
                });

                const circle = new Konva.Circle({
                    radius: nodeData.size || 30,
                    fill: nodeData.color || '#4a90d9',
                    stroke: '#ffffff',
                    strokeWidth: 2,
                    shadowColor: `rgba(74, 144, 217, 0.5)`,
                    shadowBlur: 15
                });

                const label = new Konva.Text({
                    text: nodeData.name || '节点',
                    fontSize: 12,
                    fill: '#ffffff',
                    align: 'center',
                    y: (nodeData.size || 30) + 10
                });
                label.x(-label.width() / 2);

                const zLabel = new Konva.Text({
                    text: `Z:${nodeData.z || 0}`,
                    fontSize: 10,
                    fill: '#a0a0a0',
                    y: (nodeData.size || 30) + 24
                });
                zLabel.x(-zLabel.width() / 2);

                node.add(circle, label, zLabel);

                node.on('click tap', (e) => {
                    e.cancelBubble = true;
                    if (this.currentTool === 'select') {
                        this.selectNode(node);
                    }
                });

                node.on('dragmove', () => {
                    this.updateConnectedLines(node);
                });

                node.on('dblclick dbltap', () => {
                    this.openNodeEditor(node);
                });

                this.nodes.push({
                    id: id,
                    shape: node,
                    data: {
                        name: nodeData.name || '节点',
                        z: nodeData.z || 0,
                        color: nodeData.color || '#4a90d9',
                        size: nodeData.size || 30
                    }
                });

                this.layer.add(node);
            });
        }

        if (data.lines) {
            data.lines.forEach(lineData => {
                const startNode = this.nodes.find(n => n.id === lineData.startNodeId);
                const endNode = this.nodes.find(n => n.id === lineData.endNodeId);
                if (startNode && endNode) {
                    this.createLine(startNode.shape, endNode.shape);
                }
            });
        }

        if (data.shapes) {
            data.shapes.forEach(shapeData => {
                let shape;
                if (shapeData.type === 'rect') {
                    shape = new Konva.Rect({
                        x: shapeData.x,
                        y: shapeData.y,
                        width: shapeData.width,
                        height: shapeData.height,
                        fill: shapeData.fill,
                        stroke: shapeData.stroke,
                        strokeWidth: 2,
                        draggable: this.currentTool === 'select',
                        name: 'shape'
                    });
                } else if (shapeData.type === 'circle') {
                    shape = new Konva.Circle({
                        x: shapeData.x,
                        y: shapeData.y,
                        radius: shapeData.radius,
                        fill: shapeData.fill,
                        stroke: shapeData.stroke,
                        strokeWidth: 2,
                        draggable: this.currentTool === 'select',
                        name: 'shape'
                    });
                } else if (shapeData.type === 'triangle') {
                    shape = new Konva.RegularPolygon({
                        x: shapeData.x,
                        y: shapeData.y,
                        sides: 3,
                        radius: shapeData.radius,
                        fill: shapeData.fill,
                        stroke: shapeData.stroke,
                        strokeWidth: 2,
                        draggable: this.currentTool === 'select',
                        name: 'shape'
                    });
                }

                if (shape) {
                    shape.on('click tap', (e) => {
                        e.cancelBubble = true;
                        if (this.currentTool === 'select') {
                            this.selectShape(shape);
                        }
                    });

                    this.shapes.push({
                        id: shapeData.id,
                        shape: shape,
                        data: shapeData
                    });

                    this.layer.add(shape);
                }
            });
        }

        this.layer.draw();
    }

    clearCanvas() {
        this.nodes.forEach(n => n.shape.destroy());
        this.lines.forEach(l => l.destroy());
        this.shapes.forEach(s => s.shape.destroy());
        this.nodes = [];
        this.lines = [];
        this.shapes = [];
        this.nodeIdCounter = 0;
        this.shapeIdCounter = 0;
        this.selectedShape = null;
        this.layer.draw();
    }

    bindToolbarEvents() {
        const toolButtons = ['select', 'pan', 'node', 'line', 'rect', 'circle', 'triangle'];
        toolButtons.forEach(tool => {
            const btn = document.getElementById(`btn-${tool}`);
            if (btn) {
                btn.addEventListener('click', () => this.setTool(tool));
            }
        });
        
        document.getElementById('btn-zoom-in').addEventListener('click', () => this.zoomIn());
        document.getElementById('btn-zoom-out').addEventListener('click', () => this.zoomOut());
        document.getElementById('btn-zoom-reset').addEventListener('click', () => this.zoomReset());
        
        document.getElementById('btn-export-png').addEventListener('click', () => this.exportPNG());
        document.getElementById('btn-export-json').addEventListener('click', () => this.exportJSON());
        document.getElementById('btn-import-json').addEventListener('click', () => this.importJSON());
        
        document.getElementById('btn-delete').addEventListener('click', () => this.deleteSelected());
        
        document.getElementById('btn-apply-node').addEventListener('click', () => this.applyNodeChanges());

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (document.activeElement.tagName !== 'INPUT') {
                    this.deleteSelected();
                }
            }
            if (e.key === 'Escape') {
                this.deselectAll();
                this.setTool('select');
            }
        });
    }

    bindWindowEvents() {
        window.addEventListener('resize', () => {
            const container = document.getElementById('canvas-container');
            if (container) {
                this.stage.width(container.clientWidth);
                this.stage.height(container.clientHeight);
                this.stage.draw();
            }
        });
    }
}

function initApp() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.memoryPalace = new MemoryPalace();
        });
    } else {
        window.memoryPalace = new MemoryPalace();
    }
}

initApp();
