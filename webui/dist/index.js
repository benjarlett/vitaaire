"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const child_process_1 = require("child_process");
const app = (0, express_1.default)();
const port = process.env.PORT || 3002;
// Add express.json() middleware to parse JSON request bodies
app.use(express_1.default.json());
const clientDistPath = path_1.default.join(process.cwd(), 'client/dist');
console.log('Client Dist Path:', clientDistPath); // Debug log
app.get('/api/status', (req, res) => {
    res.json({ message: 'API is running' });
});
// GET /api/volume - Get current volume level using pactl
app.get('/api/volume', (req, res) => {
    (0, child_process_1.exec)('pactl get-sink-volume @DEFAULT_SINK@', (error, stdout, stderr) => {
        if (error) {
            console.error(`exec error: ${error}`);
            console.error(`pactl stderr: ${stderr}`); // Log stderr
            return res.status(500).json({ error: 'Failed to get volume' });
        }
        // Parse pactl output to get volume percentage
        const match = stdout.match(/(\d+)%/);
        if (match && match[1]) {
            const volume = parseInt(match[1], 10);
            res.json({ volume });
        }
        else {
            res.status(500).json({ error: 'Failed to parse volume output' });
        }
    });
});
// POST /api/volume - Set volume level using pactl
app.post('/api/volume', (req, res) => {
    const { volume } = req.body; // Assuming volume is sent in the request body
    if (typeof volume !== 'number' || volume < 0 || volume > 100) {
        return res.status(400).json({ error: 'Invalid volume level' });
    }
    (0, child_process_1.exec)(`pactl set-sink-volume @DEFAULT_SINK@ ${volume}%`, (error, stdout, stderr) => {
        if (error) {
            console.error(`exec error: ${error}`);
            console.error(`pactl stderr: ${stderr}`); // Log stderr
            return res.status(500).json({ error: 'Failed to set volume' });
        }
        res.json({ message: `Volume set to ${volume}%` });
    });
});
// POST /api/playback/toggle - Toggle play/pause state for raspotify
app.post('/api/playback/toggle', (req, res) => {
    (0, child_process_1.exec)('pgrep librespot', (error, stdout, stderr) => {
        if (error || !stdout) {
            console.error(`pgrep librespot error: ${error || 'No librespot process found'}`);
            return res.status(500).json({ error: 'Raspotify process not found' });
        }
        const pid = stdout.trim();
        (0, child_process_1.exec)(`ps -o stat= -p ${pid}`, (statusError, statusStdout, statusStderr) => {
            if (statusError) {
                console.error(`ps error: ${statusError}`);
                return res.status(500).json({ error: 'Failed to get raspotify status' });
            }
            const status = statusStdout.trim();
            let command = '';
            if (status.includes('T')) { // 'T' means stopped/paused
                command = `sudo /bin/kill -SIGCONT ${pid}`; // Resume using sudo
            }
            else {
                command = `sudo /bin/kill -SIGSTOP ${pid}`; // Pause using sudo
            }
            (0, child_process_1.exec)(command, (killError, killStdout, killStderr) => {
                if (killError) {
                    console.error(`kill error: ${killError}`);
                    console.error(`kill stderr: ${killStderr}`);
                    return res.status(500).json({ error: 'Failed to toggle playback' });
                }
                res.json({ message: `Playback toggled for PID ${pid}` });
            });
        });
    });
});
// Serve static files from the React app's 'dist' directory
app.use(express_1.default.static(clientDistPath));
// Fallback middleware for all other requests: serve the React app's index.html
app.use((req, res, next) => {
    // If the request is not for an API route, serve index.html
    if (!req.path.startsWith('/api')) {
        const indexPath = path_1.default.join(clientDistPath, 'index.html');
        console.log('Attempting to send index.html from fallback middleware:', indexPath); // Debug log
        res.sendFile(indexPath, (err) => {
            if (err) {
                console.error('Error sending index.html from fallback middleware:', err.stack); // Debug log the full error stack
                res.status(500).send('Error serving index.html');
            }
        });
    }
    else {
        next(); // Continue to next middleware/route if it's an API route
    }
});
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
