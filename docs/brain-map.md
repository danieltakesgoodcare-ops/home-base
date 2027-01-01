# Brain map: every note and AI chat, sorted by project

![Circles with dots in them: each circle is a project, each dot a note or a chat](brain-map.png)

Each circle is a project or a folder. Each dot is a note, and its color and shape show which AI a chat is from. Click a circle to see what's in it, click a dot to read it, or search inside everything.

It only reads. It never changes a note, and nothing leaves your device.

## In the browser

1. Open [the brain map](https://danieltakesgoodcare-ops.github.io/home-base/brain-map/) in Chrome or Edge on a computer.
2. Click **Choose a folder** and pick your notes, for example your Obsidian vault.

## In Obsidian

1. [Download Home Base](https://github.com/danieltakesgoodcare-ops/home-base/archive/refs/heads/main.zip) and unzip it.
2. In Obsidian, open **Settings > Community plugins**. Turn community plugins on if they're off.
3. Next to **Installed plugins**, click the folder icon. Copy the folder `ai-brain-map` (it's in `brain-map` in the download) into the folder that opens.
4. Click the round arrow next to the folder icon, then switch on **AI Brain Map**.
5. Click the brain icon on the left.

It isn't in Obsidian's own plugin list, so it doesn't update by itself.

## How a note finds its circle

Folders work right away: a note goes into the circle of its top folder. For projects of your own:

- **Make a project.** Give a note the property `brain` with the value `topic`. The note's name is the project's name.
- **Put a note into it.** Link to the project anywhere in the note, like `[[Robot arm]]`.
- **Or leave your notes as they are.** Make a note called `Sorting` in a folder `AI Brain`, with one line for each note: `- [[Parts list]] goes to [[Robot arm]]`

## AI chats

The map doesn't fetch your chats. Save a chat as a note, or ask the AI to write one at the end, with this at the top:

```
---
brain: chat
tool: ChatGPT
date: 2026-12-01
topics: [Robot arm]
---
```

ChatGPT, Codex, Claude, Claude Code, Gemini and NotebookLM each have their own mark. Every other tool gets a gray square.
