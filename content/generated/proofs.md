---
title: What is proved
description: Which parts Rattle's prover accepts, and what that does not promise.
source: docs/PROOFS.md
---

Rattle's prover accepts these parts. `toolchain/run.sh bazel build //library/...` checks them again. The first time takes over an hour, since Rattle's own library is proved too.

| Part | What is proved |
|---|---|
| `gateway` | `step` only ever makes a transition that the table in `specs/Lib.antt` allows, and always returns |
| `rate_limit` | `count` never grants a request over the limit, and only refuses at the limit. `Window` never counts more than its limit, and always returns |
| `voice` | `step` for the connection to a voice server only makes transitions that its table allows. Reading packets and Ogg files has no undefined behavior |
| `permissions` | Owners and administrators may do everything. A denied permission is gone unless something allows it, for each single bit. It never panics and always returns |
| `json` | Reading and printing never panic, on any text or value |
| `http`, `websocket` | No undefined behavior, whatever bytes come in. A panic isn't ruled out |
| `opus` | The same, whatever is in a packet. That it gives the right sound is only tested, against the reference |
| `mp3` | The same, whatever is in a file. That it gives the right sound is only tested, against Apple's decoder |
| `crypto`, `tls`, `mls`, `dave` | The same, also for the check of Discord's Ed25519 signatures and for messages and sound from strangers in a call. This doesn't mean that the encryption or the signatures are secure |
| Rattle's own `inflate`, for `Client::compressed` | It unpacks exactly what the zlib format says, and never panics. That proof comes with Rattle |

**`discord_rt`, the library that bots use, isn't proved.** Its `BUILD.bazel` says `proved = False`. That includes the parts that take data from outside: `endpoint` and `web`, which answer HTTP, `login`, and `shared` and `outside` for large bots. **`discord_voice` isn't proved either**: it has the threads and connections of a call. `discord_mock`, `codegen`, `doctest`, `website`, the example bots and the programs that run the tests aren't proved.

## What the proofs don't say

- That stack or memory never run out. The JSON parser stops at 128 levels, which is tested and not proved.
- That JSON is read correctly. That is only tested.
- That the bot as a whole keeps to Discord's limits. The proof is about `count`, which counts for one window. That no second has more than 50 requests, wherever it starts, is only tested, with 20,000 random times. How `Limiter` puts windows together, and what it learns from Discord's answers, is only tested.
- That `in_channel` and `usable` follow all of Discord's rules. That is only tested, also against a second calculator.
- That the queue of events keeps to its limit, and tells of each loss. That is only tested.
- That shards keep to one Identify in 5 seconds. That is only tested.
- That `Session` does what each phase asks for. The proof is about which phase may follow which.
- That the encryption is secure, that certificates are judged rightly, or that timing gives nothing away. [Encryption](/docs/encryption) says how it is tested.
- That the encryption of voice is secure or right, that sound never goes out unencrypted, or that packets go out in time. All of that is tested. [Voice](/docs/voice) says what the risks are.
- That a forged request never reaches a bot. The check of the signature has no undefined behavior, and that is the proof. That it takes the right signatures and refuses others is tested, with Wycheproof's and Discord's cases.
- Anything about a bot. It uses `discord_rt`, so Rattle gives no guarantees for it.
