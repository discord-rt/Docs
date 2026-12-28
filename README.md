# discord.rt docs

The documentation of [discord.rt](https://github.com/discord-rt/discord.rt), a Discord bot library for Rattle: guides, and a reference of all public types and functions.

It is made with Next.js, React, TypeScript and Tailwind CSS. The build writes plain files, so any web server can have them.

## Work on it

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # gets the newest release, and writes the site to out/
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

Each build finds the newest release on GitHub by itself, and makes the reference, the changelog and the version in the header from it. So after a release, only build the site again: on Vercel, press **Redeploy** or push something. The install commands in the guides don't even need that, since the browser asks GitHub for the newest release.

A tag alone is not enough: it has to be published as a release, and not as a pre-release. If GitHub can't be reached, the build uses the files that are in `content/generated`.

`pnpm check` names each example in the guides that the library doesn't have in its own docs, comments or example bots any more. The library's tests compile those, so an example that is there works. Run it after a release that changes much.

In a code block of a guide, `{{NEWEST}}` is the newest release. Elsewhere, `{{TAG}}` is the release that the site was built from.

## Put it online

Serve the folder `out`. The server has to find `docs/events.html` for `/docs/events`, as GitHub Pages, Vercel, Netlify and Cloudflare Pages do.

| Variable for the build | When you need it |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | If the site isn't at `https://docs.discordrt.com`. The sitemap, `robots.txt` and the preview picture need the address |
| `NEXT_PUBLIC_BASE_PATH` | If the site is in a subfolder, such as `/Docs` |

## Others' work

`lib/rattle.tmLanguage.json` colors the Rattle code. It comes from [rattle-vscode](https://github.com/saadfikri/rattle-vscode), under the Apache License 2.0.
