// The furnished loft offered on first visit. Items: [type, room, x, z, quarter turns, options]
const STARTER = {
  rooms: {
    r1: { n: 'Living room', x: 0, z: 0, w: 9, d: 7, f: 'herring', p: 'brick', pc: '#d9917a', win: 2 },
    r2: { n: 'Kitchen', x: 9, z: 0, w: 5, d: 4, f: 'checker', p: 'plain', pc: '#f3dcc0', win: 1, open: 1 },
    r3: { n: 'Bathroom', x: 9, z: 4, w: 4, d: 3, f: 'hex', p: 'tile', pc: '#b9d6d0', win: 0 },
    r4: { n: 'Bedroom', x: -5, z: 0, w: 5, d: 5, f: 'walnut', p: 'damask', pc: '#a88bb0', win: 1 },
    r5: { n: 'Terrace', x: 2, z: 7, w: 5, d: 2, f: 'deck', p: 'plain', pc: '#ffffff', win: 0, out: 1 }
  },
  items: [
    ['persian', 'r1', 4.5, 3.1, 0], ['settee', 'r1', 4.5, 4.35, 2], ['wingback', 'r1', 2.65, 2.9, 1, { a: .15 }], ['armchair', 'r1', 6.4, 2.9, 3, { c: '#2f6a52' }], ['coffee', 'r1', 4.5, 2.95, 0], ['teaset', 'r1', 4.72, 2.95, 0],
    ['fireplace', 'r1', 4.5, .3, 0], ['gilt', 'r1', 4.5, 0, 0, { y: 1.42 }], ['mantelclock', 'r1', 4, .32, 0], ['candelabra', 'r1', 5.05, .32, 0], ['bookcase', 'r1', 8.4, .24, 0], ['grandfather', 'r1', .3, .55, 1],
    ['sideboard', 'r1', .34, 4.15, 1], ['gramophone', 'r1', .4, 4.3, 1], ['tiffany', 'r1', .4, 3.6, 1], ['oilland', 'r1', 0, 4.15, 1, { y: 1.55 }], ['piano', 'r1', .42, 5.95, 1], ['pianobench', 'r1', 1.1, 5.95, 1], ['chandelier', 'r1', 4.5, 3, 0],
    ['monstera', 'r1', 6.6, .6, 0], ['fiddle', 'r1', 2.4, .55, 0], ['globe', 'r1', 8.45, 4.4, 0], ['trunk', 'r1', 7.9, 6.6, 2], ['cat', 'r1', 5.75, 1.45, 0], ['floorlamp', 'r1', 7.35, .45, 0], ['basket', 'r1', 5.65, .4, 0], ['hoop', 'r1', 6.3, 0, 0], ['basketball', 'r1', 6.6, 4.9, 0], ['beachball', 'r5', 2.6, 1.6, 0], ['duck', 'r3', 1.9, 1.7, 0],
    ['kcab', 'r2', .5, .4, 0], ['ksink', 'r2', 1.35, .4, 0], ['kdraw', 'r2', 2.1, .4, 0], ['stove', 'r2', 2.8, .4, 0], ['kcab', 'r2', 3.6, .4, 0], ['retrofridge', 'r2', 4.5, .45, 0], ['kwall', 'r2', 3.65, 0, 0, { y: 1.55 }], ['hood', 'r2', 2.8, 0, 0],
    ['kettle', 'r2', 2.6, .28, 0], ['mixer', 'r2', .4, .38, 0], ['fruit', 'r2', 2.35, 2.35, 0], ['coffeemk', 'r2', 3.6, .36, 0], ['round', 'r2', 2.4, 2.3, 0], ['chair', 'r2', 1.75, 2.3, 1, { c: '#c4586b' }], ['chair', 'r2', 3.05, 2.3, 3, { c: '#c4586b' }], ['pendant', 'r2', 2.4, 2.3, 0], ['china', 'r2', 4.68, 2.5, 3],
    ['clawfoot', 'r3', 1.25, 2.45, 0], ['bathsink', 'r3', 3.67, 1.1, 3], ['toilet', 'r3', 3.58, 2.3, 3], ['towels', 'r3', 3.1, .24, 0], ['bathmat', 'r3', 1.25, 1.75, 0], ['snake', 'r3', .4, .4, 0], ['candles', 'r3', 3.7, .8, 3],
    ['fourposter', 'r4', 2.5, 1.25, 0], ['nightstand', 'r4', 1.2, .32, 0, { c: '#5a2a1f' }], ['nightstand', 'r4', 3.8, .32, 0, { c: '#5a2a1f' }], ['banker', 'r4', 1.2, .3, 0], ['tiffany', 'r4', 3.8, .3, 0], ['roundrug', 'r4', 2.5, 3.2, 0], ['armoire', 'r4', .4, 3.9, 1], ['vanity', 'r4', 4, 4.68, 2], ['pouf', 'r4', 4, 4.05, 0], ['oilportrait', 'r4', 0, 2.4, 1], ['chaise', 'r4', 1.95, 4.55, 2],
    ['egg', 'r5', .7, .9, 1], ['round', 'r5', 1.6, 1.4, 0, { c: '#d98a6a' }], ['lantern', 'r5', 1.6, 1.4, 0], ['olive', 'r5', 4.5, 1.5, 0], ['daybed', 'r5', 3.4, 1.4, 2]
  ]
};
