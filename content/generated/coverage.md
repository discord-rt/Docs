---
title: What is covered
description: How the library compares with Discord's API and with discord.js.
source: docs/PARITY.md
---

This compares version 2.1.0 with what Discord offers a bot. It was checked on 27 December 2026 against:

- Discord's [OpenAPI file](https://github.com/discord/discord-api-spec), which has the same 250 endpoints as our copy
- Discord's [list of Gateway events](https://discord.com/developers/docs/events/gateway-events)
- [discord.js](https://discord.js.org) 14.29.0

**Nothing is out of reach.** `rest.call` takes any endpoint, `Event::Other` brings any event, and `raw` has every field. This page is about what has a function or a type of its own.

## Endpoints

| How many | What |
|---|---|
| 213 | Have a function |
| 37 | Are left out |

**Left out:**

| How many | What | Why |
|---|---|---|
| 20 | Lobbies, the Social SDK and accounts from games | For games, not for bots |
| 2 | Adding users to a group message, and removing them | They need that user's own sign-in, and bots can't be in group messages. `rest.for_user(token).call` reaches them |
| 3 | The old endpoints for pins | Discord replaced them, and the library has the new ones |
| 2 | Webhooks in the format of GitHub and Slack | For those programs. `run_webhook` does the same |
| 2 | The widget of a server | For websites |
| 2 | Invites for certain users, as a CSV file | `add_invite_targets` takes a list |
| 2 | Reading and changing the application by its id | The same as `application` and `update_application` |
| 2 | The address of the gateway | The client asks for it by itself |
| 2 | Activities | A bot doesn't run one. `Reply::LaunchActivity` starts it |

## Events

The library has a type for **all 79 events** that Discord documents, compared with its list on 27 December 2026. A new one, or one with a field missing, comes as `Event::Other` with all its data.

Two of them, `ChannelInfo` and `SoundsLoaded`, are answers to `context.load_channel_info` and `context.load_sounds`.

## Without the gateway

| Discord offers | Here |
|---|---|
| Commands, clicks and forms over HTTP | Yes, with the signature checked. [Interactions over HTTP](/docs/http) shows how |
| Webhook events | `Event::AppAuthorized`, `AppDeauthorized` and those for entitlements. Others come as `Event::Other` |
| Signing in users, and linked roles | Yes, with `Login` |
| Signing in without a server, the implicit grant | No. It gives the token to the browser, and a bot has a server anyway |

## What a bot can ask over the gateway

| Request | |
|---|---|
| Presence, and all members of a server | Yes |
| Members by name or id, sounds, channel info | Yes |
| Joining a voice channel | Yes, with `context.set_voice_channel`, or with `discord_voice` |

## Next to discord.js

| discord.js has | Here |
|---|---|
| Slash commands, menus, buttons, selects, forms, Components V2 | Yes |
| A cache for servers, channels, roles, members, voice states and messages | Yes |
| A cache for presences | Yes, if you turn it on |
| The old value of something that changed | Yes, from the cache |
| Permissions of a member in a channel | Yes |
| Shards in one process or several | Yes, but the bot starts its processes itself |
| Latency of each shard, and a way to replace the log | Yes |
| Events for each shard, such as when it connects | In the log, with `LogLevel::Debug` |
| Forwarding, stickers in messages, silent messages, voice messages | Yes |
| Links to pictures, timestamps, markdown helpers | Yes |
| Compression | For single payloads. discord.js also has `zlib-stream` and `zstd-stream`, which need more than Rattle's zlib example offers |
| Collectors for messages, reactions and components | Yes, and for forms |
| A check of limits before sending | Yes, for messages, forms, polls and commands. The names of channels, roles and such are left to Discord |
| Interactions over HTTP | Yes. discord.js leaves the server to others |
| A cache outside of the bot, and limits for several processes | Yes. discord.js leaves both to other packages |
| A pretend Discord for tests | Yes. discord.js has none |
| Voice: joining, playing Opus files, coming back after a break, DAVE | Yes, with [`discord_voice`](/docs/voice). discord.js leaves it to another package |
| Voice: volume, several sounds at once, listening to those who agree | Yes. Listening worked in a real call with one user, but Discord doesn't promise it |
| Voice: kinds of files | MP3, and Opus in Ogg. For others, `ffmpeg` makes one of these |
| Commands in files that load themselves | No. discord.js only has a guide for it. Here is [a framework](/docs/framework), which discord.js leaves to others |

## Never

User accounts that act as bots. Discord forbids them.
