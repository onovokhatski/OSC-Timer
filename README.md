# OSC Timer

A professional timer application for live events, broadcasts, and presentations. Features OSC (Open Sound Control) protocol support, WebSocket synchronization, and HTTP server for external displays.

## Features

- **Multiple Timer Modes**: Count up, countdown, and external value modes
- **OSC Protocol Support**: Full control via OSC commands (QLab, Companion, TouchOSC, etc.)
- **WebSocket Synchronization**: Real-time sync across multiple displays
- **HTTP Server**: External timer page accessible via web browser
- **Customizable UI**: Multiple design themes, colors, fonts, and sizes
- **Error Handling**: Robust error boundaries and graceful degradation

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd osc-timer

# Install dependencies
npm install
```

### Development

```bash
# Run both renderer (Vite dev server) and Electron app
npm run dev

# Run only renderer (Vite dev server on http://localhost:5173)
npm run dev:renderer

# Run only Electron app
npm run dev:electron
```

### Build

```bash
# Build React app for production
npm run build

# Build Electron application (creates distributable)
npm run dist

# Run production build locally
npm start
```

### Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

---

## Architecture

OSC Timer is built as an Electron application with the following architecture:

### Main Process (`electron/main.cjs`)
- Manages timer engine (`TimerEngine`)
- Handles IPC communication with renderer
- Runs OSC UDP server (port 9000)
- Runs WebSocket server (port 12345)
- Runs HTTP server (port 7010) for external timer display
- Broadcasts timer state to all connected clients

### Preload Script (`electron/preload.cjs`)
- Bridges Electron IPC and renderer process
- Exposes `window.oscTimerAPI` for React components
- Implements context isolation for security

### Renderer Process (`src/`)
- React 19 application with TypeScript
- Custom hooks for timer state management
- Multiple design themes (classic, minimal, circular)
- Settings persistence via localStorage

### Key Components

- **TimerEngine**: Core timer logic (count up, countdown, external)
- **TimerAPI**: Unified command interface for OSC, IPC, and internal triggers
- **WebSocket Server**: Broadcasts timer state to external displays
- **HTTP Server**: Serves `/timer` page for browser-based displays

---

## OSC Protocol Documentation

This section describes the OSC (Open Sound Control) protocol implemented in OSC Timer. The protocol is intentionally simple, explicit, and mirrors the logic of the application's UI.

### Network Settings

**OSC Input (to the Timer app)**
- Address: `udp://<your-computer-ip>:9000`
- Default listening port: `9000`
- Can be configured in the app settings

**OSC Output (from the Timer app)**
- Address: `udp://127.0.0.1:9001`
- Default sending port: `9001`
- Can be configured in the app settings

All OSC communication uses UDP.

---

## 🚀 OSC Commands

### ▶️ Start Timer

**Command**: `/timer/start`

**Behavior**:
- If the timer is in count up mode → starts counting upward
- If the timer is in countdown mode → starts the countdown using the currently configured duration
- If the timer is in external mode → ignored

This command behaves exactly like pressing the Start button in the UI.

---

### ⏹ Stop Timer

**Command**: `/timer/stop`

Stops the timer regardless of the mode. This pauses the timer but preserves the current value.

---

### 🔄 Reset Timer

**Command**: `/timer/reset`

Resets the timer to its initial state:
- **Count up mode** → resets to 00:00
- **Countdown mode** → resets to configured duration
- **External mode** → resets to 00:00

This command does not start the timer.

---

### 🔁 Mode Selection Commands

These commands only change the timer mode. You must call `/timer/start` to begin the countdown or count up.

#### Count Up Mode

**Command**: `/timer/mode/countup`

Switches to count-up mode. Does not start the timer.

#### Countdown Mode

**Command**: `/timer/mode/countdown`

Switches to countdown mode. Duration remains whatever was last set (default is 0). Does not start the timer.

#### External Mode

**Command**: `/timer/mode/external`

Switches timer into external mode:
- Internal timer stops
- Timer shows only values provided by `/timer/setExternal`

---

