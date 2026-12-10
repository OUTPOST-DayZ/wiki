---
title: OutpostEvents — event map
description: Map of the points where OutpostEvents events happen on Chernarus, Livonia and Sakhal.
order: 101
parent: outpostevents
---

# Event map

This map shows where OutpostEvents events can happen on Chernarus, Livonia and Sakhal (switch the map at the top). Click a point to see which events happen there. Click an event in the legend to show only its points.

<p><a class="btn" href="{{root}}map/?lang=en">Open the map full screen →</a></p>

- **Fields** — plane and helicopter crashes, airdrops, supply crates and hordes.
- **Chemical attack** — strikes the towns where the map's own toxic zones fall. The server takes these places from the map itself, they are marked with a gas mask icon.
- **Railway** — train crashes. The train looks for rails inside the circle.
- **Roads** — military and humanitarian convoys. A straight stretch of asphalt inside the circle.
- **Coast** — the shipwreck. A beach with open sea in front of it.

An event picks a random point where it is allowed and happens inside its circle. The server admin can change the points in the mod's settings file.

## Point example

The points live on the server in `spawnpoints.json` (the `OutpostEvents` folder of the server profile). One point looks like this:

```json
{
    "Name": "Dishina — field",
    "X": 5080,
    "Z": 7600,
    "Radius": 150,
    "Events": ["PlaneCrash", "CrashSite", "Airdrop"]
}
```

- `Name` — the point's label;
- `X`, `Z` — the centre (shown at the bottom of the map under the cursor);
- `Radius` — the circle in metres where the event happens;
- `Events` — which events happen here; an empty list `[]` means any.

Click a point on the map: the card on the right shows its ready entry, which you can copy.

<link rel="stylesheet" href="{{root}}tools/outpostevents/tools.css">
<div id="ope-map" data-base="{{root}}tools/outpostevents/" data-worlds="chernarusplus,enoch,sakhal"></div>
<script src="{{root}}tools/outpostevents/map.js"></script>
