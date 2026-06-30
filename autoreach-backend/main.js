const { app, BrowserWindow } = require('electron');
const path = require('path');

// 1. This silently starts your Express backend & WhatsApp engine in the background
require('./server.js'); 

let mainWindow;

function createWindow() {
    // 2. This creates the sleek Windows desktop window
    mainWindow = new BrowserWindow({
        width: 1366,
        height: 800,
        title: "AutoReach AI",
        autoHideMenuBar: true, // Hides the ugly File/Edit/View menu
        icon: path.join(__dirname, 'dist', 'favicon.ico'), // Optional: Add an icon if you have one
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    // 3. We give the backend 1.5 seconds to fully boot up, then load the UI!
    setTimeout(() => {
        mainWindow.loadURL('http://localhost:3000');
    }, 1500);

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Start the app
app.whenReady().then(createWindow);

// Completely kill the Node backend when the user clicks the 'X' to close the window
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
        process.exit(0); 
    }
});