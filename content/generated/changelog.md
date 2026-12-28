---
title: Changelog
description: What changed in each version of discord.rt.
source: CHANGELOG.md
---

[Stability](/docs/stability) says what can change between versions.

## 2.2.0, 28 December 2026

Every endpoint of Discord has a function. Bots that work with 2.1 need no change.

### Added

- **Functions for the last 44 endpoints,** so that all 250 have one.
- **Lobbies and players,** for games with the Social SDK: `create_lobby`, `join_lobby`, `send_lobby_message`, `provisional_token`, `UserToken::for_player` and more.
- **Commands:** `edit_command` changes one by its id, also its name.
- **Users who signed in:** `authorization`, `openid_user`, `my_entitlements`, `add_group_member` and `remove_group_member`.
- **Invites for certain users:** `invite_targets` and `set_invite_targets`, for long lists.
- **Webhooks** that take what GitHub and Slack send: `run_github_webhook` and `run_slack_webhook`.
- **The rest:** `widget`, `widget_picture`, `activity_instance`, `upload_activity_file`, `application_by_id`, `update_application_by_id`, `oauth2_application`, `sign_in_keys`, `gateway`, `bot_gateway`, and `old_pins`, `old_pin` and `old_unpin`.

### Fixed

- `docs/PARITY.md` said that 213 endpoints had a function, but it was 206. `codegen` now checks that each function exists.

## 2.1.2, 28 December 2026

The library works as in 2.1.1. New is that bots can be made on Windows.

- **Windows:** `toolchain/install.bat` and `toolchain/new_bot.bat` set up a bot with Docker Desktop, and a project that is made on Windows has `bot.bat` in place of `bot.sh`. The skill's projects have `run.bat` there. They were tested with Wine, and not on a real Windows yet. [Your first bot](/docs/first-bot) has the steps.

## 2.1.1, 28 December 2026

The library works as in 2.1.0. New are a tutorial and a skill.

