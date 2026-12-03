---
title: OutpostEvents
description: Dynamic world events for DayZ servers: a cargo plane crash you can watch from the ground, derailed trains, an ambushed military convoy, airdrops and supply drops with red smoke, crash sites, infected hordes with a reward and gas attacks.
order: 100
status: testing
---

<div class="eyebrow">Mod · <span class="badge test">TESTING</span></div>

# OutpostEvents

Dynamic world events for DayZ servers: a cargo plane crash you can watch from the ground, derailed trains, an ambushed military convoy, airdrops and supply drops with red smoke, crash sites, infected hordes with a reward and gas attacks.

| | |
|---|---|
| **Type** | Server + client (`-mod`) |
| **Requires** | — |
| **Game version** | 1.30 |
| **Mod version** | 0.3 (testing) |
| **Maps** | Any |

## Events

| Event | What happens |
|---|---|
| **Cargo plane crash** | A plane trailing smoke comes in from afar, explodes in the air and crashes in front of the players. The plane lies on its belly with thrown-out cargo scattered around, some crates on fire. Military loot and infected at the site. |
| **Train crash** | A train derails on the railway: the locomotive and wagons are thrown off the track and burn, cargo is spilled along the rails. Three kinds: a freight train, a military train carrying armoured vehicles and ammo crates, and a train with building materials — planks, nails, barrels and chests. Infected at the site. |
| **Military convoy** | A military column is ambushed on a road: the lead vehicle burns, the rest of the column is stopped or pushed off the road. One to three military crates by the roadside, guarded by infected soldiers. |
| **Airdrop** | A supply crate falls from the sky trailing red smoke. Finders keepers. |
| **Supply drop** | A supply crate appears on the map and pops red smoke. |
| **Helicopter crash** | A helicopter sends a distress call, loses control, spins out — and crashes with an explosion. Burning wreckage with valuable loot at the site, guarded by infected. |
| **Infected horde** | A large group of infected. Clear it to get a reward crate. |
| **Gas attack** | A chemical artillery strike covers the area with gas. Loot inside for those who came with a gas mask. |

![The plane goes down trailing smoke](../img/outpostevents/plane-fall.jpg)
![The crash site from the cargo ramp side](../img/outpostevents/plane-ramp.jpg)

![Military train derailed by the coast](../img/outpostevents/train-military.jpg)
![Flat wagon with an armoured vehicle](../img/outpostevents/train-military-cargo.jpg)
![Freight train wreck from above](../img/outpostevents/train-freight.jpg)

![Military convoy: the burning lead vehicle](../img/outpostevents/convoy-lead.jpg)
![The column stopped on the road](../img/outpostevents/convoy-column.jpg)
![Ambush site from above](../img/outpostevents/convoy-overview.jpg)

## Features

- Big events are announced in advance: the plane crash and airdrop 5 minutes before, the horde 10 minutes before — time to get there first.
- Radio-intercept announcements: the message types out on screen with the event area and a live bearing — distance and direction from you.

![Radio intercept announcement](../img/outpostevents/radio.jpg)

- The announcement panel can be restyled to match your server: colours, title, screen corner, size. The default look stays as shown.
- Loot is easy to tune: add items from your other mods and scale the amount of loot to your server's economy.
- Works on any map, spots are picked automatically. You can add your own.
- Events never start right next to players.
- Its own loot for every event.
- The site cleans itself up after the event once nobody is around.
- Frequency, texts, loot and difficulty are set in one file.

## Installation

Follow the [general installation guide](../install.md), then:

1. Copy `@OutpostEvents` to the server and add it to `-mod=` — both the server and players need it.
2. Start the server once: the settings file appears in the server profile.

> [!NOTE]
> Full settings reference ships with the mod.

## Changelog

### 0.3 — testing

- New event: ambushed military convoy with military crates by the road.
- Two new train crashes: a military train and a train with building materials.
- Wagons and vehicles lie apart from each other and no longer clip into trees.
- Loot is easy to tune for modded items and your server's economy.
- The announcement panel style can be customised.
- The helicopter now crashes in plain sight: it loses control, spins and goes down.
- Plane crash site: the hull on its belly with scattered, burning cargo.

### 0.2 — testing

- New event: train crash.
- Advance warnings before the plane crash, airdrop, train crash and horde.

### 0.1 — testing

- Six events: plane crash, airdrop, supply drop, crash site, horde, gas attack.
- Event start announcements naming the area.
