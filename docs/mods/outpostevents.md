---
title: OutpostEvents
description: Dynamic world events for DayZ servers: a cargo plane crash you can watch from the ground, derailed trains, a stranded ship with key-locked containers, an ambushed military convoy, a humanitarian convoy, airdrops and supply drops with red smoke, crash sites, infected hordes with a reward and chemical attacks on towns.
order: 100
status: testing
---

<div class="eyebrow">Mod · <span class="badge test">TESTING</span></div>

# OutpostEvents

Dynamic world events for DayZ servers: a cargo plane crash you can watch from the ground, derailed trains, a stranded ship with key-locked containers, an ambushed military convoy, a humanitarian convoy, airdrops and supply drops with red smoke, crash sites, infected hordes with a reward and chemical attacks on towns.

| | |
|---|---|
| **Type** | Server + client (`-mod`) |
| **Requires** | — |
| **Game version** | 1.30 |
| **Mod version** | 0.4 (testing) |
| **Maps** | Any |

## Events

| Event | What happens |
|---|---|
| **Cargo plane crash** | A plane trailing smoke comes in from afar, explodes in the air and crashes in front of the players. The plane lies on its belly with thrown-out cargo scattered around, some crates on fire. Military loot and infected at the site. |
| **Train crash** | A train comes in along the railway, sounds its horn, screeches its brakes and derails in front of you; vehicles and cargo on the flatcars go with it. The result: the locomotive and wagons are thrown off the track and burn, cargo is spilled along the rails. Three kinds: a freight train, a military train carrying armoured vehicles and ammo crates, and a train with building materials — planks, nails, barrels and chests. Infected at the site. |
| **Military convoy** | A military column is ambushed on a road: the lead vehicle burns, the rest of the column is stopped or pushed off the road. One to three military crates by the roadside, guarded by infected soldiers. |
| **Stranded ship** | An old ship sends an SOS, runs aground off a beach and breaks in two. Containers, boats and pallets wash up on the shore, a signal fire burns. The containers are locked — you need the key of the matching colour. Infected crew roam around. |
| **Humanitarian convoy** | An aid convoy wrecked on a road: ambulances, trucks and a bus. Food in the crates, medicine in the chests. Infected civilians and medics around. |
| **Airdrop** | A transport plane flies over the area and drops a supply crate trailing red smoke. Finders keepers. |
| **Supply drop** | A supply crate appears on the map and pops red smoke. |
| **Helicopter crash** | A helicopter sends a distress call, loses control, spins out — and crashes with an explosion. Burning wreckage with valuable loot at the site, guarded by infected. |
| **Infected horde** | A large group of infected. Clear it to get a reward crate. |
| **Chemical attack** | A chemical artillery strike hits a town — one of those where the map's own toxic zones fall. The town is covered with gas. Nearby lies a wrecked decontamination post — a burnt-out UAZ, a shower frame, hazmat bags and cases, a stretcher — with a loot chest for those who came with a gas mask. |

![The plane goes down trailing smoke](../img/outpostevents/plane-fall.jpg)
![The crash site from the cargo ramp side](../img/outpostevents/plane-ramp.jpg)

![Military train derailed by the coast](../img/outpostevents/train-military.jpg)
![Flat wagon with an armoured vehicle](../img/outpostevents/train-military-cargo.jpg)
![Freight train wreck from above](../img/outpostevents/train-freight.jpg)

![Military convoy: the burning lead vehicle](../img/outpostevents/convoy-lead.jpg)
![The column stopped on the road](../img/outpostevents/convoy-column.jpg)
![Ambush site from above](../img/outpostevents/convoy-overview.jpg)

![The stranded ship broken in two off the beach](../img/outpostevents/ship-air.jpg)
![Containers and wreckage washed up on the shore](../img/outpostevents/ship-shore.jpg)

> [!NOTE]
> The ship's containers open with the vanilla keys `ShippingContainerKeys_Blue`, `_Yellow`, `_Orange`, `_Red`. Most maps don't spawn them (Sakhal only spawns the blue and yellow ones). For the containers to be openable, add key spawns to your map's `types.xml` or enable the key drop in a beach crate — see the mod settings.

## Features

- Big events are announced in advance: the plane crash and airdrop 5 minutes before, the horde 10 minutes before — time to get there first.
- Radio-intercept announcements: the message types out on screen with the event area and a live bearing — distance and direction from you.

![Radio intercept announcement](../img/outpostevents/radio.jpg)

- The announcement panel can be restyled to match your server: colours, title, screen corner, size, typing speed. Every option is in the [style constructor](outpostevents-style.md). The default look stays as shown.
- Loot is easy to tune: add items from your other mods and scale the amount of loot to your server's economy.
- Works on any map, spots are picked automatically. You can add your own.
- Event locations are points on the map. Place them yourself on the [interactive event map](outpostevents-map.md) and download the ready file.
- Per-event frequency: cooldown between runs, limit per restart, minimum players online. Any event can be turned off.
- Announcements can be mirrored to a Discord channel — with a role mention, your colour and a map link.
- Sounds: the train's horn, wheels and screeching brakes, the roar of the falling plane and helicopter.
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

### 0.4 — testing

- New event: a stranded ship with key-locked containers.
- New event: a humanitarian convoy with food and medicine.
- A plane flies over before an airdrop.
- Cargo on flatcars rides with the train.
- Sounds for the train, the falling plane and the helicopter.
- The gas attack is now the «Chemical attack» and strikes the towns where the map's own toxic zones fall. A wrecked decontamination post stands by the chest.
- Per-event frequency settings.
- Event spawn points and an interactive map to place them.
- Discord announcements.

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