- **[Your first bot](/docs/first-bot)** sets up a first bot step by step, in a project of its own.
- **[A skill for Claude Code](https://github.com/discord-rt/discord.rt/blob/v2.2.0/plugins/discord-bot/README.md)** that asks what a bot should do, and then plans, builds and tests it.
- `docs/VOICE.md` had an example that could leave a call although a sound was waiting, and that stayed after a broken file.
- The library's files are sorted into folders by topic, and [docs/STRUCTURE.md](https://github.com/discord-rt/discord.rt/blob/v2.2.0/docs/STRUCTURE.md) is the map. No public name changed, so bots don't notice.

## 2.1.0, 27 December 2026

The first release since 1.0.1. It has everything from 1.1.0 to 2.0.0 in it, which never came out on their own.

### Added

- **Volume:** `Track::volume` for one sound, and `VoiceCall::set_volume` for all of a call, also while it plays.
- **Several sounds at once:** `VoiceCall::play_over` plays a bell or a voice over the music.
- **Sound from your own code:** `Track::samples`.
- **Listening,** only to users who agreed: `Voice::on_sound`, `VoiceCall::listen_to`, `stop_listening_to` and `listening_to`. It worked in a real call with one user, but Discord doesn't promise that bots can hear.
- **`library/opus`,** a decoder and an encoder for Opus in Rattle. It gives the same numbers as the reference, and is proved to have no undefined behavior.
- **MP3 files:** `Track::file`, `bytes` and `read` play them too. They look at what is in the file, not at its name.
- **`library/mp3`,** a decoder for MPEG 1, 2 and 2.5 Layer III, and a change of any rate to 48000 samples a second. Its samples are the same as those of Apple's decoder but for rounding, with one rare exception that `PLAN.md` describes, and it is proved to have no undefined behavior.
- `/listentest` in the example bot, and volume, a bell and an MP3 file in `/voicetest`.
- `speak`, `is_listened_to` and `is_listening` in `discord_mock`.
- **Short names for Bazel:** `@discord_rt`, `@discord_rt//:discord_voice` and `@discord_rt//:discord_mock`. The long ones still work.

### Changed

- `VoiceCall::stop` also ends what `play_over` started.

## 2.0.0, released as part of 2.1.0

Voice, all in Rattle. A bot for 1.x compiles without a change. **Voice has only been in a few short calls on the real Discord, and no expert has reviewed its encryption.** [Voice](/docs/voice) says what that means.

### Added

- **`discord_voice`, a library of its own:** `Voice::join` brings the bot into a voice channel, and `VoiceCall` plays files with Opus in them, with a queue, `pause`, `skip` and `stop`. It comes back by itself after a break, and follows when somebody moves the bot. `Voice::on_event` tells when a track ends.
- **DAVE, Discord's end-to-end encryption,** which it wants for every call. `VoiceCall::privacy_code` has the code to compare.
- `context.set_voice_channel`, for those who want to do the rest themselves.
- `Client::before_handlers` for other libraries, `context.write_log`, `context.intents`, `stopper.is_stopped` and `AGENT`.
- **A voice server in `discord_mock`:** `add_voice_channel`, `enter_voice`, `leave_voice`, `heard`, `privacy_code`, `break_voice`, `stop_encryption` and `is_in_voice`.
- `/voicetest` in the example bot.
- **More tests:** the official cases of the MLS working group, Wycheproof's for AES-GCM, XChaCha20 and P-256, and whole calls in which users come and go and connections break.

### Fixed

- `not_found` of `Event::MembersLoaded` left out ids that are too small to be real, since Discord sends those back as numbers without quotes. `discord_mock` does the same now.

### Left out

- **Volume, mixing, other kinds of files, and listening.** They need code that unpacks and packs Opus.

## 1.4.0, released as part of 2.1.0

### Added

- **Interactions and webhook events over HTTP:** `Client::endpoint` with `Endpoint` and the app's `PublicKey`, and `Client::without_gateway` for bots that need nothing else. Each request needs Discord's signature, and a forged or changed one gets a 401. [Interactions over HTTP](/docs/http) shows it, with the program in front that does the HTTPS.
- `Event::AppAuthorized` and `Event::AppDeauthorized`.
- **Signing in users:** `Login`, with a check of the state and with PKCE. `rest.for_user` acts for the user, and `LinkedAccount` is for linked roles. `Page` and `Visit` answer the browser.
- `rest.set_command_permissions` with `CommandRule`, `my_connections` and `my_member`.
- `Secret::new` and `Secret::from_env`, for secrets that are never printed.
- **Shared limits:** `LimitServer` and `SharedLimits`, so that several processes keep to Discord's limits together.
- **A cache outside of the bot:** `Client::outside_cache` keeps a copy in any `Store`, such as a database. [Large bots](/docs/large-bots) shows both.
- **`discord_mock`, a pretend Discord** for testing bots without a token. [Testing](/docs/testing) shows how.
- **`toolchain/new_bot.sh`** makes a project for a new bot, with a test and a script that builds and starts it.
- **`toolchain/website.sh`** makes a website of the documents and all public types.
- [docs/UPGRADING_RATTLE.md](https://github.com/discord-rt/discord.rt/blob/v2.2.0/docs/UPGRADING_RATTLE.md).
- **More tests:** 3,342 cases of Wycheproof for the encryption, and random and broken data for JSON, HTTP, WebSocket and TLS.

### Left out

- **AES-128-GCM.** Rattle has no way to use the processor's instructions for it, and doing without them safely can't be checked. [Encryption](/docs/encryption) says more. Discord takes the cipher that is there.

## 1.3.0, released as part of 2.1.0

### Added

- **Decimal numbers:** `CommandOption::decimal_choice`, `between_decimals` and `Reply::DecimalSuggestions`. Those for whole numbers are still there.
- **Limits are checked before sending:** texts, embeds, buttons, menus, blocks, forms, polls, files, commands and suggestions. `Error::Limit` says which part is wrong, such as `embed 2: field 3: the name has 300 characters, and Discord takes 256`.
- **Questions over the Gateway:** `context.find_members` by the start of a name, `ask_for_members` by ids, `load_sounds` and `load_channel_info`. `Event::MembersLoaded` has `request`, `not_found` and `presences` now.
- **Presences in the cache:** `Client::cached_presences`, off by default and with a limit, then `context.cache.presence`, `presences` and `context.old_presence()`.
- **Activities:** `Reply::LaunchActivity` starts the bot's Activity, and `Command::activity` is the command for it.

### Changed

- What Discord would refuse for its length or number now gives an `Error::Limit`, and no `Error::Discord` with the status 400. Nothing is sent. What was an `Error::Invalid` before still is one.

## 1.2.0, released as part of 2.1.0

### Added

- **Collectors:** `context.collect` waits for messages, reactions, clicks or a form, with a filter, a time and a largest number. It holds no thread, and always says why it ended. `context.is_collected()` tells a handler that a collector took the event.
- **A framework for commands**, for those who want it: `Framework`, `Action`, `Call` and `Cooldown`. It registers commands, reads options as the type you ask for, checks permissions, owners, servers and cooldowns, and has hooks, one place for errors and `/help`. [The framework](/docs/framework) shows both.
- `rest.update_commands` compares the bot's commands with those that Discord has, and only writes them if something is different.
- `Error::Say`, an error whose text is for the user.
- **The example bots:** `moderator` uses the framework now. `bot` has `/vote`, `/cookie` and `/owner`, and `/datatest` tries collectors.

## 1.1.0, released as part of 2.1.0

### Added

- **Messages:** `NewMessage::forward`, `NewMessage::voice`, `sticker`, `silent`, `no_previews`, `spoken`, `ping_author` for replies, and `no_embeds` for edits.
- **Embeds:** `timestamp`, `author_url`, `author_icon` and `footer_icon`.
- **Events:** every event that Discord documents has a type now. The 33 new ones are in the table below.
- **What was there before:** in a handler, `context.old_message()`, `old_messages()`, `old_member()`, `old_role()`, `old_channel()`, `old_guild()` and `old_voice()` give what the cache had before the event changed or removed it.
- **Typed fields** for what was only in `raw` before, which is still there:
  - `Message`: `kind`, `sent_at`, `edited_at`, `embeds`, `reactions`, `mentions_everyone`, `mentioned_roles`, `is_pinned`, `reference`, `replied_to`, `forwarded`, `stickers`, `thread`, `application_id` and `flags`
  - `User`: `avatar`, `banner`, `accent_color`, `is_system` and `flags`. `Member`: `avatar`, `joined_at`, `boosts_since`, `timeout_until`, `is_mute`, `is_deaf`, `is_pending` and `flags`
  - `Channel`: `position`, `is_age_restricted`, `slowmode`, `last_message_id`, `user_limit`, `owner_id`, `is_archived`, `is_locked`, `member_count`, `message_count`, `tags` and `flags`. `overwrites()` reads its special permissions
  - `Role`: `color`, `is_shown_apart`, `is_mentionable`, `is_managed`, `bot_id`, `icon` and `emoji`
  - `Guild`: `icon`, `banner`, `description`, `features`, `member_count`, `boost_level`, `boosts`, `language`, `verification`, `system_channel_id`, `rules_channel_id` and `afk_channel_id`
  - `Attachment`: `content_type`, `description`, `width`, `height` and `seconds`
- **Interactions:** `raw` without the token, `entitlements`, `place`, `installed_by_server`, `installed_by_user`, `server_language`, `channel` and `max_file_size`.
- `Command::installed_on`, for commands that users take along to every server.
- **Five endpoints:** `read_answer`, `command`, `command_permissions` and `all_command_permissions`. `command` is two of them, for one server and for all.
- **Long lists:** `all_messages`, `all_members`, `all_bans`, `all_audit_log`, `all_reactions` and `all_archived_threads` get page after page, up to a number that you give.
- **Text:** `timestamp` in all 9 styles, `bold`, `spoiler`, `code_block` and `escape`.
- **Links and times:** `avatar_link`, `banner_link`, `icon_link`, `emoji_link`, `message.link()`, `created_at(id)` and `seconds_of(time)`. `user.name()` is the name to show, and `member.is_in_timeout()` says what it says.
- **Running:** `Client::logger` and `log_level`, `Client::stops_on_signals` for Ctrl-C and `docker stop`, `context.latency(shard)`, `context.shard_of(guild_id)`, and `Client::compressed`.
- **The example bot:** `/testall` runs all its tests and writes a report. `/messagetest` tries the new messages, and `/datatest` the new fields, long lists and old values.

### Fixed

- The example bot's `/survey` had 12 parts in one form, and Discord takes 5. It is three forms now.

### Changed

- **33 events no longer come as `Event::Other`.** A bot that looked for one of these names there still compiles, but has to look for the new type instead:

  | Discord's name | Now |
  |---|---|
  | `RESUMED` | `Event::Resumed` |
  | `USER_UPDATE` | `Event::MeChanged` |
  | `GUILD_EMOJIS_UPDATE` | `Event::EmojisChanged` |
  | `GUILD_STICKERS_UPDATE` | `Event::StickersChanged` |
  | `PRESENCE_UPDATE` | `Event::PresenceChanged` |
  | `THREAD_LIST_SYNC` | `Event::ThreadsSynced` |
  | `THREAD_MEMBER_UPDATE` | `Event::ThreadMemberChanged` |
  | `THREAD_MEMBERS_UPDATE` | `Event::ThreadMembersChanged` |
  | `GUILD_SCHEDULED_EVENT_USER_ADD` | `Event::ScheduledEventUserAdded` |
  | `GUILD_SCHEDULED_EVENT_USER_REMOVE` | `Event::ScheduledEventUserRemoved` |
  | `VOICE_CHANNEL_EFFECT_SEND` | `Event::VoiceEffect` |
  | `VOICE_CHANNEL_STATUS_UPDATE` | `Event::VoiceStatusChanged` |
  | `VOICE_CHANNEL_START_TIME_UPDATE` | `Event::VoiceStartChanged` |
  | `VOICE_SERVER_UPDATE` | `Event::VoiceServer` |
  | `CHANNEL_INFO` | `Event::ChannelInfo` |
  | `GUILD_SOUNDBOARD_SOUND_CREATE` | `Event::SoundCreated` |
  | `GUILD_SOUNDBOARD_SOUND_UPDATE` | `Event::SoundChanged` |
  | `GUILD_SOUNDBOARD_SOUND_DELETE` | `Event::SoundDeleted` |
  | `GUILD_SOUNDBOARD_SOUNDS_UPDATE` | `Event::SoundsChanged` |
  | `SOUNDBOARD_SOUNDS` | `Event::SoundsLoaded` |
  | `AUTO_MODERATION_RULE_CREATE` | `Event::AutoModRuleCreated` |
  | `AUTO_MODERATION_RULE_UPDATE` | `Event::AutoModRuleChanged` |
  | `AUTO_MODERATION_RULE_DELETE` | `Event::AutoModRuleDeleted` |
  | `WEBHOOKS_UPDATE` | `Event::WebhooksChanged` |
  | `GUILD_INTEGRATIONS_UPDATE` | `Event::IntegrationsChanged` |
  | `INTEGRATION_CREATE` | `Event::IntegrationCreated` |
  | `INTEGRATION_UPDATE` | `Event::IntegrationChanged` |
  | `INTEGRATION_DELETE` | `Event::IntegrationDeleted` |
  | `APPLICATION_COMMAND_PERMISSIONS_UPDATE` | `Event::CommandPermissionsChanged` |
  | `SUBSCRIPTION_CREATE` | `Event::SubscriptionCreated` |
  | `SUBSCRIPTION_UPDATE` | `Event::SubscriptionChanged` |
  | `SUBSCRIPTION_DELETE` | `Event::SubscriptionDeleted` |
  | `RATE_LIMITED` | `Event::RateLimited` |

- The library uses the part of Rattle's own zlib example that unpacks, for `Client::compressed`. Nothing has to be installed for it.
- `Cache::me` follows changes to the bot's own user.
- The library refuses a form without parts, or with more than 5, before it sends it. Discord refused those anyway.
- The library refuses a message with both blocks and a poll before it sends it. Discord refused that anyway.

## 1.0.1

### Fixed

- **Interactions have workers of their own.** Before, four handlers that waited for a rate limit held up everything, so commands and buttons missed Discord's 3 seconds. Now 16 workers handle interactions, and 4 handle the other events. `Client::workers` and `Client::interaction_workers` change that.
- **The queue of events has a limit.** Before, slow handlers could fill the memory. Now 10000 events of each shard may wait, and 1000 interactions. `Client::queued_events` changes the first. If there is no room, the newest event is lost, the terminal says so, and the handler gets the new `Event::Lost`. The cache still learns from every event.
- **Answers to interactions are sent again** if the connection breaks or Discord has a problem, until the 3 seconds are over. If Discord then says that it has the answer already, that counts as success. Follow-ups aren't sent again, since they could show twice.
- **Never over 50 requests in any second.** Before, almost 100 could go out around the edge of a second. The same mistake was in the count of refused requests, for which Discord bans an address. A request also waits for its connection first now, and is counted after that.
- **`{:?}` hides secrets in data from Discord**, such as in `Event::Other` and `raw`: tokens, session ids and the addresses of webhooks. `to_json` still gives the real text.
- A request is sent again if no connection could be opened, whatever it does. Nothing was sent then, so that is safe.
- `toolchain/bootstrap.sh`, which `install.sh` spoke of, exists now. It builds the compiler from its source.

### Added

- `requests_per_second` on `Client` and `Rest`, for bots that Discord gave a higher limit.
- `Value::to_log`, which is `to_json` with the secrets hidden.
- [Hosting](/docs/hosting) shows how to restart a bot after a crash, with systemd and Docker.
- [What is covered](/docs/coverage) compares the library with everything that Discord offers.
- [SECURITY.md](https://github.com/discord-rt/discord.rt/blob/v2.2.0/SECURITY.md) and [CONTRIBUTING.md](https://github.com/discord-rt/discord.rt/blob/v2.2.0/CONTRIBUTING.md).
- A warning in the terminal if an interaction waited over 2 seconds for a worker.
- The guide says how to use the library from a project of its own, and `tests/outside` is one.
- GitHub runs the tests on each push and pull request, and the proofs once a week.

### Changed

- The guide recommends stunnel for the encryption, until an expert has reviewed this library's own. Nothing changes in the library.

### Good to know

- Up to 20 handlers run at once now, and not 4. That matters if they share something without a `Mutex`.
- A panic in a handler ends the whole bot, as before. The guide says so now.

## 1.0.0

The first stable version: the gateway, REST, slash commands and other interactions, Components V2, models and functions for the rest of the bot API, a cache, permissions and shards. There is no voice.
