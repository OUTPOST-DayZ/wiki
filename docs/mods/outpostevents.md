---
title: OutpostEvents
description: Dynamic world events for DayZ servers: a cargo plane crash you can watch from the ground, airdrops and supply drops with red smoke, crash sites, infected hordes with a reward and gas attacks.
order: 100
status: testing
---

<div class="eyebrow">Mod · <span class="badge test">TESTING</span></div>

# OutpostEvents

Dynamic world events for DayZ servers: a cargo plane crash you can watch from the ground, airdrops and supply drops with red smoke, crash sites, infected hordes with a reward and gas attacks.

| | |
|---|---|
| **Type** | Server + client (`-mod`) |
| **Requires** | — |
| **Game version** | 1.30 |
| **Mod version** | 0.1 (testing) |
| **Maps** | Any: event spots come from the map's place names, custom spots can be added |

## Events

| Event | What happens |
|---|---|
| **Cargo plane crash** | A plane comes in from afar trailing smoke, dives, explodes in the air and crashes. Burning wreckage, scattered military loot and infected at the site. |
| **Airdrop** | A crate falls from the sky with red smoke. The smoke keeps burning until someone finds the crate. |
| **Supply drop** | A supply crate appears on the ground and pops red smoke. |
| **Crash site** | Helicopter wreckage with loot, guarded by infected. |
| **Infected horde** | A large group of infected. Clear it and a reward crate appears. |
| **Gas attack** | A chemical artillery strike covers the area with gas; loot inside for those wearing a gas mask. |

## Features

- Server-wide announcements when an event starts and where it is: "Cargo plane is going down! Area: ~1.2 km north of Gvozdno".
- Spots are picked from the map's place names (villages, hills, camps) and/or your own points from the config. Events never start next to players or each other.
- Your own loot tables with weights, counts and weapon attachments.
- Cleanup after an event: wreckage, crates and infected are removed once nobody is around. Items players took are never touched.
- Everything is in one JSON: frequency, simultaneous events, texts, loot, infected, fall height and distance.

## Installation

Follow the [general installation guide](../install.md), then:

1. Copy `@OutpostEvents` to the server and add it to `-mod=`.
2. Players need the mod too: the falling plane and crate are drawn on their side.
3. Start the server once — `<profiles>/OutpostEvents/config.json` is created with defaults.

## Configuration

`<profiles>/OutpostEvents/config.json`

### General

| Setting | Default | Description |
|---|---|---|
| `Enabled` | `1` | Turn events on |
| `DebugLog` | `0` | Verbose log |
| `FirstEventDelaySec` | `600` | First event N seconds after server start |
| `IntervalMinSec` / `IntervalMaxSec` | `1800` / `3600` | Pause between events (random in this range) |
| `MaxActiveEvents` | `2` | Events running at the same time |
| `MinPlayersOnline` | `1` | Minimum players online |
| `MinDistanceFromPlayers` | `300` | Never closer than this to players, m |
| `MinDistanceBetweenEvents` | `800` | Distance between events, m |
| `UseWorldLocations` | `1` | Use the map's place names as spots |
| `LocationTypes` | `Village, Local, LocalOffice, Camp, Hill` | Map place types to use |
| `LocationOffsetMin` / `LocationOffsetMax` | `150` / `450` | Offset from the picked place, m |
| `CustomLocations` | `[]` | Your own spots: `Name`, `MapName`, `Coords` `[x, z]`, `Radius` |
| `NotifyTitle` | `OUTPOST` | Announcement title |
| `NotifyTimeSec` | `12` | How long an announcement is shown, s |
| `NotifyIcon` | `""` | Announcement icon (.edds path) |
| `CleanupPlayerRadius` | `60` | Don't clean up while a player is closer than this, m |
| `CleanupMaxDelaySec` | `600` | Longest cleanup wait |

### Events (`Events`)

| Setting | Description |
|---|---|
| `Id` | Event name (`PlaneCrash`, `Airdrop`, …) |
| `Kind` | Type: `Crash`, `Drop`, `Horde`, `Gas` |
| `Enabled`, `Weight` | Enabled and relative chance |
| `DurationSec` | Event lifetime |
| `LocationTypes` | Own place types (empty = general ones) |
| `MsgStart`, `MsgSecond`, `MsgEnd` | Announcement texts; `%1` = where the event is |
| `FallSec`, `FallHeight`, `FallDistance` | Fall: duration (0 = no fall), height and approach distance |
| `WreckTypes` | Wreckage (random from the list) |
| `ImpactExplosions`, `ImpactDamage`, `ImpactAmmo` | Explosions on impact and their damage |
| `LootTable`, `ContainerType`, `LootRadius` | Loot: table, crate (empty = on the ground around), radius |
| `InfectedTypes`, `InfectedMin`, `InfectedMax`, `InfectedRadius` | Infected around the event |
| `ClearPercent`, `RewardLootTable` | Horde: share to kill for the reward and its loot |
| `SmokeType` | Smoke at the crate (empty = none) |

### Loot tables (`LootTables`)

| Setting | Description |
|---|---|
| `Name` | Table name, referenced by events |
| `RollsMin` / `RollsMax` | How many items drop |
| `Items` | Items: `ClassName`, `Weight`, `CountMin`, `CountMax`, `AttachmentTypes` |

## Changelog

### 0.1 — testing

- Six events: plane crash, airdrop, supply drop, crash site, horde, gas attack.
- Start announcements naming the area relative to the nearest settlement.
