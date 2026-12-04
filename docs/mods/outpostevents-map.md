---
title: OutpostEvents — event map
description: Interactive map of the points where OutpostEvents events happen. Move points, add your own and download a ready file for the server.
order: 101
---

# Event map

This map shows where OutpostEvents events can happen on Chernarus. Drag, add and delete points, and choose which events each point allows. When you are done, download `spawnpoints.json`, put it into the `OutpostEvents` folder of the server profile (next to `config.json`) and restart the server.

- **Fields** — plane and helicopter crashes, airdrops, supply crates and hordes.
- **Chemical attack** — strikes the towns where the map's own toxic zones fall. The server takes these places from the map itself, no need to place them — they are marked with a gas mask icon.
- **Railway** — train crashes. Put the point on the tracks: the train looks for rails inside the circle.
- **Roads** — military and humanitarian convoys. A straight stretch of asphalt inside the circle is needed.
- **Coast** — the shipwreck. A beach with open sea in front of it is needed.

An event picks a random point where it is allowed and happens inside its circle. If an event has no points, it picks a place by itself as before. Your edits are kept in the browser.

<link rel="stylesheet" href="{{root}}tools/outpostevents/tools.css">
<div id="ope-map" data-base="{{root}}tools/outpostevents/"></div>
<script src="{{root}}tools/outpostevents/map.js"></script>
