---
title: FAQ & troubleshooting
description: Where configs and logs are, how to update, and fixes for common errors.
order: 30
---

# FAQ & troubleshooting

## Where are the config files?

In the server profile folder set by `-profiles=`, in a subfolder named after the mod: `<profiles>/ModName/`. They are created on the first start.

## Where are the logs?

Server script logs are `script_*.log` in the same profile folder. Every OUTPOST mod writes lines tagged with its name, e.g. `[ModName]`, so you can search for it.

## How do I update a mod?

1. Stop the server.
2. Replace the `@ModName` folder with the new one. Keep your `<profiles>/ModName/` config — it is not part of the download.
3. Read the mod's changelog: if new options appeared, they are added to the config with default values on the next start.
4. Copy the new `.bikey` if the release notes mention a new key.

## Players get kicked with a signature error

The server's `keys/` folder is missing the mod's `.bikey`, or the key is from an older version. Copy the key from the current download.

## "Can't compile" or the server stops while loading

Open the newest `script_*.log` and look at the **first** error — later ones are usually consequences. Typical causes:

- a dependency is missing or loaded after the mod in `-mod=` (put it first);
- two mods change the same thing — tell us which mods you run;
- the mod is older than the game version — update it.

## I need a change or a custom mod

Write to [@DayZModpackBot](https://t.me/DayZModpackBot?start=support) — include the mod name, your server's `-mod` line and the relevant part of the log.
