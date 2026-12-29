# Orson Code's home page

The site at [orson.aayanmishra.com](https://orson.aayanmishra.com), made with Next.js. It also serves `install.sh` and `install.ps1`, which are copies of the ones in [Orson-Code](https://github.com/Aayan-Mishra/Orson-Code), where the app is. They get the app from that repository's releases, so there has to be one before the install commands work.

## Work on it

You need Node 24.

```bash
npm install
```

```bash
npm run dev
```

It opens at http://localhost:5210.

## Put it online

Import this repository in [Vercel](https://vercel.com). It recognizes Next.js, so there's nothing to set. Then add the domain under **Domains** in the project's settings.

## The docs

The words at `/docs` are in `app/docs/page.tsx`, and the list of topics is in `lib/docs.ts`. A topic with `since` only shows up on the live site once `VERSION` in `lib/site.ts` is at least that high, so raise `VERSION` when a new release is out. While you work on the site, all of them show, with a note.

## The windows on the page

They're the app's real interface, playing a made-up job from `demo` instead of talking to the engine. What's played is already built, in `public/demo`, so the site doesn't need the app's code.

To build it again after the app changes, put this folder in the Orson-Code folder as `site` and run `npm run demo` in here. `npm run shots` then takes the still pictures again. That one needs Google Chrome.
