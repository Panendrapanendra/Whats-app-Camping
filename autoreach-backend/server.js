const express = require('express');
const cors = require('cors');
const multer = require('multer');
const xlsx = require('xlsx');
// THE FIX: Removed the unstable 'Buttons' class that was crashing the client
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js'); 
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');
const os = require('os');

process.on('unhandledRejection', (reason) => console.error('⚠️ Unhandled Rejection:', reason));
process.on('uncaughtException', (error) => console.error('⚠️ Uncaught Exception:', error));

const app = express();

app.use(cors({
    origin: function(origin, callback) { return callback(null, true); },
    credentials: true
}));
app.use(express.json());

const APP_DATA_DIR = path.join(os.homedir(), 'AppData', 'Roaming', 'AutoReachAI');
const UPLOADS_DIR = path.join(APP_DATA_DIR, 'uploads');

if (!fs.existsSync(APP_DATA_DIR)) fs.mkdirSync(APP_DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const USERS_FILE = path.join(APP_DATA_DIR, 'users.json');
const HISTORY_FILE = path.join(APP_DATA_DIR, 'campaign_history.json');
const AUTH_PATH = path.join(APP_DATA_DIR, '.wwebjs_auth'); 
const CACHE_PATH = path.join(APP_DATA_DIR, '.wwebjs_cache'); 

const bundledUsers = path.join(__dirname, 'users.json');
if (!fs.existsSync(USERS_FILE) && fs.existsSync(bundledUsers)) fs.copyFileSync(bundledUsers, USERS_FILE);

const bundledHistory = path.join(__dirname, 'campaign_history.json');
if (!fs.existsSync(HISTORY_FILE) && fs.existsSync(bundledHistory)) fs.copyFileSync(bundledHistory, HISTORY_FILE);

const ADMIN_EMAIL = 'admin@1234.com';

function getActiveEmail(req) {
    if (req && req.headers && req.headers.cookie) {
        const match = req.headers.cookie.match(/(?:^|; )userSession=([^;]*)/);
        if (match) return decodeURIComponent(match[1]);
    }
    return ADMIN_EMAIL; 
}

function getUsers() {
    if (!fs.existsSync(USERS_FILE)) return [];
    try {
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        return (!data || data.trim() === '') ? [] : JSON.parse(data);
    } catch (e) { return []; }
}

function saveUser(user) {
    const users = getUsers();
    users.push(user);
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function getRawHistory() {
    if (!fs.existsSync(HISTORY_FILE)) return {};
    try {
        const data = fs.readFileSync(HISTORY_FILE, 'utf8');
        if (!data || data.trim() === '') return {};
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
            const migratedData = { [ADMIN_EMAIL]: parsed };
            fs.writeFileSync(HISTORY_FILE, JSON.stringify(migratedData, null, 2)); 
            return migratedData;
        }
        return parsed;
    } catch (e) { return {}; }
}

function getUserHistory(email) {
    const rawData = getRawHistory();
    return rawData[email] || [];
}

function saveToHistory(email, record) {
    const rawData = getRawHistory();
    if (!rawData[email]) rawData[email] = []; 
    rawData[email].push(record);
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(rawData, null, 2));
    return rawData[email];
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => { cb(null, UPLOADS_DIR); },
    filename: (req, file, cb) => { cb(null, Date.now() + path.extname(file.originalname)); }
});
const upload = multer({ storage: storage });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

let client, currentQr = null, isWaConnected = false, isWaAuthenticated = false, isLoggingOut = false; 
let campaignProgress = { isRunning: false, total: 0, current: 0, percent: 0, finished: false, report: null };

function getLocalBrowserExecutable() {
    const edgePaths = [
        "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
        "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
    ];
    const chromePaths = [
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
        path.join(os.homedir(), "AppData", "Local", "Google", "Chrome", "Application", "chrome.exe")
    ];

    for (let p of [...chromePaths, ...edgePaths]) {
        if (fs.existsSync(p)) return p;
    }
    return null;
}

function startWhatsAppClient() {
    console.log("\n🚀 Booting up WhatsApp Engine...");
    const localBrowserPath = getLocalBrowserExecutable();
    const puppeteerArgs = { 
        headless: true, 
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-accelerated-2d-canvas', '--no-first-run', '--no-zygote', '--disable-gpu', '--disable-extensions'] 
    };

    if (localBrowserPath) puppeteerArgs.executablePath = localBrowserPath; 

    client = new Client({
        authStrategy: new LocalAuth({ dataPath: APP_DATA_DIR }), 
        puppeteer: puppeteerArgs 
    });

    client.on('qr', (qr) => { qrcode.generate(qr, { small: true }); currentQr = qr; isWaConnected = false; isWaAuthenticated = false; });
    client.on('authenticated', () => { isWaAuthenticated = true; currentQr = null; });
    client.on('ready', () => { isWaConnected = true; isWaAuthenticated = true; currentQr = null; });
    client.on('disconnected', async (reason) => {
        isWaConnected = false; isWaAuthenticated = false; currentQr = null;
        if (!isLoggingOut) { try { await client.destroy(); } catch (e) {} setTimeout(startWhatsAppClient, 3000); }
    });
    client.initialize().catch(async (e) => {
        if (!isLoggingOut) { try { await client.destroy(); } catch (err) {} setTimeout(startWhatsAppClient, 5000); }
    });
}
startWhatsAppClient();