### ⏱ Countdown Duration & External Time

#### Set Countdown Duration (seconds)

**Command**: `/timer/setCountdown <seconds>`

**Example**:
```
/timer/setCountdown 90
```

This sets a 1 minute 30 second countdown without starting it.

**To start**:
```
/timer/start
```

#### Set External Time Value (seconds)

**Command**: `/timer/setExternal <seconds>`

**Example**:
```
/timer/setExternal 12.5
```

In external mode, this value appears immediately on screen.

---

### 🎨 Display & HTTP Control Commands

These commands allow remote control of the timer's appearance and HTTP server.

#### Set Accent Color

**Command**: `/display/accentColor <color>`

**Example**:
```
/display/accentColor #00e0ff
```

Sets the accent color (hex format).

#### Set Digits Color

**Command**: `/display/digitsColor <color>`

**Example**:
```
/display/digitsColor #e5f9ff
```

Sets the color of timer digits (hex format).

#### Toggle Transparent Background

**Command**: `/display/transparent <0|1>`

**Example**:
```
/display/transparent 1
```

- `0` = opaque background
- `1` = transparent background

Accepts: `0`, `1`, `true`, `false`, `yes`, `no`, `on`, `off`

#### Set Timer Label

**Command**: `/display/label <text>`

**Example**:
```
/display/label SHOW TIMER
```

Sets the label text displayed above the timer.

#### Toggle HTTP Server

**Command**: `/http/enabled <0|1>`

**Example**:
```
/http/enabled 1
```

Enables (`1`) or disables (`0`) the HTTP server for external timer display.

Accepts: `0`, `1`, `true`, `false`, `yes`, `no`, `on`, `off`

---

### 📤 Outgoing OSC Messages (optional)

If enabled in the app settings, the app can send out the current timer value as a formatted time string.

**Command**: `/timer/text <HH:MM:SS or MM:SS>`

**Example**:
```
/timer/text 01:23:45
/timer/text 23:45
```

The message format:
- Hours are included only if the timer value is >= 1 hour
- Format: `HH:MM:SS` (if hours > 0) or `MM:SS` (if hours = 0)

**Note**: The default address is `/timer/text`, but it can be configured in the app settings.

Useful for syncing other devices, a second display, or media servers.

---

## 🧪 Typical Workflows

### Countdown Example

1. Set duration:
   ```
   /timer/setCountdown 30
   ```

2. Switch mode:
   ```
   /timer/mode/countdown
   ```

3. Start:
   ```
   /timer/start
   ```

### External Timer Example

1. Choose external mode:
   ```
   /timer/mode/external
   ```

2. Send new external time:
   ```
   /timer/setExternal 45.2
   ```

### Reset and Restart Example

1. Stop current timer:
   ```
   /timer/stop
   ```

2. Reset to initial state:
   ```
   /timer/reset
   ```

3. Start again:
   ```
   /timer/start
   ```

---

## 🔌 Testing with QLab

Create a Network cue → Set to OSC → enter:

**Start**:
- Address: `/timer/start`

**Countdown preset**:
- Address: `/timer/setCountdown`
- Argument: `60`

**Switch mode**:
- Address: `/timer/mode/countdown`

**Reset**:
- Address: `/timer/reset`

---

## 🔧 Testing with TouchOSC / Protokol

Add a button:
- **Action**: Send OSC
- **Address**: `/timer/start`
- **Host**: `<your IP>`
- **Port**: `9000`

---

## HTTP Server & WebSocket

### HTTP Server

The application includes an HTTP server that serves a standalone timer display page.

**Default Port**: `7010`

**Access URL**: `http://<your-computer-ip>:7010/timer`

This allows you to display the timer on any device with a web browser, including:
- Secondary monitors
- Tablets
- Smartphones
- Remote displays via network

The HTTP server can be enabled/disabled via:
- UI settings
- OSC command: `/http/enabled <0|1>`

**Note**: In development mode, the HTTP server is not started automatically (Vite dev server handles the timer page). In production builds, the HTTP server starts automatically if enabled.

### WebSocket Server

