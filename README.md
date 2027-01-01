# Made Minds

A field guide to fictional AIs and robots from film, anime, series and games, and what would happen if someone actually built them.

**Live:** https://clarkngo.github.io/made-minds/

Each of the 73 entries covers who the character is, how you would build it with real technology, what it does, what it would do to society, and the closest thing today. Every mind is drawn only as its eyes, which follow your pointer. A map places them on any two of six scores.

It is a static site: plain HTML, CSS and JavaScript, with no build step.

## Run locally

```bash
python3 -m http.server 8000
```

## Add a mind

1. Copy a block in `data/minds.js` and edit it. The comment at the top explains the six scores.
2. Pick a drawing type and colours in `eye`. The types are in `assets/eyes.js`.
3. Regroup everyone: `node tools/cluster.mjs`. This rewrites `data/clusters.js`.

Group names live in `tools/cluster-names.json`. Each name follows a typical member, so it stays with the right group when scores change.

## Files

| File | What it holds |
|---|---|
| `data/minds.js` | All entries, scores and eye settings |
| `data/clusters.js` | Generated groups |
| `assets/eyes.js` | The eye drawings |
| `assets/app.js` | Wall, map and entry view |
| `tools/cluster.mjs` | k-means grouping |

An unofficial fan project. Characters belong to their creators. The drawings are original.
