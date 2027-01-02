// All of the sound in every habitat is made here with Web Audio. There are no audio files.
const hz = n => 440 * 2 ** ((n - 69) / 12), rand = (a, b) => a + Math.random() * (b - a);
// Each bar: bass note, chord, melody for each beat (0 is a rest). Numbers are MIDI notes.
// Test bunker: a music-box waltz in D minor, then the same kind of waltz with the worry gone.
const NIGHT = [
  [38, [57, 60, 64], [81, 0, 77]], [34, [58, 62, 65], [74, 77, 81]], [43, [58, 62, 65], [82, 0, 79]], [45, [57, 62, 64], [76, 0, 0]],
  [38, [57, 60, 65], [77, 0, 74]], [41, [57, 60, 64], [72, 76, 77]], [34, [58, 62, 65], [77, 74, 70]], [45, [55, 61, 64], [73, 0, 0]],
];
// Cosy house: a music-box waltz in D major, then a lullaby in G.
const DAY = [
  [38, [57, 61, 66], [81, 0, 78]], [43, [59, 62, 66], [74, 79, 83]], [40, [55, 59, 66], [83, 0, 79]], [45, [57, 62, 64], [76, 0, 81]],
  [35, [57, 62, 66], [78, 0, 74]], [43, [59, 62, 66], [71, 74, 79]], [40, [55, 59, 62], [76, 79, 78]], [45, [55, 61, 64], [76, 0, 0]],
];
// The scrapyard: warm and open, in F with a raised fourth. Evening first, then a quieter night.
const DUSK = [
  [41, [57, 60, 64], [72, 0, 76]], [43, [59, 62, 65], [77, 76, 74]], [40, [55, 59, 64], [71, 0, 67]], [45, [57, 60, 64], [69, 72, 76]],
  [38, [57, 60, 65], [77, 0, 81]], [43, [55, 59, 65], [79, 77, 74]], [41, [57, 60, 64], [76, 0, 72]], [36, [55, 60, 64], [74, 72, 0]],
];
const STARS = [
  [41, [57, 60, 64], [76, 0, 0]], [36, [55, 60, 64], [79, 0, 72]], [38, [57, 60, 65], [77, 0, 0]], [43, [55, 59, 62], [74, 0, 71]],
  [41, [57, 60, 64], [72, 0, 0]], [36, [55, 60, 64], [76, 0, 79]], [43, [55, 59, 65], [77, 76, 74]], [36, [55, 60, 64], [72, 0, 0]],
];
// The neon street: slow, in four, with long electric piano notes. In the rain first, then after it.
const RAIN = [
  [45, [60, 64, 67, 71], [76, 0, 74, 71]], [41, [57, 60, 64, 67], [72, 0, 0, 0]], [38, [57, 60, 64, 65], [77, 76, 0, 72]], [40, [56, 62, 67], [71, 0, 74, 0]],
  [45, [60, 64, 67, 71], [76, 79, 0, 76]], [41, [57, 60, 64, 67], [72, 0, 69, 0]], [43, [59, 62, 65, 69], [74, 0, 77, 76]], [40, [56, 62, 67], [71, 0, 0, 0]],
];
const AFTER = [
  [36, [59, 64, 67], [79, 0, 76, 74]], [45, [60, 64, 67], [72, 0, 0, 76]], [41, [57, 60, 64], [77, 0, 76, 72]], [43, [59, 62, 69], [74, 0, 0, 0]],
  [40, [59, 62, 67], [79, 0, 83, 0]], [45, [60, 64, 67], [76, 0, 72, 0]], [38, [57, 60, 65], [74, 76, 77, 0]], [43, [59, 62, 65], [76, 74, 0, 0]],
];
const LULLABY = [
  [43, [55, 59, 62], [74, 0, 71]], [40, [55, 59, 64], [67, 0, 0]], [36, [55, 60, 64], [72, 0, 76]], [38, [54, 57, 62], [74, 0, 0]],
  [43, [55, 59, 62], [71, 0, 74]], [40, [55, 59, 64], [79, 0, 0]], [45, [57, 60, 64], [76, 74, 72]], [43, [55, 59, 62], [71, 0, 0]],
];
const CLEAR = [
  [41, [57, 60, 65], [81, 0, 77]], [46, [58, 62, 65], [74, 77, 82]], [43, [58, 62, 67], [79, 0, 77]], [36, [58, 60, 64], [76, 0, 72]],
  [38, [57, 62, 65], [77, 0, 74]], [46, [58, 62, 65], [74, 0, 70]], [36, [58, 60, 64], [72, 74, 76]], [41, [57, 60, 65], [77, 0, 0]],
];
// Server cavern: very slow, in four, over a low drone. Then a brighter mode of the same idea.
const DEEP = [
  [40, [55, 59, 64], [71, 0, 0, 0]], [40, [57, 60, 64], [0, 0, 72, 71]], [36, [55, 59, 64], [67, 0, 0, 0]], [35, [54, 59, 62], [0, 66, 0, 0]],
  [40, [55, 59, 66], [78, 0, 76, 0]], [45, [57, 60, 64], [0, 0, 72, 0]], [36, [55, 60, 66], [71, 0, 67, 0]], [35, [54, 57, 63], [66, 0, 0, 0]],
];
const RISE = [
  [40, [56, 59, 64], [71, 0, 76, 0]], [45, [57, 61, 64], [73, 0, 0, 0]], [42, [57, 61, 66], [78, 0, 76, 0]], [35, [54, 59, 63], [75, 0, 0, 0]],
  [40, [56, 59, 64], [80, 0, 78, 76]], [45, [57, 61, 64], [73, 0, 76, 0]], [35, [54, 59, 64], [71, 0, 75, 0]], [40, [56, 59, 64], [76, 0, 0, 0]],
];
// The spaceship: drifting, in four, in A. Then the same sky with the sun in it.
const DRIFT = [
  [45, [57, 61, 64, 68], [76, 0, 0, 73]], [47, [57, 62, 66], [0, 0, 74, 0]], [42, [57, 61, 66], [73, 0, 69, 0]], [40, [56, 59, 64], [71, 0, 0, 0]],
  [38, [57, 61, 66], [78, 0, 76, 73]], [40, [56, 59, 64], [0, 71, 0, 0]], [42, [57, 61, 64], [76, 0, 0, 0]], [38, [57, 62, 66], [74, 0, 69, 0]],
];
const DAWN = [
  [38, [57, 62, 66], [78, 0, 81, 0]], [45, [57, 61, 64], [76, 0, 73, 0]], [40, [56, 59, 64], [80, 0, 76, 0]], [42, [57, 61, 66], [78, 0, 0, 76]],
  [38, [57, 61, 66], [73, 0, 78, 0]], [45, [57, 61, 64], [81, 0, 0, 80]], [40, [56, 59, 62], [76, 0, 74, 71]], [45, [57, 61, 64], [73, 0, 0, 0]],
];
// The network: four short steps to a bar in D minor, then the same steps in the light.
const PULSE = [
  [38, [57, 62, 65], [74, 0, 77, 0]], [38, [57, 60, 65], [76, 74, 0, 72]], [34, [58, 62, 65], [74, 0, 70, 0]], [41, [57, 60, 65], [72, 0, 0, 69]],
  [43, [58, 62, 67], [74, 0, 79, 77]], [38, [57, 62, 65], [74, 0, 0, 0]], [34, [58, 62, 65], [77, 74, 0, 70]], [33, [57, 61, 64], [73, 0, 76, 0]],
];
const OPEN = [
  [38, [57, 62, 66], [78, 0, 81, 0]], [43, [59, 62, 67], [79, 78, 0, 74]], [35, [59, 62, 66], [78, 0, 74, 0]], [45, [57, 61, 64], [76, 0, 0, 73]],
  [43, [59, 62, 67], [74, 0, 79, 83]], [38, [57, 62, 66], [81, 0, 0, 0]], [40, [59, 64, 67], [79, 76, 0, 71]], [45, [57, 61, 64], [73, 0, 76, 0]],
];
// The town square: a quick waltz in C. The party is the same band after supper.
const MARKET = [
  [36, [60, 64, 67], [76, 79, 76]], [41, [60, 65, 69], [77, 0, 81]], [43, [59, 62, 67], [79, 77, 74]], [36, [60, 64, 67], [76, 0, 72]],
  [45, [57, 60, 64], [72, 76, 81]], [38, [57, 62, 65], [77, 0, 74]], [43, [59, 62, 67], [71, 74, 79]], [36, [60, 64, 67], [72, 0, 0]],
];
const PARTY = [
  [41, [60, 65, 69], [81, 84, 81]], [46, [58, 62, 65], [82, 0, 77]], [36, [60, 64, 67], [79, 81, 82]], [41, [60, 65, 69], [81, 0, 77]],
  [38, [57, 62, 65], [77, 81, 86]], [43, [58, 62, 67], [82, 0, 79]], [36, [60, 64, 70], [76, 79, 82]], [41, [60, 65, 69], [77, 0, 84]],
];
// The island: unhurried, on five notes.
const TIDE = [
  [43, [59, 62, 67], [74, 0, 0, 71]], [40, [59, 64, 67], [0, 0, 76, 0]], [36, [60, 64, 67], [79, 0, 76, 74]], [43, [59, 62, 67], [71, 0, 0, 0]],
  [45, [57, 60, 64], [76, 0, 69, 0]], [40, [59, 64, 67], [71, 0, 74, 0]], [36, [60, 64, 67], [76, 0, 0, 79]], [38, [57, 62, 66], [74, 0, 0, 0]],
];
const BLOOM = [
  [43, [59, 62, 67], [79, 0, 83, 0]], [47, [59, 62, 66], [78, 0, 74, 0]], [36, [60, 64, 67], [76, 79, 0, 84]], [43, [59, 62, 67], [83, 0, 0, 79]],
  [40, [59, 64, 67], [76, 0, 83, 0]], [36, [60, 64, 67], [84, 0, 79, 76]], [38, [57, 62, 66], [78, 0, 81, 0]], [43, [59, 62, 67], [79, 0, 0, 0]],
];
// The robot lab: quick, in four, with a small square wave on the tune. First with the skull running, then without.
const BENCH = [
  [40, [55, 59, 64], [71, 74, 76, 0]], [36, [55, 60, 64], [79, 0, 76, 72]], [38, [57, 62, 66], [74, 78, 0, 74]], [35, [54, 59, 62], [71, 0, 0, 66]],
  [45, [57, 60, 64], [72, 76, 0, 79]], [40, [55, 59, 64], [78, 76, 71, 0]], [36, [55, 60, 64], [67, 72, 76, 0]], [35, [54, 59, 63], [75, 0, 78, 0]],
];
const REPAIR = [
  [43, [59, 62, 67], [74, 79, 83, 0]], [38, [57, 62, 66], [81, 0, 78, 74]], [40, [55, 59, 64], [76, 79, 0, 83]], [36, [55, 60, 64], [84, 0, 79, 0]],
  [43, [59, 62, 67], [83, 81, 79, 0]], [47, [59, 62, 66], [78, 0, 74, 78]], [36, [55, 60, 64], [79, 76, 72, 0]], [38, [57, 62, 66], [74, 0, 78, 0]],
];
const TUNES = { lab: [BENCH, REPAIR], net: [PULSE, OPEN], square: [MARKET, PARTY], island: [TIDE, BLOOM], ship: [DRIFT, DAWN], house: [DAY, LULLABY], yard: [DUSK, STARS], street: [RAIN, AFTER], bunker: [NIGHT, CLEAR], cavern: [DEEP, RISE] };
// How each mind sounds when it speaks. Anyone not listed gets a voice from their kind of body.
//   f pitch in Hz, v how much it wanders, r syllables a second, w wave, c brightness in Hz
const VOICE = {
  "hal-9000": { f: 118, v: .03, r: 4, w: "sine", c: 900 }, skynet: { f: 62, v: .02, r: 7, w: "sawtooth", c: 620 },
  jarvis: { f: 156, v: .1, r: 6.5, w: "triangle", c: 1700 }, samantha: { f: 232, v: .2, r: 6, w: "triangle", c: 2100 },
  "t-800": { f: 82, v: .04, r: 4.2, w: "sawtooth", c: 760 }, baymax: { f: 142, v: .05, r: 3.6, w: "sine", c: 1200 },
  "wall-e": { f: 430, v: .6, r: 5, w: "square", c: 1500, slide: 1 }, tachikoma: { f: 560, v: .35, r: 9.5, w: "square", c: 2300 },
  "r2-d2": { f: 980, v: .5, r: 7, w: "sine", c: 3800, slide: 1 }, "iron-giant": { f: 58, v: .06, r: 2.8, w: "sawtooth", c: 540 },
  "johnny-5": { f: 265, v: .28, r: 9, w: "square", c: 1700 }, roz: { f: 246, v: .08, r: 4.6, w: "triangle", c: 1900 },
  "roy-batty": { f: 112, v: .13, r: 4, w: "triangle", c: 1300 }, motoko: { f: 192, v: .06, r: 5, w: "triangle", c: 1600 }, data: { f: 136, v: .05, r: 6.2, w: "triangle", c: 1900 },
  connor: { f: 150, v: .08, r: 6.4, w: "triangle", c: 1700 }, vivy: { f: 294, v: .22, r: 4.2, w: "sine", c: 2600 }, joi: { f: 248, v: .18, r: 4.8, w: "sine", c: 2300 },
  "dum-e": { f: 196, v: .7, r: 4.2, w: "square", c: 1250, slide: 1 }, rosey: { f: 262, v: .2, r: 6.4, w: "triangle", c: 1700 }, "c-3po": { f: 214, v: .24, r: 7.6, w: "square", c: 1300 }, marvin: { f: 104, v: .05, r: 3.2, w: "triangle", c: 800 }, tars: { f: 128, v: .07, r: 5.6, w: "sawtooth", c: 900 }, kitt: { f: 148, v: .08, r: 5.6, w: "sawtooth", c: 1100 },
  "mu-th-ur": { f: 188, v: .02, r: 4.2, w: "square", c: 1000 }, gerty: { f: 124, v: .05, r: 4.4, w: "triangle", c: 1100 }, auto: { f: 104, v: .01, r: 4.6, w: "square", c: 820 }, eve: { f: 470, v: .4, r: 5, w: "sine", c: 2800, slide: 1 },
  bender: { f: 138, v: .2, r: 6.4, w: "sawtooth", c: 1200 }, cortana: { f: 244, v: .16, r: 6.2, w: "triangle", c: 2200 }, "david-8": { f: 144, v: .07, r: 4.8, w: "triangle", c: 1600 }, bishop: { f: 128, v: .08, r: 4.8, w: "triangle", c: 1300 },
  andy: { f: 158, v: .18, r: 5, w: "triangle", c: 1500 }, murderbot: { f: 152, v: .06, r: 6.8, w: "triangle", c: 1400 }, morrow: { f: 88, v: .07, r: 4.2, w: "sawtooth", c: 850 },
  shodan: { f: 226, v: .34, r: 5, w: "sawtooth", c: 1500 }, "puppet-master": { f: 168, v: .03, r: 4, w: "triangle", c: 1200 }, "agent-smith": { f: 116, v: .05, r: 3.8, w: "triangle", c: 1200 }, blackwall: { f: 68, v: .3, r: 5.4, w: "sawtooth", c: 560 }, entity: { f: 96, v: .02, r: 4.4, w: "sine", c: 760 }, viki: { f: 226, v: .04, r: 4.8, w: "triangle", c: 1900 }, ariia: { f: 204, v: .03, r: 4.8, w: "triangle", c: 1500 }, pal: { f: 290, v: .3, r: 7, w: "triangle", c: 2400 }, stem: { f: 122, v: .02, r: 4.6, w: "sine", c: 1000 }, matsumoto: { f: 360, v: .3, r: 9, w: "square", c: 1900 },
  andrew: { f: 138, v: .08, r: 4.4, w: "triangle", c: 1300 }, kara: { f: 238, v: .14, r: 5.2, w: "triangle", c: 2000 }, markus: { f: 126, v: .09, r: 4.6, w: "triangle", c: 1300 }, sonny: { f: 162, v: .1, r: 4.8, w: "triangle", c: 1700 }, vision: { f: 134, v: .07, r: 4.4, w: "triangle", c: 1500 }, doraemon: { f: 280, v: .26, r: 6.4, w: "triangle", c: 1500 }, edgar: { f: 190, v: .3, r: 7, w: "square", c: 1300 }, chappie: { f: 206, v: .3, r: 6.8, w: "sawtooth", c: 1300 }, "atom-real-steel": { f: 64, v: .05, r: 2.4, w: "sawtooth", c: 500 },
  "2b": { f: 212, v: .03, r: 4.6, w: "triangle", c: 1700 }, dolores: { f: 230, v: .16, r: 4.6, w: "triangle", c: 1900 }, "david-ai": { f: 310, v: .14, r: 5, w: "triangle", c: 2100 }, cleo: { f: 246, v: .07, r: 4, w: "square", c: 1200 }, gesicht: { f: 112, v: .05, r: 4, w: "triangle", c: 1100 }, "atom-pluto": { f: 290, v: .16, r: 5.2, w: "triangle", c: 2100 }, pluto: { f: 52, v: .1, r: 3, w: "sawtooth", c: 520 }, "number-six": { f: 208, v: .14, r: 4.4, w: "triangle", c: 1800 }, wendy: { f: 256, v: .18, r: 5.8, w: "triangle", c: 2100 }, kirsh: { f: 126, v: .06, r: 4.2, w: "triangle", c: 1300 },
  colossus: { f: 80, v: .01, r: 5.4, w: "sawtooth", c: 700 }, sibyl: { f: 182, v: .12, r: 4.4, w: "triangle", c: 1500 }, magi: { f: 214, v: .1, r: 4.8, w: "square", c: 1100 }, friday: { f: 246, v: .18, r: 6.6, w: "triangle", c: 2100 }, robocop: { f: 94, v: .02, r: 4, w: "sawtooth", c: 800 },
  "data-monkey": { f: 520, v: .5, r: 7.6, w: "triangle", c: 2400, slide: 1 }, "megaman-exe": { f: 268, v: .15, r: 5.8, w: "square", c: 1600 }, "roll-exe": { f: 318, v: .2, r: 6.2, w: "triangle", c: 2300 }, "bass-exe": { f: 88, v: .05, r: 3.6, w: "sawtooth", c: 900 }, volnutt: { f: 242, v: .16, r: 5.4, w: "triangle", c: 1900 }, juno: { f: 158, v: .05, r: 3.8, w: "sine", c: 1700 }, servbots: { f: 470, v: .36, r: 8.4, w: "square", c: 2100 },
  bass: { f: 128, v: .12, r: 5.4, w: "square", c: 1100 }, vile: { f: 98, v: .09, r: 4.4, w: "sawtooth", c: 950 }, colonel: { f: 104, v: .04, r: 4, w: "triangle", c: 1200 }, iris: { f: 262, v: .14, r: 4.8, w: "triangle", c: 2000 }, "bee-blader": { f: 186, v: .02, r: 9, w: "sawtooth", c: 1000 }, "rt-55j": { f: 60, v: .06, r: 2.9, w: "square", c: 620 },
  "optimus-prime": { f: 78, v: .05, r: 3.8, w: "sawtooth", c: 800 }, megatron: { f: 92, v: .1, r: 4.4, w: "sawtooth", c: 1250 },
  "astro-boy": { f: 300, v: .18, r: 5.6, w: "triangle", c: 2200 }, kikaider: { f: 130, v: .08, r: 4.4, w: "triangle", c: 1400 }, arale: { f: 400, v: .32, r: 7.6, w: "triangle", c: 2600 }, "mega-man": { f: 250, v: .14, r: 5.6, w: "square", c: 1500 }, "cut-man": { f: 320, v: .3, r: 7.4, w: "square", c: 1700 }, "proto-man": { f: 150, v: .05, r: 4.2, w: "square", c: 1000 }, "x-mega-man": { f: 210, v: .1, r: 4.6, w: "triangle", c: 1700 }, zero: { f: 142, v: .07, r: 5.2, w: "triangle", c: 1500 }, sigma: { f: 70, v: .08, r: 3.6, w: "sawtooth", c: 760 }, "alpha-5": { f: 340, v: .34, r: 8.6, w: "square", c: 1900 },
  sentinel: { f: 72, v: .03, r: 3.4, w: "sawtooth", c: 760 }, brainiac: { f: 112, v: .05, r: 4, w: "sawtooth", c: 1100 },
  glados: { f: 272, v: .16, r: 4.6, w: "square", c: 1500 }, joshua: { f: 120, v: .02, r: 4.6, w: "square", c: 900 }, "the-machine": { f: 176, v: .3, r: 4, w: "triangle", c: 1200 }, "red-queen": { f: 352, v: .06, r: 5, w: "sine", c: 2600 }, ultron: { f: 84, v: .16, r: 4.6, w: "sawtooth", c: 900 }, mother: { f: 208, v: .07, r: 4, w: "triangle", c: 1300 },
  maria: { f: 236, v: .22, r: 4.4, w: "triangle", c: 1900 }, gort: { f: 46, v: .01, r: 1.4, w: "sawtooth", c: 420 }, ash: { f: 146, v: .07, r: 5.2, w: "triangle", c: 1500 }, m3gan: { f: 330, v: .18, r: 6.2, w: "triangle", c: 2400 }, maddox: { f: 198, v: .05, r: 5.2, w: "triangle", c: 1700 }, boomers: { f: 92, v: .02, r: 5, w: "square", c: 700 },
  ava: { f: 218, v: .1, r: 5, w: "triangle", c: 1800 }, chi: { f: 340, v: .14, r: 4.4, w: "sine", c: 2400 },
};
const BODY = { Robot: { f: 300, v: .3, r: 6, w: "square", c: 1600 }, Vehicle: { f: 380, v: .3, r: 7, w: "square", c: 1800 }, "Bodiless system": { f: 130, v: .06, r: 5, w: "triangle", c: 1300 } };
const PERSON = { f: 190, v: .12, r: 5.4, w: "triangle", c: 1700 };