function normalizePhoneNumber(rawCell) {
    if (!rawCell) return null;
    let cleaned = rawCell.toString().replace(/\D/g, '').replace(/^0+/, '');
    if (cleaned.length === 10) return `91${cleaned}`;
    if (cleaned.length === 12 && cleaned.startsWith('91')) return cleaned;
    return (cleaned.length > 8 && cleaned.length < 15) ? cleaned : null;
}

app.post('/api/register', (req, res) => {
    const { email, password } = req.body;
    if (getUsers().find(u => u.email === email)) return res.status(400).json({ error: "User already exists!" });
    saveUser({ email, password }); res.json({ success: true, message: "Registration successful!" });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = getUsers().find(u => u.email === email && u.password === password);
    if (user) { 
        res.cookie('userSession', email, { maxAge: 86400000, httpOnly: false, sameSite: 'lax' });
        res.json({ success: true, role: (email === ADMIN_EMAIL) ? 'admin' : 'user' }); 
    } else res.status(401).json({ error: "Invalid credentials" });
});

app.get('/api/wa-status', (req, res) => res.json({ connected: isWaConnected, authenticated: isWaAuthenticated, qr: currentQr }));

app.get('/api/profile', async (req, res) => {
    try {
        let phone = null, picture = null;
        if (isWaConnected && client && client.info) {
            const widInfo = client.info.wid || client.info.me;
            if (widInfo) { phone = widInfo.user; try { picture = await client.getProfilePicUrl(widInfo._serialized); } catch (e) {} } 
            else phone = client.info.pushname || "Connected";
        }
        res.json({ email: getActiveEmail(req), phone, picture });
    } catch (error) { res.json({ email: getActiveEmail(req), phone: null, picture: null }); }
});

app.get('/api/admin/users', (req, res) => {
    if (getActiveEmail(req) !== ADMIN_EMAIL) return res.status(403).json({ error: "Unauthorized" });
    res.json(getUsers().map(u => ({ email: u.email })));
});

app.delete('/api/admin/users/:email', (req, res) => {
    if (getActiveEmail(req) !== ADMIN_EMAIL) return res.status(403).json({ error: "Unauthorized" });
    const targetEmail = req.params.email;
    if (targetEmail === ADMIN_EMAIL) return res.status(400).json({ error: "Cannot delete Master" });
    
    let users = getUsers();
    const initialCount = users.length;
    users = users.filter(u => u.email !== targetEmail);
    if (users.length < initialCount) { 
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2)); 
        const rawHistory = getRawHistory();
        if(rawHistory[targetEmail]) {
            delete rawHistory[targetEmail];
            fs.writeFileSync(HISTORY_FILE, JSON.stringify(rawHistory, null, 2));
        }
        res.json({ success: true }); 
    } else { res.status(404).json({ error: "User not found" }); }
});

app.post('/api/logout', async (req, res) => {
    try {
        isLoggingOut = true; isWaConnected = false; isWaAuthenticated = false; currentQr = null; 
        res.clearCookie('userSession'); 
        if (client) { try { await client.logout(); } catch (e) {} try { await client.destroy(); } catch (e) {} }
        await delay(2000);
        [AUTH_PATH, CACHE_PATH].forEach(p => { if (fs.existsSync(p)) try { fs.rmSync(p, { recursive: true, force: true }); } catch (err) {} });
        isLoggingOut = false; startWhatsAppClient(); res.json({ success: true });
    } catch (error) { res.status(500).json({ error: "Failed to disconnect" }); }
});

app.get('/api/history', (req, res) => res.json(getUserHistory(getActiveEmail(req))));

app.delete('/api/history/:index', (req, res) => {
    const email = getActiveEmail(req);
    const index = parseInt(req.params.index, 10);
    let rawData = getRawHistory();
    if (!rawData[email]) rawData[email] = [];
    if (index >= 0 && index < rawData[email].length) { 
        rawData[email].splice(index, 1); 
        fs.writeFileSync(HISTORY_FILE, JSON.stringify(rawData, null, 2)); 
    }
    res.json(rawData[email]); 
});

app.delete('/api/history', (req, res) => {
    const email = getActiveEmail(req);
    let rawData = getRawHistory();
    rawData[email] = []; 
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(rawData, null, 2)); 
    res.json([]); 
});

