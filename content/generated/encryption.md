---
title: Encryption
description: What the library's own TLS client checks, what it leaves out, and how it is tested.
source: docs/TLS.md
---

Discord only takes encrypted connections. Rattle has no TLS library, so this project has one of its own, written in Rattle: `library/crypto` and `library/tls`. A bot uses it without any setup, except that the system needs its list of trusted roots. On Debian or Ubuntu that is the package `ca-certificates`.

**No expert has reviewed it.** Rattle proves that it has no undefined behavior, but not that it is secure. Writing your own cryptography is risky, even when it passes every test. If that matters to you, let [a tunnel](/docs/tunnel) do the encryption.

## What it speaks

- TLS 1.3 only, with `TLS_CHACHA20_POLY1305_SHA256` and X25519. A server without these is refused.
- Certificates with RSA keys of 2048 to 8192 bits, P-256 or P-384, signed with SHA-256, SHA-384 or SHA-512.

### Why there is no AES

AES-128-GCM is the cipher that every TLS 1.3 server has to know, so a second cipher would be that one. Processors have instructions that do it safely, but Rattle can't use them: it has no `asm!` and no `core::arch`. The usual way without them looks up secret bytes in tables, and that shows in the time it takes. There is a slower way without tables, but it is much code that is easy to get wrong, and Rattle promises nothing about timing that it could be checked against. Discord takes ChaCha20-Poly1305, so a bot would gain nothing from that risk.

[Voice](/docs/voice) is another matter. Discord's end-to-end encryption knows no cipher but AES-128-GCM, so `library/crypto` has it for that alone, in the slow way without tables. TLS still doesn't use it.

## What it checks

- The certificate is for the right server, valid now, meant for servers, and signed by a root that the system trusts. There is no way to turn this off.
- Every authority on the way there may sign certificates, and none has a rule that this library doesn't know.
- The server has the certificate's key, and nobody changed the handshake or any record.
- A connection that ends without the server's word counts as broken.

## What it doesn't do

- It doesn't ask whether a certificate was revoked, and doesn't look for certificate transparency.
- It can't promise that secrets don't show in how long something takes. The code has no branch and no index that depends on a secret, but Rattle promises nothing about timing.
- It doesn't wipe keys from memory.
- It has no session resumption, no early data, no client certificates and no retry with another key exchange.

## How it is tested

`toolchain/run.sh bazel test //...` runs, among others:

- examples from the RFCs, answers from OpenSSL, and good and bad certificates
- 3,342 cases from [Wycheproof](https://github.com/C2SP/wycheproof), which are made to find known mistakes. They are for X25519, ChaCha20-Poly1305, HMAC, HKDF, ECDSA, RSA and Ed25519, and are in `tests/wycheproof`
- a recorded connection, played back byte for byte with changes and cuts
- a server that lies: its encryption is right, but its messages are broken in 1,200 ways, and 3,000 connections that break later on
- 184,000 broken texts, responses and frames for the parsers of JSON, HTTP and WebSocket, in `tests/fuzz`

These broken inputs look random, but are the same in each run. A fuzzer that learns from the program, such as AFL, would look deeper. There is none for Rattle.

By hand, and so not part of the repository's tests, it also passed:

- random messages compared with OpenSSL
- connections to `openssl s_server` with good and bad certificates
- a server that breaks the protocol in more than thirty ways
- connections to a few public websites with the system's roots

It also works with the real Discord. On 27 December 2026, the example bot ran `/testall` there twice without a tunnel, and all 207 checks passed both times. They use the API and the gateway, for about a minute each time. That shows that it connects and works, and not that it is secure: still, no expert has reviewed it.
