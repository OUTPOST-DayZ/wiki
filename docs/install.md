---
title: Installation
description: How to install an OUTPOST mod on a DayZ dedicated server.
order: 10
---

# Installation

This is the general procedure for every OUTPOST mod. Each mod's page in the [catalog](mods/index.md) lists anything extra it needs — dependencies, a client part, extra config files.

> [!IMPORTANT]
> Stop the server before installing or updating a mod, and keep a backup of your `mpmissions` folder and server profile.

## 1. Copy the mod folder

The download contains a folder named `@ModName`:

```text
@ModName/
├── addons/ModName.pbo
├── keys/OUTPOST.bikey
└── mod.cpp
```

Copy it into the server root, next to `DayZServer_x64.exe` (or the `DayZServer` binary on Linux).

## 2. Add it to the launch parameters

Mods that players also need go into `-mod`, server-only mods into `-serverMod`. The mod page says which one to use.

```text
-mod=@CF;@ModName
-serverMod=@ModNameServer
```

Separate several mods with `;`. Load order matters: dependencies (for example `@CF`) come first.

## 3. Install the key

Copy `keys/*.bikey` from the mod into the server's `keys/` folder. Without it, servers with `verifySignatures = 2` in `serverDZ.cfg` will kick players who have the mod.

## 4. Add loot to the economy

If the mod adds items, it ships a `types.xml` with entries for them. Do not paste them into the vanilla `db/types.xml` — keep them in a separate file so game updates don't overwrite them:

1. Create a folder in your mission, e.g. `mpmissions/dayzOffline.chernarusplus/outpost_ce/`.
2. Put the mod's `types.xml` there (rename it, e.g. `modname_types.xml`).
3. Register it in `cfgeconomycore.xml` of the mission:

```xml
<ce folder="outpost_ce">
    <file name="modname_types.xml" type="types" />
</ce>
```

## 5. First start and config

On the first start the mod creates its config in the server profile folder (the folder set with `-profiles=`):

```text
<profiles>/ModName/config.json
```

Edit it while the server is stopped, then start the server again. Every option is described on the mod's page.

## 6. Check that it loaded

Open the newest `script_*.log` in the profile folder and search for the mod's tag, for example `[ModName] loaded`. Errors from the mod are prefixed the same way. If something goes wrong, see [FAQ & troubleshooting](faq.md).