app.get('/api/progress', (req, res) => res.json(campaignProgress));

app.post('/api/run-campaign', upload.fields([{ name: 'contacts', maxCount: 1 }, { name: 'media', maxCount: 1 }]), async (req, res) => {
    if (!isWaConnected) return res.status(400).json({ error: "WhatsApp is not connected!" });

    try {
        const activeEmail = getActiveEmail(req); 
        const messageTemplate = req.body.message || "";
        const manualNumber = req.body.manualNumber; 
        const btn1 = req.body.btn1;
        const btn2 = req.body.btn2;
        const btn3 = req.body.btn3;
        
        const contactsFile = req.files?.['contacts']?.[0];
        const mediaFile = req.files?.['media']?.[0];

        let validContacts = [];

        // Parse Excel if provided
        if (contactsFile) {
            const workbook = xlsx.readFile(contactsFile.path);
            const rawRows = xlsx.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: "" });
            rawRows.forEach(row => {
                let targetNumber = null;
                for (let key in row) {
                    let num = normalizePhoneNumber(row[key]);
                    if (num) { targetNumber = num; break; }
                }
                if (targetNumber) { validContacts.push({ number: targetNumber, data: row }); }
            });
        }

        // Add Manual Number if provided
        if (manualNumber) {
            const normalizedManual = normalizePhoneNumber(manualNumber);
            if (normalizedManual) validContacts.push({ number: normalizedManual, data: {} });
        }

        if (validContacts.length === 0) {
            return res.status(400).json({ error: "No valid contacts found! Please upload a file or enter a valid number." });
        }

        let media = null;
        if (mediaFile) {
            media = new MessageMedia(mediaFile.mimetype, fs.readFileSync(mediaFile.path).toString('base64'), mediaFile.originalname);
        }

        campaignProgress = { isRunning: true, total: validContacts.length, current: 0, percent: 0, finished: false, report: null };
        res.json({ status: "started" });

        (async () => {
            try {
                let successCount = 0, failedNumbers = [];

                for (let i = 0; i < validContacts.length; i++) {
                    if (!campaignProgress.isRunning) break; 

                    campaignProgress.current = i + 1;
                    campaignProgress.percent = Math.round((campaignProgress.current / campaignProgress.total) * 100);

                    try {
                        const contactInfo = validContacts[i];
                        const verifiedId = await client.getNumberId(contactInfo.number);

                        if (verifiedId) {
                            let finalMessage = messageTemplate;
                            
                            // Inject Variables
                            if (finalMessage && Object.keys(contactInfo.data).length > 0) {
                                for (const [key, value] of Object.entries(contactInfo.data)) {
                                    const regex = new RegExp(`\\{${key}\\}`, 'gi');
                                    finalMessage = finalMessage.replace(regex, String(value));
                                }
                            }

                            // THE FIX: Safe Text-Menu generation to prevent App Crashes
                            if (btn1 || btn2 || btn3) {
                                finalMessage += "\n\n_Options:_\n";
                                if (btn1) finalMessage += `► ${btn1}\n`;
                                if (btn2) finalMessage += `► ${btn2}\n`;
                                if (btn3) finalMessage += `► ${btn3}\n`;
                                finalMessage += "\n_(Reply to interact)_";
                            }

                            // Send safely as standard media or text
                            await client.sendMessage(verifiedId._serialized, media || finalMessage, media ? { caption: finalMessage } : {});

                            successCount++;
                            const randomDelay = Math.floor(Math.random() * (12000 - 5000 + 1) + 5000);
                            await delay(randomDelay); 
                        } else {
                            failedNumbers.push(contactInfo.number);
                        }
                    } catch (err) { failedNumbers.push(validContacts[i].number); }
                }

                campaignProgress.isRunning = false;
                const newRecord = { date: new Date().toISOString(), total: validContacts.length, successCount, failedNumbers };
                saveToHistory(activeEmail, newRecord);
                
                campaignProgress.report = newRecord;
                campaignProgress.finished = true; 

            } catch (bgError) {
                console.error("Background Engine Error:", bgError);
                campaignProgress.isRunning = false;
                campaignProgress.finished = true;
            } finally {
                if (contactsFile && fs.existsSync(contactsFile.path)) fs.unlinkSync(contactsFile.path);
                if (mediaFile && fs.existsSync(mediaFile.path)) fs.unlinkSync(mediaFile.path);
            }
        })();

    } catch (error) { 
        campaignProgress.isRunning = false; res.status(500).json({ error: "Internal Server Error" }); 
    }
});

app.use(express.static(path.join(__dirname, 'dist')));
app.use((req, res) => { res.sendFile(path.join(__dirname, 'dist', 'index.html')); });

const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Node API running on http://localhost:${PORT}`));