# discord.rt docs

The documentation of [discord.rt](https://github.com/discord-rt/discord.rt), a Discord bot library for Rattle: guides, and a reference of all public types and functions.

It is made with Next.js, React, TypeScript and Tailwind CSS. The build writes plain files, so any web server can have them.

## Work on it

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # writes the site to out/
pnpm check      # after a build: examples and links
```

| Folder | What is in it |
|---|---|
| `content/guides` | The guides, in MDX |
| `content/generated` | Made by `pnpm sync`. Don't change it by hand |
| `lib/navigation.ts` | The order of the guides in the sidebar |
| `components/docs` | What guides can use: `Callout`, `Steps`, `Tabs`, `Chat`, `Files` |
| `scripts` | `sync` and `check` |

A new guide is a file in `content/guides` and a line in `lib/navigation.ts`. The sitemap takes it from there.

## A new version of the library

1. Change `VERSION` in `lib/site.ts`.
2. Run `pnpm sync`. It reads the tag of that version from a clone in `../discord.rt`, or from the one in `LIBRARY`.
3. Run `pnpm build` and `pnpm check`. The check names each example in the guides that the library doesn't have in its own docs or example bots any more. The library's tests compile those, so an example that is there works.

## Put it online

Serve the folder `out`. The server has to find `docs/events.html` for `/docs/events`, as GitHub Pages, Vercel, Netlify and Cloudflare Pages do.

| Variable for the build | When you need it |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | If the site isn't at `https://docs.discordrt.com`. The sitemap, `robots.txt` and the preview picture need the address |
| `NEXT_PUBLIC_BASE_PATH` | If the site is in a subfolder, such as `/Docs` |

## Others' work

`lib/rattle.tmLanguage.json` colors the Rattle code. It comes from [rattle-vscode](https://github.com/saadfikri/rattle-vscode), under the Apache License 2.0.
