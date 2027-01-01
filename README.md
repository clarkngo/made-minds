# Made Minds

A field guide to fictional AIs and robots from film, anime, series and games, and what would happen if someone actually built them.

**Live:** https://clarkngo.github.io/made-minds/

Each entry covers who the character is, how you would build it with real technology, what it does, what it would do to society, and the closest thing today. Every mind is drawn only as its eyes, which follow your pointer. A map places them on any two of six scores.

The [night museum](https://clarkngo.github.io/made-minds/world/) is a small 3D place where you can walk up to some of them and ask questions. You play a small curious robot. Doors lead from the hall to the scrapyard, a habitat for machines with heart, and the neon street, where the almost people live. The music and sound effects are generated in the browser by `world/sound.js`, so there are no audio files.

It is a static site: plain HTML, CSS and JavaScript, with no build step.

## Run locally

```bash
python3 -m http.server 8000
```

## Add a mind

1. Copy a block in `data/minds.js` and edit it. The comment at the top explains the six scores.
2. Pick a drawing type and colours in `eye`. The types are in `assets/eyes.js`.
3. Regroup everyone: `node tools/cluster.mjs`. This rewrites `data/clusters.js`.

To put someone in the museum, give them four short first-person `talk` lines in `data/minds.js`. Add `home:"yard"` or `home:"street"` to put them in the scrapyard or on the neon street instead, and give them a spot and a daily routine in `LIFE` in `world/yard.js` or `world/street.js`. The hall places them and grows to fit. Minds without a body hang on the wall, everyone else gets a pedestal.

Group names live in `tools/cluster-names.json`. Each name follows a typical member, so it stays with the right group when scores change.

## Files

| File | What it holds |
|---|---|
| `data/minds.js` | All entries, scores and eye settings |
| `data/clusters.js` | Generated groups |
| `assets/eyes.js` | The eye drawings |
| `assets/app.js` | Wall, map and entry view |
| `world/` | The night museum, scrapyard and neon street (Three.js, loaded from jsDelivr). `world.js` is walking and talking, `kit.js` is bodies and materials, `life.js` is daily routines, and each place has its own file |
| `tools/cluster.mjs` | k-means grouping |

An unofficial fan project. Characters belong to their creators. The drawings are original.
