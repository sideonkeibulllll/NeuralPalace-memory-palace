const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

app.disableHardwareAcceleration(false);
app.commandLine.appendSwitch('ignore-gpu-blacklist');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('enable-native-gpu-memory-buffers');

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        },
        icon: path.join(__dirname, 'icon.ico'),
        title: 'Memory Palace Navigator'
    });

    mainWindow.loadFile('index.html');
    mainWindow.webContents.openDevTools();

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

ipcMain.handle('save-image', async (event, dataUrl) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        title: '保存图片',
        defaultPath: 'memory-palace.png',
        filters: [
            { name: 'PNG Image', extensions: ['png'] },
            { name: 'JPEG Image', extensions: ['jpg', 'jpeg'] }
        ]
    });

    if (!result.canceled && result.filePath) {
        const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '');
        fs.writeFileSync(result.filePath, Buffer.from(base64Data, 'base64'));
        return { success: true, path: result.filePath };
    }
    return { success: false };
});

ipcMain.handle('save-json', async (event, jsonData) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        title: '保存项目',
        defaultPath: 'memory-palace.json',
        filters: [
            { name: 'JSON File', extensions: ['json'] }
        ]
    });

    if (!result.canceled && result.filePath) {
        fs.writeFileSync(result.filePath, jsonData, 'utf-8');
        return { success: true, path: result.filePath };
    }
    return { success: false };
});

ipcMain.handle('load-json', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: '打开项目',
        filters: [
            { name: 'JSON File', extensions: ['json'] }
        ],
        properties: ['openFile']
    });

    if (!result.canceled && result.filePaths.length > 0) {
        const content = fs.readFileSync(result.filePaths[0], 'utf-8');
        return { success: true, data: content, path: result.filePaths[0] };
    }
    return { success: false };
});