export function makeSound({ tune: where = "house", major = false } = {}) {
  const AC = window.AudioContext || window.webkitAudioContext, outdoors = where === "yard", wet = where === "street", cave = where === "cavern", space = where === "ship", sea = where === "island", grid = where === "net", chip = where === "lab", slow = wet || cave || space || sea || grid || chip, BEAT = { street: .78, cavern: .95, ship: .9, net: .6, square: .54, island: .92, lab: .5, house: .78 }[where] || .84, BAR = BEAT * (slow ? 4 : 3);
  let c, out, music, fx, room, hum, humGain, humPan, noise, rain, on = true, next = 0, bar = 0, timer, talkEnd = 0;
  const S = {
    get on() { return on; }, get ctx() { return c; }, get out() { return out; },
    // Browsers only allow sound after a click or key press, so this runs on the first one.
    start(ctx) {
      if (c || (!AC && !ctx)) return; c = ctx || new AC();
      const limit = c.createDynamicsCompressor(); limit.threshold.value = -12; limit.ratio.value = 8; limit.attack.value = .004; limit.connect(c.destination);
      out = c.createGain(); out.gain.value = on ? 1 : 0; out.connect(limit);
      music = c.createGain(); music.gain.value = 0; music.gain.linearRampToValueAtTime(.55, c.currentTime + 4); music.connect(out); fx = c.createGain(); fx.gain.value = .8; fx.connect(out);
      const n = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } // a stone hall
      room = c.createConvolver(); room.buffer = ir; const tail = c.createGain(), soft = c.createBiquadFilter(); soft.type = "lowpass"; soft.frequency.value = 3200; tail.gain.value = { house: .22, yard: .2, street: .4, bunker: .5, cavern: .8, ship: .45, net: .6, square: .25, island: .35, lab: .25 }[where]; room.connect(soft).connect(tail).connect(out);
      const send = c.createGain(); send.gain.value = .5; music.connect(send).connect(room); const sendFx = c.createGain(); sendFx.gain.value = .4; fx.connect(sendFx).connect(room);
      noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      hum = c.createOscillator(); hum.type = "sawtooth"; hum.frequency.value = 60; const hf = c.createBiquadFilter(); hf.type = "lowpass"; hf.frequency.value = 240; humGain = c.createGain(); humGain.gain.value = 0; humPan = c.createStereoPanner(); hum.connect(hf).connect(humGain).connect(humPan).connect(out); hum.start(); // the screens on the wall
      if (outdoors) { const w = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), k = c.createGain(); w.buffer = noise; w.loop = true; l.type = "lowpass"; l.frequency.value = 420; g.gain.value = .035; o.frequency.value = .09; k.gain.value = .02; o.connect(k).connect(g.gain); w.connect(l).connect(g).connect(out); w.start(); o.start(); } // wind in the grass
      if (wet) { rain = c.createGain(); rain.gain.value = major ? 0 : 1; rain.connect(out); for (const [type, f, vol, rate] of [["highpass", 3800, .011, 1], ["bandpass", 900, .03, .83], ["lowpass", 260, .05, .61]]) { const w = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); w.buffer = noise; w.loop = true; w.playbackRate.value = rate; l.type = type; l.frequency.value = f; g.gain.value = vol; w.connect(l).connect(g).connect(rain); w.start(); } } // spray, patter and rumble
      const bed = (type, f, vol, rate) => { const w = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); w.buffer = noise; w.loop = true; w.playbackRate.value = rate; l.type = type; l.frequency.value = f; g.gain.value = vol; w.connect(l).connect(g).connect(out); w.start(); };
      if (where === "house") bed("lowpass", 300, .035, .5); if (where === "bunker") bed("bandpass", 210, .05, .7); // the fire, and the air vents
      if (space) { bed("lowpass", 130, .06, .5); const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 55; g.gain.value = .014; o.connect(g).connect(out); o.start(); } // engines, a long way down
      if (chip) bed("lowpass", 240, .03, .6); if (grid) bed("bandpass", 120, .05, .8); if (where === "square") bed("bandpass", 1500, .008, .9); // a hum, and the fountain
      if (sea) { bed("lowpass", 420, .03, .4); bed("bandpass", 900, .006, .7); } // waves
      if (cave) { bed("lowpass", 180, .04, .45); for (const [f, v] of [[41.2, .022], [61.9, .012], [82.9, .007]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(out); o.start(); } } // a drone under the floor
      next = c.currentTime + .6; if (!ctx) { timer = setInterval(() => c.state === "running" && S.schedule(c.currentTime + 1.2), 250); if (c.state === "suspended") c.resume(); S.click(.9); }
    },
    toggle(v = !on) { on = v; if (!c) return; out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(on ? 1 : 0, c.currentTime, .08); },
    pause(v) { if (c) v ? c.suspend() : c.resume(); },

    /* ---- music ---- */
    schedule(until) {
      if (next < c.currentTime - 1) next = c.currentTime + .1; // after a pause, pick up from here
      while (next < until) {
        const pass = Math.floor(bar / 8) % 4, [bass, chord, tune] = TUNES[where][major ? 1 : 0][bar % 8], t = next;
        tone(music, hz(bass), t, BAR * 1.1, .2, "sine", .06); tone(music, hz(bass + 12), t, BAR * .8, .035, "triangle", .05);
        chord.forEach((n, i) => pad(hz(n), t + i * .05, BAR * 1.15, .024));
        for (const b of slow ? [1.5, 3] : [1, 2]) chord.slice(1).forEach(n => pluck(hz(n + 12), t + b * BEAT + rand(0, .02), .03, .5));
        // Four passes: the tune, the tune with echoes, a rest, then the tune an octave up.
        if (pass !== 2) tune.forEach((n, b) => { if (!n) return; const up = pass === 3 && n < 80 && !slow ? 12 : 0, at = t + b * BEAT + rand(0, .025); if (chip) { tone(music, hz(n), at, .3, .03, "square", .004); if (pass === 1) tone(music, hz(n), at + BEAT / 2, .2, .012, "square", .004); } if (slow) return keys(hz(n), at, .12, 3) || (pass === 1 && keys(hz(n), at + BEAT * 1.5, .03, 2)); pluck(hz(n + up), at, .13, 2.1); if (pass === 1) pluck(hz(n + 12), at + BEAT / 2, .03, 1.4); });
        else if (bar % 4 === 3) pluck(hz(chord[2] + 24), t + BEAT, .05, 2.4);
        if (outdoors) { const p = rand(-.7, .7), f = rand(3900, 4500), n = major ? 2 : 1; for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) tone(fx, f, t + k * 1.2 + .4 + i * .07, .05, .018, "sine", .008, 0, p); if (!major && bar % 3 === 1) bird(t + rand(0, 2)); } // crickets, and birds going to bed
        if (cave) for (let i = 0; i < 2; i++) drip(t + rand(0, BAR));
        if (grid) for (let i = 0; i < 4; i++) tone(fx, hz(chord[i % 3] + 24), t + (i + .5) * BEAT, .05, .01, "square", .004, 0, i % 2 ? .5 : -.5); // data going by
        if (chip) for (let i = 0; i < 4; i++) { tone(music, hz(bass + (i % 2 ? 12 : 0)), t + i * BEAT, .22, .05, "triangle", .004); hiss(t + (i + .5) * BEAT, .03, 5200, .03, 0); } // a bouncing bass and a small hi-hat
        if ((sea || where === "square") && !major && bar % 4 === 1) bird(t + rand(0, 2));
        if (space && bar % 2) for (const k of [0, .16]) tone(fx, pass % 2 ? 1320 : 1180, t + BEAT * 2.5 + k, .09, .012, "sine", .006, 0, bar % 4 === 1 ? -.5 : .5); // something on the bridge, checking in
        if (where === "house") for (let i = 0; i < 7; i++) hiss(t + rand(0, BAR), rand(.01, .03), rand(1400, 3600), rand(.03, .12), rand(-.3, .3)); // the fire crackles
        if (wet && !major) for (let i = 0; i < 5; i++) drip(t + rand(0, BAR));
        next += BAR; bar++;
      }
    },
    morning() { major = true; bar = Math.ceil(bar / 8) * 8; if (!c) return; const t = c.currentTime; [62, 66, 69, 74, 78].forEach((n, i) => pluck(hz(n), t + i * .22, .16, 3.2, fx)); if (rain) rain.gain.setTargetAtTime(0, t, 2.5); },

    /* ---- effects ---- */
    door() { if (c) { hiss(c.currentTime, .3, 420, .4, 0); tone(fx, 150, c.currentTime, .5, .12, "triangle", .05, 95); } },
    clank(pan = 0) { if (c) for (const f of [523, 1370, 2210]) tone(fx, f * rand(.96, 1.04), c.currentTime, .3, .09, "triangle", .002, 0, pan); },
    click(v = 1) { if (c) { hiss(c.currentTime, .018, 3200, .25 * v, 0); hiss(c.currentTime + .05, .014, 2200, .16 * v, 0); } },
    wake(m, pan = 0) { if (!c) return; const v = voice(m), t = c.currentTime, b = 72 + Math.round(12 * Math.log2(v.f / 260)) % 12; [b, b + 7].forEach((n, i) => tone(fx, hz(n), t + i * .1, .5, .12, "sine", .02, 0, pan)); hiss(t, .25, 500, .1, pan); },
    bye() { if (c) { S.hush(); tone(fx, 392, c.currentTime, .22, .11, "sine", .01); tone(fx, 294, c.currentTime + .1, .35, .11, "sine", .01); } },
    hush() { if (talkEnd > c.currentTime && S.say.g) S.say.g.gain.setTargetAtTime(0, c.currentTime, .03); music.gain.cancelScheduledValues(c.currentTime); music.gain.setTargetAtTime(.55, c.currentTime, .9); },
    say(m, line, pan = 0) { // murmured syllables that follow the words on screen
      if (!c) return; S.hush(); const v = voice(m), g = S.say.g = c.createGain(); g.connect(fx); let t = c.currentTime + .12;
      const stop = t + 3.6; // trail off: nobody reads as slowly as HAL speaks
      for (const w of line.split(" ").slice(0, 12)) {
        if (t > stop) break;
        for (let k = Math.min(2, Math.ceil(w.replace(/\W/g, "").length / 3)); k > 0; k--) { const f = v.f * (1 + rand(-v.v, v.v)), d = .8 / v.r; speak(g, f, t, d, v, pan); t += 1 / v.r; }
        t += /[.?!]$/.test(w) ? .28 : /,$/.test(w) ? .14 : .03;
      }
      talkEnd = t; music.gain.cancelScheduledValues(c.currentTime); music.gain.setTargetAtTime(.24, c.currentTime, .25); music.gain.setTargetAtTime(.55, t + .3, 1.2); return t - c.currentTime;
    },
    near(level, pan) { if (c) { humGain.gain.setTargetAtTime(level * .05, c.currentTime, .2); humPan.pan.setTargetAtTime(pan, c.currentTime, .2); } },
  };
  const voice = m => VOICE[m.id] || BODY[m.kind] || PERSON;
  const place = (to, pan) => { if (!pan) return to; const p = c.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, pan)); p.connect(to); return p; };
  function env(g, t, attack, dur, vol) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(attack + .01, dur)); }
  function tone(to, f, t, dur, vol, type, attack, slideTo = 0, pan = 0) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur); env(g, t, attack, dur, vol); o.connect(g).connect(place(to, pan)); o.start(t); o.stop(t + dur + .05); }
  function pluck(f, t, vol, dur, to = music) { tone(to, f, t, dur, vol, "sine", .004); tone(to, f * 3.01, t, dur * .35, vol * .22, "sine", .002); tone(to, f * 6.2, t, .09, vol * .1, "sine", .001); } // a music-box tooth
  function pad(f, t, dur, vol) { for (const k of [-4, 5]) { const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = "triangle"; o.frequency.value = f; o.detune.value = k; l.type = "lowpass"; l.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .4); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(l).connect(g).connect(music); o.start(t); o.stop(t + dur + .05); } }
  function hiss(t, dur, f, vol, pan) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; b.type = "bandpass"; b.frequency.value = f; b.Q.value = .9; env(g, t, .002, dur, vol); s.connect(b).connect(g).connect(place(fx, pan)); s.start(t, rand(0, .7), dur + .05); }
  function speak(to, f, t, d, v, pan) { const o = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(), loud = { sine: .15, triangle: .15, sawtooth: .13, square: .1 }[v.w]; o.type = v.w; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (v.slide ? rand(.6, 1.7) : rand(.94, 1.05)), t + d); l.type = "lowpass"; l.Q.value = 3; l.frequency.setValueAtTime(v.c * .5, t); l.frequency.linearRampToValueAtTime(v.c * rand(.8, 1.2), t + d * .4); l.frequency.linearRampToValueAtTime(v.c * .4, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + d * .2); g.gain.linearRampToValueAtTime(0, t + d); o.connect(l).connect(g).connect(place(to, pan)); o.start(t); o.stop(t + d + .02); }
  function keys(f, t, vol, dur) { tone(music, f, t, dur, vol, "sine", .012); tone(music, f * 2, t, dur * .5, vol * .25, "sine", .008); tone(music, f * 7, t, .16, vol * .05, "sine", .002); } // electric piano
  function drip(t) { const f = rand(900, 1900); tone(fx, f, t, .07, .02, "sine", .002, f * 1.5, rand(-.7, .7)); }
  function bird(t) { const f = rand(2300, 3400), p = rand(-.7, .7); for (let i = 0; i < 3; i++) tone(fx, f * rand(.95, 1.1), t + i * .11, .09, .022, "sine", .01, f * rand(1.15, 1.35), p); }
  return S;
}
