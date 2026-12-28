import release from "../content/generated/release.json" with { type: "json" };

/** The release these docs describe. `pnpm sync` finds the newest one, and each build runs it. */
export const VERSION = release.version;
export const TAG = `v${VERSION}`;
export const REPOSITORY = "https://github.com/discord-rt/discord.rt";
export const DOCS_TITLE = "discord.rt";

/** Where the site is. The sitemap and the preview picture need the whole address. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://docs.discordrt.com";

/** Set this if the site lives in a subfolder, such as `/Docs` on GitHub Pages. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
