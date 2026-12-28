export type Page = { slug: string; title: string; about: string };
export type Group = { title: string; pages: Page[] };

/** The order of the guides. Each slug is a file in content/guides or content/generated. */
export const groups: Group[] = [
  {
    title: "Start here",
    pages: [
      { slug: "introduction", title: "Introduction", about: "What discord.rt is, and what to know before you use it" },
      { slug: "first-bot", title: "Your first bot", about: "From nothing to a bot that answers /ping" },
      { slug: "existing-project", title: "Add it to a project", about: "The Bazel lines, for a project you have already" },
      { slug: "claude-code", title: "Build with Claude Code", about: "A skill that plans, builds and tests a bot with you" },
      { slug: "examples", title: "Example bots", about: "Three bots to read, run and take apart" },
    ],
  },
  {
    title: "Basics",
    pages: [
      { slug: "events", title: "Events", about: "Intents, handlers, and what happens when they are slow" },
      { slug: "messages", title: "Messages", about: "Sending, replying, mentions and formatting" },
      { slug: "commands", title: "Slash commands", about: "Registering commands and answering in time" },
      { slug: "errors", title: "Errors", about: "Every kind of error, and what to do about it" },
      { slug: "running", title: "Token, log and shutdown", about: "Keeping the token safe and stopping cleanly" },
    ],
  },
  {
    title: "Interactions",
    pages: [
      { slug: "framework", title: "The framework", about: "Typed options, checks, cooldowns and /help" },
      { slug: "collectors", title: "Collectors", about: "Waiting for the next messages, clicks or reactions" },
      { slug: "components", title: "Components", about: "Messages made of blocks, with buttons and pictures" },
      { slug: "forms", title: "Forms", about: "Asking for text, choices, users and files" },
    ],
  },
  {
    title: "Servers",
    pages: [
      { slug: "servers", title: "Managing servers", about: "Channels, roles, webhooks, polls and the audit log" },
      { slug: "cache", title: "Cache", about: "What the bot knows without asking Discord" },
      { slug: "permissions", title: "Permissions", about: "What a member may do in a channel" },
      { slug: "presence", title: "Presence", about: "The bot's status, and seeing that of others" },
    ],
  },
  {
    title: "Voice",
    pages: [
      { slug: "voice", title: "Playing sound", about: "Joining a channel, queues, volume and mixing" },
      { slug: "listening", title: "Listening", about: "Hearing the users who agreed to it" },
    ],
  },
  {
    title: "Going live",
    pages: [
      { slug: "testing", title: "Testing", about: "A pretend Discord, with no token and no internet" },
      { slug: "hosting", title: "Hosting", about: "systemd, Docker, and restarts that help" },
      { slug: "tunnel", title: "The tunnel", about: "Letting stunnel do the encryption" },
      { slug: "large-bots", title: "Large bots", about: "Shards, shared limits and an outside cache" },
    ],
  },
  {
    title: "Over HTTP",
    pages: [
      { slug: "http", title: "Interactions over HTTP", about: "Commands without a gateway connection" },
      { slug: "sign-in", title: "Sign-in and linked roles", about: "Letting users sign in with Discord" },
      { slug: "games", title: "Games and lobbies", about: "Players, lobbies and activities" },
    ],
  },
  {
    title: "About the library",
    pages: [
      { slug: "coverage", title: "What is covered", about: "Next to Discord's API and discord.js" },
      { slug: "stability", title: "Stability", about: "What can change between versions" },
      { slug: "encryption", title: "Encryption", about: "What the library's own TLS does and leaves out" },
      { slug: "proofs", title: "What is proved", about: "And what the proofs do not say" },
      { slug: "changelog", title: "Changelog", about: "What each version brought" },
    ],
  },
];

export const pages: Page[] = groups.flatMap((it) => it.pages);
/** The introduction is what people see first, so it has the shortest address. */
export const hrefOf = (slug: string) => (slug === "introduction" ? "/" : `/docs/${slug}`);
