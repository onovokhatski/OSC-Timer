// electron/osc.cjs
const osc = require("osc");

/**
 * Create an OSC UDP server.
 *
 * @param {Object} options
 * @param {number} [options.localPort=9000] Port to listen on.
 * @param {string} [options.localAddress="0.0.0.0"] Local bind address.
 * @param {string} [options.remoteAddress="127.0.0.1"] Default remote address to send to.
 * @param {number} [options.remotePort=9001] Default remote port to send to.
 * @param {(msg: any) => void} [options.onMessage] Callback for incoming OSC messages.
 * @param {boolean} [options.logIncoming=true] Log incoming OSC messages to console.
 * @param {boolean} [options.logReady=true] Log ready/bind info to console.
 */
function createOSCServer(options = {}) {
    const {
        localPort = 9000,
        localAddress = "0.0.0.0",
        remoteAddress = "127.0.0.1",
        remotePort = 9001,

        // default avoids ESLint "unused property onMessage" in callers
        onMessage = () => {},

        logIncoming = true,
        logReady = true,
    } = options;

    const udpPort = new osc.UDPPort({
        localAddress,
        localPort,
        remoteAddress,
        remotePort,
        metadata: true,
    });

    // Incoming OSC messages
    udpPort.on("message", (msg, info) => {
        if (logIncoming) {
            const args = Array.isArray(msg.args)
                ? msg.args.map((a) => a?.value)
                : [];
            console.log("[OSC] →", msg.address, args, info?.address ? `from ${info.address}:${info.port}` : "");
        }
        onMessage(msg, info);
    });

    udpPort.on("ready", () => {
        if (!logReady) return;
        console.log(`[OSC] Listening on ${localAddress}:${localPort}`);
        console.log(`[OSC] Sending to ${remoteAddress}:${remotePort}`);
    });

    udpPort.on("error", (err) => {
        console.error("[OSC] UDPPort error:", err);
    });

    udpPort.open();

    /**
     * Send an OSC float message.
     * @param {string} address
     * @param {number|null} value
     * @param {{remoteAddress?: string, remotePort?: number}} [overrides]
     */
    function send(address, value = 0, overrides = {}) {
        const ra = overrides.remoteAddress ?? remoteAddress;
        const rp = overrides.remotePort ?? remotePort;

        udpPort.send(
            {
                address,
                args: [{ type: "f", value: Number(value) || 0 }],
            },
            ra,
            rp
        );
    }

    /**
     * Send an OSC string message.
     * @param {string} address
     * @param {string} text
     * @param {{remoteAddress?: string, remotePort?: number}} [overrides]
     */
    function sendText(address, text = "", overrides = {}) {
        const ra = overrides.remoteAddress ?? remoteAddress;
        const rp = overrides.remotePort ?? remotePort;

        udpPort.send(
            {
                address,
                args: [{ type: "s", value: String(text ?? "") }],
            },
            ra,
            rp
        );
    }

    // returning udpPort sometimes helps for debugging/closing
    return { send, sendText, udpPort };
}

module.exports = { createOSCServer };
