---
title: OutpostEvents — announcement style
description: Every look setting of OutpostEvents announcements, with a live preview and a ready config.json snippet.
order: 102
parent: outpostevents
---

# Announcement style

Event announcements come in two styles: the "radio intercept" panel (default) or the standard DayZ notification. Everything about the panel can be changed:

- **Texts:** title, frequency format, bearing label. Any of them can be removed.
- **Placement:** any of six screen corners and edges, offsets from the edge, panel width (long lines wrap by themselves).
- **Size:** of the text and the title. The panel looks the same on any screen resolution.
- **Colours:** accent (title, clock, border, line markers, waveform), text, background with opacity, the "on air" dot.
- **Animation:** typing speed or the whole text at once, clock, waveform.
- **Bearing:** live distance and direction from every player to the event; can be turned off.
- **Time on screen** — how many seconds the message stays.

Change the settings below — the preview updates at once. Copy the snippet into `config.json` in place of the fields with the same names and restart the server: players get the look with every message.

<link rel="stylesheet" href="{{root}}tools/outpostevents/tools.css">
<div id="ope-style"></div>
<script src="{{root}}tools/outpostevents/style.js"></script>
