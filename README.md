# Home Base

Your own start page: every site and app you use in one place, a map of it all, and your notes as a brain you can click through. You set it up by tapping. **No server, no account, no code.**

**[Open Home Base](https://danieltakesgoodcare-ops.github.io/home-base/)** · **[▶ Watch the start-to-finish tour](https://danieltakesgoodcare-ops.github.io/home-base/docs/tour.html)** ([direct video](docs/tour.mp4))

[![Watch the Home Base start-to-finish tour](docs/tour.jpg)](https://danieltakesgoodcare-ops.github.io/home-base/docs/tour.html)

![Links in groups, with a search box](docs/links.png)

## Two ways to use it

**No home lab? Start here.** [Open the page](https://danieltakesgoodcare-ops.github.io/home-base/) and tap the sites you use. There's nothing to install and no server. Your links stay in your browser.

**Got a home lab? Start here.** Run your own copy on your server, type its address, tick your apps, and each one gets a light that shows if it's on: [the guide for home labs](docs/homelab.md), about five minutes.

## What it does

- **Links your way.** Tap the sites you use, add your own, sort them into groups, drag them around. Search finds a link, or searches the web.
- **Map.** The same links as a mind map. Tap a dot to open it.
- **Brain.** Open a folder of Markdown notes, like an [Obsidian](https://obsidian.md) vault. You see how your notes connect, read them, search them, and tick off every `- [ ]` to-do in one list. In Chrome or Edge on a computer (over `https://` or `http://localhost`) you can also edit notes and add new ones. In other browsers, on phones, or over plain LAN `http://` you can only read them.
- **Brain map.** Many notes, or chats with several AI tools? The [brain map](docs/brain-map.md) sorts them into your projects, in the browser or as an Obsidian plugin.
- **On all your devices.** Settings > **Copy to another device** gives you a link with your setup in it. Changes don't sync by themselves, so copy again after a change.
- **For home labs:** add TrueNAS, Jellyfin, Immich, Home Assistant, Pi-hole and more in one step, each with a light.
- **Works offline** after the first visit, and installs like an app (Chrome and Edge: Install. iPhone: Share > Add to Home Screen) when opened over `https://` or `http://localhost`.

![A map of notes with one note open](docs/brain.png)

## Your data

Your links are saved in your browser, on your device. Your notes stay in their folder. There's no server behind this page that gets them. To show a site's own picture, or the light, your browser asks that site directly.

Clearing the browser's data deletes your links, so use Settings > **Save as a file** now and then. The link from "Copy to another device" holds all your links: send it only to yourself.

## Let your AI keep the notes

This started as the page for my AI helpers. They forget everything between chats, so they write down what's done, what's next and what needs me, in plain Markdown files. I open the same folder and see it all. The files in [`template`](template) are a start: put them in a folder, open it in **Brain**, and tell your AI to read `Queue Board.md` first and to update it when a job is done. (Note: `Map.canvas` and Obsidian Tasks blocks are optional extras for Obsidian; Brain reads `.md` notes and `- [ ]` checkboxes directly.)

## Run your own copy

Fork this repo and turn on GitHub Pages, or put the files on any web server. If you want the light to work for `http://` addresses at home, open the page over `http://` too: browsers don't let an `https://` page check them.

```
python -m http.server 8080        # Windows (use python3 on Mac/Linux), then open http://localhost:8080
node tests/base_test.js           # unit tests (Node 20+)
node tests/brain_map_test.js
node tests/page_test.mjs          # browser tests (Node 22+; set CHROME=/path/to/chrome on Mac/Linux)
```

Tested in Edge on Windows, also at phone size. Not tested yet on a real iPhone, a Mac or in Firefox. If something is off, please open an issue.

## Who made it

Idea and testing: Daniel Johnson, an engineering student. The code was written with Claude, Anthropic's AI. The notes map takes its idea from Obsidian's graph view. This project isn't connected to Obsidian or to any site it links to. MIT license.
