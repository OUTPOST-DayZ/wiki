---
title: OutpostEvents — event map
description: Map of the points where OutpostEvents events happen on Chernarus.
order: 101
---

# Event map

This map shows where OutpostEvents events can happen on Chernarus. Click a point to see which events happen there. Click an event in the legend to show only its points.

<p><a class="btn" href="{{root}}map/?lang=en">Open the map full screen →</a></p>

- **Fields** — plane and helicopter crashes, airdrops, supply crates and hordes.
- **Chemical attack** — strikes the towns where the map's own toxic zones fall. The server takes these places from the map itself, they are marked with a gas mask icon.
- **Railway** — train crashes. The train looks for rails inside the circle.
- **Roads** — military and humanitarian convoys. A straight stretch of asphalt inside the circle.
- **Coast** — the shipwreck. A beach with open sea in front of it.

An event picks a random point where it is allowed and happens inside its circle. The server admin can change the points in the mod's settings file.

<link rel="stylesheet" href="{{root}}tools/outpostevents/tools.css">
<div id="ope-map" data-base="{{root}}tools/outpostevents/"></div>
<script src="{{root}}tools/outpostevents/map.js"></script>
