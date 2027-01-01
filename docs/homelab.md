# Home Base for home labs

One page for everything you run at home, with a light that shows what's on. It takes about five minutes.

![Six home lab apps, each with a light](homelab.png)

## 1. Put the page on your server

A page on `https://` isn't allowed to check `http://` addresses, so for the lights you want your own copy on your home network:

```
git clone https://github.com/danieltakesgoodcare-ops/home-base
cd home-base/docs
docker compose up -d
```

Then open `http://<your server>:8085`. On TrueNAS, Unraid or Portainer you can paste [`compose.yaml`](compose.yaml) instead, after you change the folder in it to where you cloned the project. No Docker? Any web server can serve the folder.

> **Note about plain `http://`:** When opened via a LAN IP (`http://192.168...`), browsers disable offline app install (service worker), direct clipboard copy, and Brain note editing. To keep those features on a server, serve it over HTTPS (for example via Tailscale Serve or a reverse proxy) — though browsers won't let an `https://` page ping plain `http://` apps.

## 2. Add your apps

1. On the first page, press **I have a home lab** (later: **Edit**, then **+ Home lab apps**).
2. Type the address of your server, like `192.168.1.20`, and tick what runs on it: TrueNAS, Proxmox, Jellyfin, Plex, Immich, Home Assistant, Pi-hole, Uptime Kuma and more.
3. Each app is added with its usual port. If yours is different, press **Edit** and tap the link. For anything else, press **+ Add a link**.

**The light:** green means something answered at that address. Red means nothing did. Gray means your browser can't check it. It isn't a real monitor: use Uptime Kuma for alerts. An app with a self-signed certificate (Proxmox, Portainer) can show red until you've opened it once and accepted the certificate.

## 3. Use it on your phone and away from home

- **Settings > Copy to another device** gives you a link with your whole setup. It holds your home addresses, so send it only to yourself.
- Away from home, use a private network such as [Tailscale](https://tailscale.com) and enter your server's Tailscale name as its address. **Don't open this page or your apps to the internet:** the page has no login.

## 4. Your lab notebook in the same place

Open the **Brain** tab and choose the folder where you keep your notes, for example an Obsidian vault. Ideas that work well:

- **One note per machine and per app:** what it's for, where its data is, how to restore it. Link them with `[[double brackets]]`, and the map shows what depends on what.
- **One note for jobs:** lines like `- [ ] Replace the boot drive` from all notes show up under **To do**.
- **Let your AI read it.** If an AI helps with your server, point it to the same folder. It knows your setup, and writes down what it changed. Never put passwords in there.

Picking a folder needs Chrome or Edge, and the page has to be on `https://` or on `localhost`. On a plain `http://` page, other browsers and phones can only open the files for reading.

## Good to know

Your links are kept in your browser, not on the server. Everybody who opens the page sets up their own, and nobody sees yours. Save a copy with **Settings > Save as a file**.
