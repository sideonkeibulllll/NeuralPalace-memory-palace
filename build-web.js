const fs = require('fs');
const path = require('path');

const webDir = path.join(__dirname, 'web');
if (!fs.existsSync(webDir)) {
    fs.mkdirSync(webDir, { recursive: true });
}

const filesToCopy = ['index.html', 'styles.css', 'renderer.js'];

filesToCopy.forEach(file => {
    const src = path.join(__dirname, file);
    const dest = path.join(webDir, file);
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
        console.log(`Copied: ${file}`);
    }
});

const indexHtml = fs.readFileSync(path.join(webDir, 'index.html'), 'utf-8');

const webIndexHtml = indexHtml
    .replace(/<script src="renderer\.js"><\/script>/, '<script src="renderer.js"></script>')
    .replace(/const Konva = require\(['"]konva['"]\);?/g, '')
    .replace(/const \{ ipcRenderer \} = require\(['"]electron['"]\);?/g, 'const ipcRenderer = null;');

const konvaScript = '    <script src="https://unpkg.com/konva@9/konva.min.js"></script>\n';
const finalHtml = webIndexHtml.replace('</head>', konvaScript + '</head>');

fs.writeFileSync(path.join(webDir, 'index.html'), finalHtml);

const rendererJs = fs.readFileSync(path.join(__dirname, 'renderer.js'), 'utf-8');
const webRendererJs = rendererJs
    .replace(/const Konva = require\(['"]konva['"]\);?/g, '')
    .replace(/const \{ ipcRenderer \} = require\(['"]electron['"]\);?/g, 'const ipcRenderer = null;');

fs.writeFileSync(path.join(webDir, 'renderer.js'), webRendererJs);

console.log('Web build completed!');
