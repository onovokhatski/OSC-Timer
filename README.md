OSC Timer – OSC Protocol Documentation

Version: 1.0
Language: English

This document describes the OSC (Open Sound Control) protocol implemented in OSC Timer, including all available commands, message formats, and usage examples. The protocol is intentionally simple, explicit, and mirrors the logic of the application’s UI.

⸻

📡 Overview

The OSC Timer application exposes a predictable OSC interface that allows external devices (QLab, Companion, TouchOSC, Resolume, vMix, etc.) to:
	•	Start the timer
	•	Stop the timer
	•	Switch timer modes (count up, countdown, external)
	•	Set countdown duration
	•	Set external time values
	•	(Optional) Receive timer values from the app

All OSC communication uses UDP.

⸻

🌐 Network Settings

OSC Input (to the Timer app)

udp://<your-computer-ip>:9000

Default listening port: 9000

OSC Output (from the Timer app)

udp://127.0.0.1:9001

Default sending port: 9001 (can be changed in the code).

⸻

🚀 OSC Commands

▶️ Start Timer

/timer/start

Behavior:
	•	If the timer is in count up mode → starts counting upward.
	•	If the timer is in countdown mode → starts the countdown using the currently configured duration.
	•	If the timer is in external mode → ignored.

This command behaves exactly like pressing the Start button in the UI.

⸻

⏹ Stop Timer

/timer/stop

Stops the timer regardless of the mode.

⸻

🔁 Mode Selection Commands (no automatic start)

These commands only change the timer mode.
You must call /timer/start to begin the countdown or count up.

Count Up Mode

/timer/mode/countup

Switches to count-up mode. Does not start the timer.

⸻

Countdown Mode

/timer/mode/countdown

Switches to countdown mode.
Duration remains whatever was last set (default is 0).
Does not start the timer.

⸻

External Mode

/timer/mode/external

Switches timer into external mode:
	•	Internal timer stops
	•	Timer shows only values provided by /timer/setExternal

⸻

⏱ Countdown Duration & External Time

Set Countdown Duration (seconds)

/timer/setCountdown <seconds>

Example:

/timer/setCountdown 90

This sets a 1 minute 30 second countdown without starting it.

To start:

/timer/start


⸻

Set External Time Value (seconds)

/timer/setExternal <seconds>

Example:

/timer/setExternal 12.5

In external mode, this value appears immediately on screen.

⸻

📤 Outgoing OSC Messages (optional)

If enabled in the main process, the app can send out the current timer value:

/timer/value <seconds>

Example:

/timer/value 13.245

Useful for syncing other devices, a second display, or media servers.

⸻

🧪 Typical Workflows

Countdown Example
	1.	Set duration:

/timer/setCountdown 30

	2.	Switch mode:

/timer/mode/countdown

	3.	Start:

/timer/start


⸻

External Timer Example
	1.	Choose external mode:

/timer/mode/external

	2.	Send new external time:

/timer/setExternal 45.2


⸻

🔌 Testing with QLab

Create a Network cue → Set to OSC → enter:

Start:

Address: /timer/start

Countdown preset:

Address: /timer/setCountdown
Argument: 60

Switch mode:

Address: /timer/mode/countdown


⸻

🔧 Testing with TouchOSC / Protokol

Add a button:
	•	Action: Send OSC
	•	Address: /timer/start
	•	Host: <your IP>
	•	Port: 9000

⸻

📘 Future Enhancements

Planned extensions of protocol:
	•	/timer/status outgoing message with full JSON state
	•	/timer/add and /timer/sub commands (adjust time)
	•	/timer/pause
	•	Time formatting commands: /timer/setMMSS <mm> <ss>
	•	Master/Slave sync mode between multiple timer apps

⸻

✔ End of Documentation

This file is safe to include in your public repository.
If you’d like, I can also generate a full project README including installation, development workflow, build steps, and architecture diagrams.
