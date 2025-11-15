// electron/wsServer.cjs
const WebSocket = require('ws');

function createTimerWSServer(port = 12345) {
    const wss = new WebSocket.Server({ port });

    const clients = new Set();

    wss.on('connection', (ws) => {
        clients.add(ws);

        ws.on('close', () => {
            clients.delete(ws);
        });
    });

    function broadcast(state) {
        const payload = JSON.stringify(state);
        for (const ws of clients) {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(payload);
            }
        }
    }

    return { broadcast, wss };
}

module.exports = { createTimerWSServer };
