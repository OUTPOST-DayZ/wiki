---
title: OutpostEvents
description: Dynamic world events for DayZ servers: a cargo plane crash you can watch from the ground, a derailed freight train, airdrops and supply drops with red smoke, crash sites, infected hordes with a reward and gas attacks.
order: 100
status: testing
---

<div class="eyebrow">Mod · <span class="badge test">TESTING</span></div>

# OutpostEvents

Dynamic world events for DayZ servers: a cargo plane crash you can watch from the ground, a derailed freight train, airdrops and supply drops with red smoke, crash sites, infected hordes with a reward and gas attacks.

| | |
|---|---|
| **Type** | Server + client (`-mod`) |
| **Requires** | — |
| **Game version** | 1.30 |
| **Mod version** | 0.2 (testing) |
| **Maps** | Any |

## Events

| Event | What happens |
|---|---|
| **Cargo plane crash** | A plane trailing smoke comes in from afar, explodes in the air and crashes in front of the players. Burning wreckage, military loot and infected at the site. |
| **Train crash** | A freight train derails on the railway: the locomotive and wagons are thrown off the track and burn, cargo is spilled along the rails. A crate and infected at the site. |
| **Airdrop** | A supply crate falls from the sky trailing red smoke. Finders keepers. |
| **Supply drop** | A supply crate appears on the map and pops red smoke. |
| **Crash site** | Helicopter wreckage with valuable loot, guarded by infected. |
| **Infected horde** | A large group of infected. Clear it to get a reward crate. |
| **Gas attack** | A chemical artillery strike covers the area with gas. Loot inside for those who came with a gas mask. |

## Features

- Big events are announced in advance: the plane crash and airdrop 5 minutes before, the horde 10 minutes before — time to get there first.
- Radio-intercept announcements: the message types out on screen with the event area and a live bearing — distance and direction from you.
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

### 0.2 — testing

- New event: train crash.
- Advance warnings before the plane crash, airdrop, train crash and horde.

### 0.1 — testing

- Six events: plane crash, airdrop, supply drop, crash site, horde, gas attack.
- Event start announcements naming the area.