**Default Port**: `12345`

The WebSocket server broadcasts timer state and display configuration to all connected clients in real-time. This enables:
- Synchronized displays across multiple devices
- Low-latency updates
- Automatic reconnection handling

**Message Format**:
```json
{
  "type": "tick",
  "state": {
    "mode": "countup" | "countdown" | "external",
    "running": boolean,
    "valueMs": number,
    "durationMs": number | null
  },
  "config": {
    "designId": "classic" | "minimal" | "circular",
    "theme": "dark" | "light",
    "accentColor": string,
    "digitColor": string,
    "size": "sm" | "md" | "lg" | "xl",
    "label": string,
    "showStatus": boolean,
    "pageTransparent": boolean,
    "fontFamily": string
  }
}
```

**Connection Example**:
```javascript
const ws = new WebSocket('ws://<server-ip>:12345');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'tick') {
    // Update timer display
    updateTimer(data.state, data.config);
  }
};
```

---

## Project Structure

```
osc-timer/
├── electron/                 # Electron main process
│   ├── main.cjs             # Main process entry point
│   ├── preload.cjs          # Preload script (IPC bridge)
│   ├── osc.cjs              # OSC server implementation
│   ├── wsServer.cjs         # WebSocket server
│   └── timer/               # Timer engine
│       ├── timerEngine.cjs  # Core timer logic
│       └── timerApi.cjs     # Unified command API
├── src/                      # React renderer process
│   ├── components/          # React components
│   │   ├── system/         # System components (ErrorBoundary, ElectronGuard)
│   │   ├── timer/         # Timer-specific components
│   │   └── ui/            # Reusable UI components
│   ├── hooks/              # Custom React hooks
│   ├── designs/            # Timer design implementations
│   ├── settings/           # Settings storage
│   ├── context/            # React context providers
│   └── main.tsx            # React entry point
├── public/                  # Static assets
├── dist/                    # Production build output
└── package.json            # Dependencies and scripts
```

### Key Files

- **`electron/main.cjs`**: Main Electron process, manages all servers and IPC
- **`electron/preload.cjs`**: Secure bridge between main and renderer
- **`src/hooks/useTimerEngine.ts`**: React hook for timer state management
- **`src/components/timer/TimerDisplay.tsx`**: Main timer display component
- **`electron/timer/timerEngine.cjs`**: Core timer logic (count up, countdown, external)
- **`electron/timer/timerApi.cjs`**: Unified API for OSC/IPC commands

---

## Technologies

- **Electron** ^39.1.2 - Cross-platform desktop app framework
- **React** ^19.2.0 - UI library
- **TypeScript** ~5.9.3 - Type-safe JavaScript
- **Vite** ^7.2.2 - Build tool and dev server
- **Tailwind CSS** ^3.4.17 - Utility-first CSS framework
- **WebSocket** (ws ^8.18.3) - Real-time communication
- **OSC** (osc ^2.4.5) - Open Sound Control protocol
- **Express** ^5.1.0 - HTTP server
- **Vitest** ^4.0.15 - Testing framework

---

## Error Handling & Safety

The application includes several safety mechanisms:

- **ErrorBoundary**: Catches React rendering errors and displays a fallback UI
- **ElectronGuard**: Ensures the app runs only in Electron context
- **IPC Error Handling**: All IPC handlers wrapped with try-catch
- **WebSocket Error Handling**: Automatic cleanup of dead connections
- **Input Validation**: Type checking and sanitization for all inputs

---

## 📘 Future Enhancements

Planned extensions of protocol:
- `/timer/status` outgoing message with full JSON state
- `/timer/add` and `/timer/sub` commands (adjust time)
- `/timer/pause` command
- Time formatting commands: `/timer/setMMSS <mm> <ss>`
- Master/Slave sync mode between multiple timer apps
- HTTP REST API for timer control
- Preset management system

---

## License

[Add your license here]

---

## Contributing

[Add contribution guidelines if applicable]

---

**Version**: 1.0  
**Last Updated**: 2025-01-27
# OSC-Timer
