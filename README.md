# Made Minds

A field guide to fictional AIs and robots from film, anime, series and games, and what would happen if someone actually built them.

**Live:** https://clarkngo.github.io/made-minds/

Each entry covers who the character is, how you would build it with real technology, what it does, what it would do to society, and the closest thing today. Every mind is drawn only as its eyes, which follow your pointer. A map places them on any two of six scores.

You can also [visit them](https://clarkngo.github.io/made-minds/world/). You play a small curious robot walking through ten 3D habitats: a cosy house, a scrapyard, a neon street, a test bunker, a server cavern, a spaceship, the inside of the network, a town square, an overgrown island and a robot lab. Everyone in the collection lives in one of them. Walk up to anyone and ask questions. The music and sound effects are generated in the browser by `world/sound.js`, so there are no audio files.

It is a static site: plain HTML, CSS and JavaScript, with no build step.

## Run locally

```bash
python3 -m http.server 8000
```

## Add a mind

1. Copy a block in `data/minds.js` and edit it. The comment at the top explains the six scores.
2. Pick a drawing type and colours in `eye`. The types are in `assets/eyes.js`.
3. Regroup everyone: `node tools/cluster.mjs`. This rewrites `data/clusters.js`.

To put someone in a habitat, give them four short first-person `talk` lines and a `home` in `data/minds.js`: `house`, `yard`, `street`, `bunker`, `cavern`, `ship`, `net`, `square` or `island`. They get a body, a voice and a spot automatically. Give them a `famous` moment to show when you talk to them, and some `idle` lines to mutter when you don't. An optional `quote` shows one short line they really said. To choose their spot and daily routine, add them to `LIFE` in that habitat's file, such as `world/house.js`. Coats, hair, sizes and body types are at the top of `world/kit.js`, and voices are in `world/sound.js`.

Group names live in `tools/cluster-names.json`. Each name follows a typical member, so it stays with the right group when scores change.

## Files

| File | What it holds |
|---|---|
| `data/minds.js` | All entries, scores and eye settings |
| `data/clusters.js` | Generated groups |
| `assets/eyes.js` | The eye drawings |
| `assets/app.js` | Wall, map and entry view |
| `world/` | The ten habitats (Three.js, loaded from jsDelivr). `world.js` is walking and talking, `kit.js` is bodies and materials, `life.js` is daily routines, and each habitat has its own file |
| `tools/cluster.mjs` | k-means grouping |

An unofficial fan project. Characters belong to their creators. The drawings are original.
