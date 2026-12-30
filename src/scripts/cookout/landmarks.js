// Where each world recipe is cooked: a beach in its country with a famous sight
// behind it. Every drawing stands on 0,0, about 340 wide and 230 tall.
// Add a country here and any recipe from it goes there.
import { TAU, at, box, line, oval, shape } from './draw.js';

const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** An onion dome, w wide, sitting on x,y. */
const dome = (c, x, y, w, h, fill, tip = '#E9B93C') => at(c, x, y, () => {
  shape(c, 'M-40 0C-62-34-46-66 0-100C46-66 62-34 40 0Z', fill);
  line(c, [[0, -98], [0, -122]], 4, tip);
}, { sx: w / 100, sy: h / 100 });
const halfDome = (c, x, y, r, h, fill) => at(c, x, y, () => shape(c, 'M-50 0C-50-66 50-66 50 0Z', fill), { sx: r / 50, sy: h / 50 });
const arch = (c, x, y, w, h, fill) => at(c, x, y, () => shape(c, 'M-10 0V-14C-10-22-4-26 0-30C4-26 10-22 10-14V0Z', fill), { sx: w / 20, sy: h / 30 });
const round = (c, x, y, w, h, fill) => at(c, x, y, () => shape(c, 'M-10 0V-20C-10-33 10-33 10-20V0Z', fill), { sx: w / 20, sy: h / 30 });
const tree = (c, x, y, s, f = '#4E9A5B') => { line(c, [[x, y], [x, y - 14 * s]], 4 * s, '#7A5230'); oval(c, x, y - 24 * s, 13 * s, 15 * s, f); };
const hill = (c, w, h, f, x = 0) => at(c, x, 0, () => shape(c, 'M-100 0C-60-70-30-100 0-100C30-100 60-70 100 0Z', f), { sx: w / 200, sy: h / 100 });
/** A tiled roof with upturned corners, its eaves on y. */
const eaves = (c, x, y, w, h, fill, edge) => at(c, x, y, () => {
  shape(c, 'M-60-6C-44-4-36-14-30-40H30C36-14 44-4 60-6L52 4H-52Z', fill);
  if (edge) line(c, [[-52, 4], [52, 4]], 4, edge);
}, { sx: w / 120, sy: h / 40 });

const draws = {
  japan(c) {
    shape(c, 'M-190 0C-110-40-60-130-34-196C-14-206 14-206 34-196C60-130 110-40 190 0Z', '#6C8FB8');
    shape(c, 'M-62-138C-50-160-42-178-34-196C-14-206 14-206 34-196C42-178 50-160 62-138L44-150L30-128L14-150L0-124L-16-150L-30-130L-44-150Z', '#ffffff');
    at(c, 104, 0, () => { box(c, -36, -92, 10, 92, 2, '#E4453A'); box(c, 26, -92, 10, 92, 2, '#E4453A'); box(c, -44, -74, 88, 9, 2, '#E4453A'); shape(c, 'M-60-108C-30-98 30-98 60-108L56-92C30-86-30-86-56-92Z', '#C5332A'); box(c, -5, -90, 10, 18, 1, '#C5332A'); });
    [[-140, 1.2], [-112, 1.5], [-84, 1.1]].forEach(([x, s]) => tree(c, x, 0, s, '#F4A6BE'));
  },
  india(c) {
    box(c, -150, -22, 300, 22, 2, '#E4DDD0');
    [-138, 138].forEach(x => { box(c, x - 7, -170, 14, 150, 3, '#F6F1E6'); [-60, -110, -160].forEach(y => box(c, x - 11, y, 22, 5, 2, '#DDD3BF')); dome(c, x, -168, 18, 18, '#ffffff'); });
    box(c, -88, -104, 176, 84, 3, '#FBF8F0');
    dome(c, 0, -108, 92, 86, '#ffffff'); box(c, -36, -114, 72, 12, 2, '#EDE5D5');
    [-60, 60].forEach(x => { box(c, x - 14, -112, 28, 9, 2, '#EDE5D5'); dome(c, x, -112, 30, 30, '#ffffff'); });
    box(c, -28, -112, 56, 92, 2, '#F1EADB'); arch(c, 0, -20, 40, 80, '#C9BBA2');
    [-68, -46, 46, 68].forEach(x => { arch(c, x, -20, 15, 32, '#D5C9B3'); arch(c, x, -62, 15, 32, '#D5C9B3'); });
  },
  mexico(c) {
    times(8, i => box(c, -150 + i * 15, -22 - i * 20, 300 - i * 30, 22, 1, i % 2 ? '#D9BD86' : '#E6CD9A'));
    box(c, -32, -196, 64, 36, 1, '#E6CD9A'); box(c, -38, -204, 76, 10, 1, '#C9AA70'); [-18, 0, 18].forEach(x => box(c, x - 5, -186, 10, 26, 0, '#8E7040'));
    shape(c, 'M-24 0L-15-160H15L24 0Z', '#F3E0B7'); times(15, i => line(c, [[-23 + i * 0.6, -6 - i * 10.4], [23 - i * 0.6, -6 - i * 10.4]], 2, '#CDAF77'));
    [-172, 170].forEach(x => { box(c, x - 7, -62, 14, 62, 7, '#3F9A5A'); box(c, x - 26, -46, 11, 26, 5, '#3F9A5A'); box(c, x - 22, -26, 20, 9, 4, '#3F9A5A'); box(c, x + 14, -54, 11, 26, 5, '#3F9A5A'); box(c, x + 2, -34, 20, 9, 4, '#3F9A5A'); });
  },
  greece(c) {
    hill(c, 380, 86, '#C9B48A'); box(c, -128, -88, 256, 12, 1, '#E9E0CB'); box(c, -120, -98, 240, 11, 1, '#F6F0E0');
    box(c, -112, -170, 224, 74, 0, '#CDBF9F');
    times(8, i => { const x = -106 + i * 30.3; box(c, x - 7, -164, 14, 66, 1, '#FFFBF0'); line(c, [[x + 3, -162], [x + 3, -100]], 2, '#DED2B6'); box(c, x - 11, -170, 22, 7, 1, '#F3EBD7'); });
    box(c, -122, -184, 244, 15, 1, '#F6F0E0'); shape(c, 'M-128-184L0-226L128-184Z', '#FFFBF0'); shape(c, 'M-92-188L0-216L92-188Z', '#DCCFB0');
    [-164, 158, 176].forEach((x, i) => tree(c, x, -6, 0.9 + i * 0.15, '#7F9F62'));
  },
  ethiopia(c) {
    // Fasil Ghebbi, the royal castle in Gondar
    box(c, -96, -120, 192, 120, 2, '#C99B68'); times(8, i => box(c, -96 + i * 25.4, -132, 14, 14, 1, '#C99B68'));
    box(c, -44, -176, 88, 60, 2, '#D5AA78'); times(4, i => box(c, -44 + i * 24.6, -188, 14, 14, 1, '#D5AA78'));
    [-104, 104].forEach(x => { box(c, x - 24, -150, 48, 150, 3, '#B98755'); halfDome(c, x, -149, 25, 42, '#A87546'); round(c, x, -92, 14, 26, '#5E3E22'); round(c, x, -34, 14, 26, '#5E3E22'); });
    [-54, 0, 54].forEach(x => round(c, x, -66, 18, 32, '#5E3E22')); round(c, 0, 0, 34, 50, '#5E3E22'); [-18, 18].forEach(x => round(c, x, -130, 14, 26, '#5E3E22'));
    [-156, 160].forEach(x => { line(c, [[x, 0], [x + 4, -60]], 7, '#7A5230'); [[-26, -62], [8, -74], [34, -60]].forEach(([a, b]) => oval(c, x + a, b, 34, 9, '#6FA653')); });
  },
  korea(c) {
    hill(c, 230, 130, '#8DB39A', -110); hill(c, 250, 160, '#79A58B', 90);
    box(c, -130, -34, 260, 34, 2, '#D9D3C6'); [-60, 0, 60].forEach(x => round(c, x, 0, 26, 26, '#6B6257'));
    box(c, -104, -76, 208, 44, 1, '#B8473B'); times(6, i => box(c, -100 + i * 38, -76, 9, 44, 1, '#8E2F2A')); times(5, i => box(c, -87 + i * 38, -68, 25, 32, 1, '#3E8F7C'));
    eaves(c, 0, -76, 280, 42, '#4A5663', '#3E9E86');
    box(c, -68, -134, 136, 24, 1, '#B8473B'); times(5, i => box(c, -58 + i * 25, -132, 17, 20, 1, '#3E8F7C')); eaves(c, 0, -132, 210, 48, '#4A5663', '#3E9E86'); box(c, -54, -184, 108, 6, 3, '#38424D');
  },
  morocco(c) {
    // The Koutoubia minaret in Marrakesh
    box(c, -150, -62, 300, 62, 2, '#D98E5F'); times(16, i => box(c, -150 + i * 19.2, -70, 10, 10, 1, '#D98E5F')); [-116, -76, 76, 116].forEach(x => arch(c, x, 0, 24, 44, '#A45E38'));
    box(c, -36, -178, 72, 178, 1, '#E3A06F'); times(5, i => box(c, -36 + i * 15.4, -188, 10, 12, 1, '#E3A06F')); box(c, -36, -174, 72, 12, 0, '#2FA39A');
    [[-14, -124], [14, -124]].forEach(([x, y]) => arch(c, x, y, 16, 30, '#A45E38')); arch(c, 0, -70, 34, 42, '#A45E38'); arch(c, 0, 0, 30, 48, '#A45E38');
    box(c, -17, -214, 34, 32, 1, '#E3A06F'); arch(c, 0, -186, 12, 20, '#A45E38'); halfDome(c, 0, -212, 15, 24, '#C97B4B'); line(c, [[0, -228], [0, -246]], 3, '#E9B93C'); [-233, -240].forEach(y => oval(c, 0, y, 4, 4, '#E9B93C'));
    [-172, 172].forEach(x => { line(c, [[x, 0], [x, -74]], 6, '#9C6A38'); times(7, i => at(c, x, -74, () => shape(c, 'M0 0C14-12 32-8 40 8C26 0 12 2 0 0Z', '#4E9A5B'), { r: -Math.PI + (i / 6) * Math.PI })); });
  },
  thailand(c) {
    // Wat Arun, the temple of dawn
    const spire = (x, s) => at(c, x, 0, () => {
      times(5, i => box(c, -56 + i * 9, -20 - i * 20, 112 - i * 18, 21, 2, i % 2 ? '#EBDDBE' : '#F8F1DE'));
      times(5, i => box(c, -54 + i * 9, -20 - i * 20, 108 - i * 18, 4, 1, ['#E4785A', '#3FA796'][i % 2]));
      shape(c, 'M-18-100C-20-150-8-190 0-226C8-190 20-150 18-100Z', '#F8F1DE'); times(6, i => line(c, [[-16 + i * 2.2, -112 - i * 16], [16 - i * 2.2, -112 - i * 16]], 4, ['#3FA796', '#E9B93C'][i % 2])); line(c, [[0, -224], [0, -240]], 3, '#E9B93C'); round(c, 0, -60, 16, 28, '#A8855A');
    }, { sx: s });
    spire(-122, 0.5); spire(122, 0.5); spire(-72, 0.62); spire(72, 0.62); spire(0, 1);
  },
  peru(c) {
    // Machu Picchu
    shape(c, 'M-190 0C-150-60-130-90-100-100C-60-110-40-90 0-96C40-120 40-190 78-222C104-214 112-150 140-110C160-80 176-40 190 0Z', '#5E9A5E');
    shape(c, 'M78-222C64-206 50-160 40-126C64-150 74-120 96-150C94-180 92-206 78-222Z', '#7DB574');
    times(6, i => shape(c, `M${-160 + i * 10} ${-14 - i * 14}H${70 - i * 12}V${-6 - i * 14}H${-164 + i * 10}Z`, i % 2 ? '#8CC47E' : '#B9AF9A'));
    [[-96, -96, 34], [-52, -96, 28], [-14, -92, 32]].forEach(([x, y, w]) => { box(c, x - w / 2, y - 20, w, 22, 1, '#B9AF9A'); shape(c, `M${x - w / 2} ${y - 20}L${x} ${y - 40}L${x + w / 2} ${y - 20}Z`, '#9C917B'); box(c, x - 4, y - 14, 8, 16, 1, '#5F574A'); });
    at(c, 128, 0, () => { box(c, -18, -40, 40, 20, 9, '#FBF3E2'); line(c, [[-12, -22], [-12, 0]], 5, '#EADFC6'); line(c, [[16, -22], [16, 0]], 5, '#EADFC6'); line(c, [[20, -34], [28, -66]], 11, '#FBF3E2'); oval(c, 33, -68, 11, 7, '#FBF3E2'); line(c, [[25, -72], [23, -82]], 4, '#FBF3E2'); oval(c, 36, -70, 1.8, 2, '#2B2320'); box(c, -12, -42, 24, 10, 3, '#EF476F'); });
  },
  italy(c) {
    // The Leaning Tower of Pisa and the Colosseum
    at(c, -46, 0, () => {
      shape(c, 'M-116 0V-128C-60-142 60-142 60-142V-100L84-96L116-60V0Z', '#E7CDA2');
      times(3, r => times(9, i => { const x = -100 + i * 25; if (r < 1 || x < 60 || r < 2) round(c, x, -8 - r * 42 + (r ? 0 : 6), 15, 29, '#A67F4F'); }));
      [-46, -88].forEach(y => line(c, [[-116, y], [y < -60 ? 90 : 116, y]], 5, '#CDAF7E'));
    });
    at(c, 116, 0, () => { times(6, i => { const y = -30 - i * 27; box(c, -24, y, 48, 27, 1, '#FFFBF0'); times(4, k => round(c, -17 + k * 11.5, y + 25, 8, 19, '#CDBE9E')); box(c, -27, y - 2, 54, 5, 1, '#E3D8BF'); }); box(c, -18, -190, 36, 26, 1, '#FFFBF0'); box(c, -21, -194, 42, 6, 2, '#E3D8BF'); round(c, 0, -166, 11, 18, '#CDBE9E'); }, { r: 0.075 });
    [-176, 176].forEach(x => shape(c, `M${x} 0C${x - 14}-40 ${x - 8}-90 ${x}-112C${x + 8}-90 ${x + 14}-40 ${x} 0Z`, '#3F7D4E'));
  },
  brazil(c) {
    // Christ the Redeemer above the bay in Rio
    shape(c, 'M-190 0C-176-60-150-104-128-104C-100-104-92-40-70 0Z', '#6FAF74'); shape(c, 'M-100 0C-50-60-26-140 6-142C40-140 66-70 120-40C150-26 176-12 190 0Z', '#4E9A5B'); shape(c, 'M6-142C-14-130-30-90-40-56C-16-90 0-84 6-142Z', '#6FAF74');
    box(c, -7, -154, 26, 14, 1, '#D8D8D0');
    shape(c, 'M-5-154L-1-206H13L17-154Z', '#F7F6F0'); shape(c, 'M-46-208L-44-199L-6-196L-4-184H16L18-196L56-199L58-208L14-210H-2Z', '#F7F6F0'); oval(c, 6, -219, 7, 9, '#F7F6F0'); line(c, [[6, -186], [6, -158]], 2, '#D3D1C4');
  },
  nigeria(c) {
    // Zuma Rock, near Abuja
    shape(c, 'M-156 0C-160-90-140-186-70-204C-20-220 60-216 104-184C146-150 156-70 158 0Z', '#8C8278'); shape(c, 'M-156 0C-160-90-140-186-70-204C-96-150-110-70-104 0Z', '#A2978B');
    [-60, -30, 28, 62, 96].forEach((x, i) => line(c, [[x, -200 + Math.abs(x) * 0.2], [x + 6, -110], [x + 2 + i * 2, -14]], 4, '#6F665E'));
    // Its famous face
    [-22, 18].forEach(x => oval(c, x + 4, -124, 9, 6, '#E8DFD2')); shape(c, 'M-10-78C2-70 16-70 26-78C16-62 0-62-10-78Z', '#E8DFD2');
    [[-176, 1.6], [-142, 1.1], [150, 1.2], [178, 1.6]].forEach(([x, s]) => tree(c, x, 0, s));
  },
  lebanon(c) {
    // The Pigeon Rocks in Beirut, and a cedar
    shape(c, 'M-150 0C-156-60-150-150-126-168C-90-184-20-182 6-164C26-140 24-60 30 0H-22C-20-50-34-84-60-84C-88-84-96-40-94 0Z', '#D9B98A'); shape(c, 'M-126-168C-90-184-20-182 6-164C-20-152-96-150-126-168Z', '#7FAE68'); times(4, i => line(c, [[-144 + i * 2, -40 - i * 30], [-104 + i * 8, -44 - i * 30]], 3, '#BF9C6B'));
    shape(c, 'M46 0C46-60 56-104 72-108C92-104 96-50 100 0Z', '#CDAA79');
    at(c, 146, 0, () => { line(c, [[0, 0], [0, -120]], 10, '#7A5230'); [[-48, 0.95], [-78, 0.8], [-104, 0.6], [-126, 0.36]].forEach(([y, s]) => at(c, 0, y, () => shape(c, 'M-52 4C-40-14-14-20 0-20C14-20 40-14 52 4C30 0 14 6 0 4C-14 6-30 0-52 4Z', '#2F7D4A'), { sx: s })); });
  },
  egypt(c) {
    const pyramid = (x, w, h) => { shape(c, `M${x - w} 0L${x}-${h}L${x + w * 0.3} 0Z`, '#F0D08A'); shape(c, `M${x + w * 0.3} 0L${x}-${h}L${x + w} 0Z`, '#CFA559'); };
    pyramid(98, 86, 122); pyramid(-20, 150, 212); pyramid(-126, 66, 92); shape(c, 'M-48-172L-20-212L8-172L-6-178L-20-166L-34-178Z', '#FFF0C9');
    at(c, 132, 0, () => { shape(c, 'M-70 0V-14H-40V-34C-20-40 30-40 44-24V0Z', '#D9AE66'); shape(c, 'M-62-28L-54-76C-46-90-26-90-18-76L-8-28Z', '#E8C27A'); [-46, -28].forEach(x => line(c, [[x - 12, -34], [x - 6, -70]], 2.5, '#4D86A8')); oval(c, -36, -62, 13, 15, '#F3D79B'); oval(c, -41, -64, 1.8, 2, '#5E4526'); oval(c, -31, -64, 1.8, 2, '#5E4526'); line(c, [[-40, -54], [-32, -54]], 2, '#5E4526'); });
  },
  sweden(c) {
    // Stockholm's old town and its city hall tower
    [['#E9A23B', 46, 104], ['#C9553D', 42, 122], ['#F0C869', 46, 96], ['#D9773F', 40, 116], ['#B9473A', 44, 100]].reduce((x, [f, w, h]) => {
      box(c, x, -h, w, h, 1, f); shape(c, `M${x - 2} ${-h}L${x + w / 2} ${-h - 34}L${x + w + 2} ${-h}Z`, '#5A4A44'); times(3, r => times(2, k => box(c, x + 9 + k * (w - 28), -h + 14 + r * 26, 11, 15, 1, '#FFF6DF'))); box(c, x + w / 2 - 6, -20, 12, 20, 1, '#4A3A34'); return x + w + 1;
    }, -170);
    box(c, 74, -176, 42, 176, 1, '#9E4B38'); times(4, i => round(c, 95, -20 - i * 38, 14, 24, '#6E2F24')); box(c, 80, -192, 30, 18, 1, '#5E8F7E'); shape(c, 'M78-192L95-222L112-192Z', '#5E8F7E'); line(c, [[95, -220], [95, -236]], 3, '#E9B93C'); [-7, 0, 7].forEach(d => oval(c, 95 + d, -238, 2.6, 2.6, '#E9B93C'));
    at(c, 152, 0, () => { shape(c, 'M-22 0V-34C-24-44-14-46 6-44L12-66L30-60L26-48L20-46L20 0H10V-20H-10V0Z', '#D9423E'); shape(c, 'M-12-44H8L4-30H-10Z', '#F4F1EA'); oval(c, 18, -58, 1.8, 2, '#22303C'); });
  },
  pakistan(c) {
    // The Badshahi Mosque in Lahore
    box(c, -132, -90, 264, 90, 2, '#C0583F');
    [-148, 148].forEach(x => { box(c, x - 9, -168, 18, 168, 3, '#CB6549'); [-60, -112].forEach(y => box(c, x - 12, y, 24, 6, 2, '#F3E6D6')); box(c, x - 13, -174, 26, 8, 2, '#F3E6D6'); halfDome(c, x, -174, 11, 18, '#ffffff'); });
    dome(c, -72, -90, 66, 64, '#ffffff'); dome(c, 72, -90, 66, 64, '#ffffff'); dome(c, 0, -98, 86, 90, '#ffffff');
    box(c, -36, -110, 72, 110, 2, '#CB6549'); arch(c, 0, 0, 48, 92, '#F3E6D6'); arch(c, 0, 0, 34, 66, '#7C3324'); [-112, -84, -56, 56, 84, 112].forEach(x => { arch(c, x, 0, 20, 58, '#F3E6D6'); arch(c, x, 0, 13, 42, '#7C3324'); });
  },
  spain(c) {
    // The Sagrada Familia in Barcelona
    shape(c, 'M-104 0V-70L-60-92H60L104-70V0Z', '#D8B887');
    [[-84, 158, 13], [-52, 192, 15], [52, 192, 15], [84, 158, 13], [-20, 214, 14], [20, 214, 14]].forEach(([x, h, w]) => { shape(c, `M${x - w} 0C${x - w}-${h * 0.5} ${x - w * 0.6}-${h * 0.85} ${x}-${h}C${x + w * 0.6}-${h * 0.85} ${x + w}-${h * 0.5} ${x + w} 0Z`, '#E8CC9D'); times(5, i => line(c, [[x - w * 0.4, -h * 0.42 - i * h * 0.085], [x + w * 0.4, -h * 0.42 - i * h * 0.085]], 3, '#A98350')); oval(c, x, -h - 4, 5, 8, ['#E4785A', '#E9B93C', '#3FA796'][Math.abs(x) % 3]); });
    [-46, 0, 46].forEach((x, i) => { shape(c, `M${x - 24} 0V-46L${x}-${i === 1 ? 100 : 80}L${x + 24}-46V0Z`, '#CFA975'); arch(c, x, 0, 26, 52, '#7C5B34'); }); oval(c, 0, -66, 8, 8, '#4DA3C4');
    [-140, 140].forEach(x => tree(c, x, 0, 1.6)); 
  },
  vietnam(c) {
    // Ha Long Bay with a junk boat
    [[-128, 50, 150], [-60, 36, 106], [128, 54, 176], [70, 34, 96]].forEach(([x, w, h]) => { shape(c, `M${x - w} 0C${x - w - 4}-${h * 0.6} ${x - w * 0.5}-${h} ${x}-${h}C${x + w * 0.6}-${h} ${x + w + 4}-${h * 0.5} ${x + w} 0Z`, '#5B9C72'); shape(c, `M${x - w * 0.2} 0C${x - w * 0.1}-${h * 0.5} ${x + w * 0.1}-${h * 0.8} ${x}-${h}C${x + w * 0.6}-${h} ${x + w + 4}-${h * 0.5} ${x + w} 0Z`, '#478560'); line(c, [[x - w * 0.6, -h * 0.4], [x - w * 0.5, -h * 0.12]], 5, '#C9C6B4'); });
    at(c, 0, -4, () => { [[-34, 74], [4, 104], [38, 68]].forEach(([x, h]) => { line(c, [[x, -10], [x, -h - 22]], 4, '#6B4226'); shape(c, `M${x - 14}-26C${x - 30}-${h * 0.6} ${x - 16}-${h} ${x + 2}-${h + 14}C${x + 26}-${h * 0.8} ${x + 26}-46 ${x + 18}-26Z`, '#D9563B'); [0.35, 0.55, 0.75].forEach(k => line(c, [[x - 18, -h * k - 14], [x + 20, -h * k - 14]], 2, '#A93A26')); }); shape(c, 'M-66-26C-40-16 40-16 68-32L52 0H-50Z', '#8A5A34'); });
  },
  turkey(c) {
    // Hagia Sophia in Istanbul
    [[-150, 196], [150, 196], [-104, 170], [104, 170]].forEach(([x, h]) => { box(c, x - 6, -h, 12, h, 2, '#F1E7D3'); [0.5, 0.75].forEach(k => box(c, x - 10, -h * k, 20, 6, 2, '#D8C9A9')); shape(c, `M${x - 7}-${h}L${x}-${h + 34}L${x + 7}-${h}Z`, '#6F8794'); });
    box(c, -90, -74, 180, 74, 2, '#E2906B'); box(c, -62, -112, 124, 42, 2, '#EBA07C'); halfDome(c, -62, -74, 34, 44, '#7D97A5'); halfDome(c, 62, -74, 34, 44, '#7D97A5'); box(c, -50, -124, 100, 14, 2, '#F1E7D3'); times(8, i => round(c, -42 + i * 12, -112, 6, 11, '#8A5A44')); halfDome(c, 0, -122, 54, 76, '#8CA7B5'); line(c, [[0, -178], [0, -196]], 3, '#E9B93C');
    [-66, -34, 34, 66].forEach(x => round(c, x, -14, 16, 34, '#A85B3C')); round(c, 0, 0, 26, 44, '#8A4A30'); [-30, 0, 30].forEach(x => round(c, x, -80, 14, 22, '#A85B3C'));
  },
  philippines(c) {
    // Mayon volcano and a bangka boat
    shape(c, 'M-190 0C-100-28-40-130-14-210H14C40-130 100-28 190 0Z', '#5C8F7A'); shape(c, 'M-14-210H14C20-190 28-170 36-152L20-164L8-140L-6-166L-20-146L-36-152C-28-170-20-190-14-210Z', '#8A7A78');
    [[6, -224, 13], [22, -236, 17], [44, -246, 13]].forEach(([x, y, r]) => oval(c, x, y, r, r * 0.8, '#ffffffcc'));
    at(c, -92, 0, () => { shape(c, 'M-56-20C-30-8 30-8 56-22L42 0H-44Z', '#EF476F'); line(c, [[-50, -2], [50, -2]], 4, '#FFC93C'); shape(c, 'M-2-20V-92L38-28Z', '#FFC93C'); shape(c, 'M-8-20V-84L-36-28Z', '#ffffff'); line(c, [[-5, -10], [-5, -96]], 4, '#7A5230'); });
    [130, 158].forEach((x, i) => { line(c, [[x, 0], [x + 8, -62 - i * 18]], 6, '#9C6A38'); times(7, k => at(c, x + 8, -62 - i * 18, () => shape(c, 'M0 0C14-12 32-8 40 8C26 0 12 2 0 0Z', '#4E9A5B'), { r: -Math.PI + (k / 6) * Math.PI })); });
  },
  jamaica(c) {
    // Dunn's River Falls
    shape(c, 'M-180 0C-170-90-130-170-70-176C-20-190 60-190 96-168C150-140 170-70 182 0Z', '#3F8F57'); [[-120, -120], [-90, -158], [110, -140], [136, -90], [-150, -64], [70, -178]].forEach(([x, y]) => oval(c, x, y, 34, 24, '#57A968'));
    times(6, i => { const y = -26 * i, w = 96 - i * 9; box(c, -w / 2 - 14, y - 27, w + 28, 28, 8, '#B59B7C'); box(c, -w / 2, y - 29, w, 30, 6, '#C9F0F5'); times(4, k => line(c, [[-w / 2 + 10 + k * (w - 20) / 3, y - 22], [-w / 2 + 10 + k * (w - 20) / 3, y - 6]], 4, '#ffffff')); }); oval(c, 0, 0, 74, 9, '#ffffff');
    at(c, 128, 0, () => { line(c, [[0, 0], [0, -92]], 4, '#7A5230'); box(c, 0, -92, 58, 36, 1, '#1D9A52'); shape(c, 'M0-92L29-74L0-56Z', '#22303C'); shape(c, 'M58-92L29-74L58-56Z', '#22303C'); line(c, [[0, -92], [58, -56]], 6, '#FFC93C'); line(c, [[0, -56], [58, -92]], 6, '#FFC93C'); });
  },
  uzbekistan(c) {
    // The Registan in Samarkand
    const gate = (x, s, tint) => at(c, x, 0, () => { box(c, -54, -150, 108, 150, 2, tint); box(c, -46, -142, 92, 142, 1, '#2E8FA8'); arch(c, 0, 0, 72, 126, '#F0D7A2'); arch(c, 0, 0, 56, 100, '#246B86'); arch(c, 0, 0, 24, 44, '#7A5230'); [-38, 38].forEach(q => [-128, -112].forEach(y => oval(c, q, y, 5, 5, '#FFC93C'))); }, { sx: s });
    [-168, -60, 60, 168].forEach(x => { box(c, x - 8, -150, 16, 150, 3, '#E5C68F'); times(5, i => box(c, x - 8, -30 - i * 26, 16, 7, 0, '#2E8FA8')); box(c, x - 11, -160, 22, 12, 3, '#2E8FA8'); });
    [-114, 114].forEach(x => { dome(c, x, -112, 62, 66, '#35B4C4'); gate(x, 0.78, '#E5C68F'); }); dome(c, 0, -146, 74, 66, '#35B4C4'); gate(0, 1, '#EBCF9B');
  },
  poland(c) {
    // The Palace of Culture in Warsaw and old town houses
    box(c, -58, -96, 116, 96, 1, '#E3D3B0'); box(c, -36, -160, 72, 160, 1, '#EFE2C5'); box(c, -26, -184, 52, 28, 1, '#E3D3B0'); box(c, -16, -200, 32, 18, 1, '#EFE2C5'); shape(c, 'M-12-200L0-250L12-200Z', '#9FB3AE');
    times(5, r => times(5, k => box(c, -29 + k * 12.5, -150 + r * 28, 6, 18, 1, '#A78F63'))); oval(c, 0, -170, 9, 9, '#ffffff'); line(c, [[0, -170], [0, -176]], 2, '#22303C'); line(c, [[0, -170], [5, -168]], 2, '#22303C'); [-50, 50].forEach(x => shape(c, `M${x - 8}-96L${x}-124L${x + 8}-96Z`, '#9FB3AE')); round(c, 0, 0, 24, 40, '#7C6640');
    [['#EF9A6A', -170], ['#F2D06B', -132], ['#8FC3A8', -96], ['#E98A8A', 62], ['#9FC1DD', 98], ['#F2D06B', 134]].forEach(([f, x], i) => { const h = 66 + (i % 3) * 9; box(c, x, -h, 35, h, 1, f); shape(c, `M${x - 2}-${h}L${x + 17.5}-${h + 24}L${x + 37}-${h}Z`, '#A5473A'); times(2, r => times(2, k => box(c, x + 7 + k * 13, -h + 9 + r * 21, 8, 12, 1, '#FFF6DF'))); box(c, x + 13, -16, 9, 16, 1, '#5E3E2A'); });
  },
  cambodia(c) {
    // Angkor Wat
    box(c, -176, -16, 352, 16, 1, '#8C7F68'); box(c, -160, -52, 320, 38, 1, '#A89A7F'); times(17, i => round(c, -150 + i * 18.7, -16, 9, 26, '#5F5543')); shape(c, 'M-166-52H166L150-64H-150Z', '#857962');
    box(c, -92, -98, 184, 36, 1, '#B5A88C'); times(9, i => round(c, -80 + i * 20, -64, 9, 24, '#5F5543')); shape(c, 'M-98-98H98L84-110H-84Z', '#857962');
    [[-126, -60, 0.62], [126, -60, 0.62], [-62, -106, 0.72], [62, -106, 0.72], [0, -106, 1.12]].forEach(([x, y, s]) => at(c, x, y, () => { box(c, -22, -22, 44, 24, 1, '#B5A88C'); shape(c, 'M-26-20C-30-54-18-84 0-112C18-84 30-54 26-20Z', '#A0927A'); times(5, i => line(c, [[-25 + i * 3.6, -28 - i * 15], [25 - i * 3.6, -28 - i * 15]], 4, '#7E7260')); round(c, 0, 2, 13, 22, '#5F5543'); }, { sx: s }));
  },
  china(c) {
    // The Great Wall
    shape(c, 'M-190 0C-160-70-120-120-90-110C-50-100-40-60 0-74C40-90 70-170 112-168C150-160 176-60 190 0Z', '#6FAF74'); shape(c, 'M-190 0C-150-50-100-60-60-34C-10-10 40-60 90-70C140-70 170-30 190 0Z', '#549A62');
    const wall = [[-184, -34], [-112, -106], [-60, -84], [0, -66], [52, -108], [112, -158]];
    wall.slice(1).forEach(([x, y], i) => { const [a, b] = wall[i]; shape(c, `M${a} ${b}L${x} ${y}V${y + 26}L${a} ${b + 26}Z`, '#D9C39A'); const n = Math.round(Math.hypot(x - a, y - b) / 11); times(n, k => box(c, a + ((x - a) * k) / n, b + ((y - b) * k) / n - 6, 6, 9, 1, '#CDB484')); });
    [[-112, -106, 1], [0, -66, 0.9], [112, -158, 0.85]].forEach(([x, y, s]) => at(c, x, y + 28, () => { box(c, -23, -62, 46, 62, 1, '#E3CFA8'); times(4, i => box(c, -25 + i * 13.6, -70, 9, 11, 1, '#E3CFA8')); [-11, 11].forEach(q => round(c, q, -26, 10, 20, '#8E7448')); }, { sx: s }));
  },
  france(c) {
    // The Eiffel Tower
    shape(c, 'M-74 0C-40-50-18-110-7-214H7C18-110 40-50 74 0H48C36-30 20-42 0-42C-20-42-36-30-48 0Z', '#8D7257'); shape(c, 'M-24-74C-16-100-10-130-7-150H7C10-130 16-100 24-74Z', '#B8DCEC');
    box(c, -46, -66, 92, 9, 1, '#6F5842'); box(c, -26, -118, 52, 7, 1, '#6F5842'); box(c, -10, -204, 20, 6, 1, '#6F5842'); line(c, [[0, -212], [0, -238]], 4, '#6F5842');
    times(5, i => { const y = -126 - i * 15, w = 13 - i * 1.6; line(c, [[-w, y], [w, y - 13]], 2, '#6F5842'); line(c, [[w, y], [-w, y - 13]], 2, '#6F5842'); });
    [-130, -104, 104, 130].forEach((x, i) => tree(c, x, 0, 1.4 + (i % 2) * 0.3));
  },
};

// [flag, country, "by ...", drawing, colours of the umbrella and flags]
const places = [
  ['🇯🇵', 'Japan', 'Mount Fuji', 'japan', ['#E4453A', '#ffffff']], ['🇮🇳', 'India', 'the Taj Mahal', 'india', ['#FF9933', '#ffffff', '#2E9A4B']],
  ['🇲🇽', 'Mexico', 'the pyramid of Chichén Itzá', 'mexico', ['#1C8A57', '#ffffff', '#D9303E']], ['🇬🇷', 'Greece', 'the Parthenon', 'greece', ['#1B6FC0', '#ffffff']],
  ['🇪🇹', 'Ethiopia', 'the castles of Gondar', 'ethiopia', ['#2E9A4B', '#FFC93C', '#DE3B34']], ['🇰🇷', 'South Korea', 'Gyeongbokgung Palace', 'korea', ['#D9303E', '#ffffff', '#1F4E9E']],
  ['🇲🇦', 'Morocco', 'the Koutoubia minaret', 'morocco', ['#C8313B', '#2E9A4B']], ['🇹🇭', 'Thailand', 'Wat Arun', 'thailand', ['#D9303E', '#ffffff', '#2D3E8C']],
  ['🇵🇪', 'Peru', 'Machu Picchu', 'peru', ['#D9303E', '#ffffff']], ['🇮🇹', 'Italy', 'the Colosseum and the Tower of Pisa', 'italy', ['#1E9650', '#ffffff', '#D9303E']],
  ['🇧🇷', 'Brazil', 'Christ the Redeemer', 'brazil', ['#1E9650', '#FFC93C', '#2456A6']], ['🇳🇬', 'Nigeria', 'Zuma Rock', 'nigeria', ['#1E8A52', '#ffffff']],
  ['🇱🇧', 'Lebanon', 'the Pigeon Rocks', 'lebanon', ['#DE3B34', '#ffffff', '#2F7D4A']], ['🇪🇬', 'Egypt', 'the pyramids and the Sphinx', 'egypt', ['#D9303E', '#ffffff', '#22303C']],
  ['🇸🇪', 'Sweden', "Stockholm's old town", 'sweden', ['#1F69A8', '#FFC93C']], ['🇵🇰', 'Pakistan', 'the Badshahi Mosque', 'pakistan', ['#1B6B42', '#ffffff']],
  ['🇪🇸', 'Spain', 'the Sagrada Família', 'spain', ['#D9303E', '#FFC93C']], ['🇻🇳', 'Vietnam', 'Ha Long Bay', 'vietnam', ['#DE3B34', '#FFC93C']],
  ['🇹🇷', 'Türkiye', 'Hagia Sophia', 'turkey', ['#DE3B34', '#ffffff']], ['🇵🇭', 'the Philippines', 'Mayon volcano', 'philippines', ['#2456A6', '#ffffff', '#D9303E', '#FFC93C']],
  ['🇯🇲', 'Jamaica', "Dunn's River Falls", 'jamaica', ['#1D9A52', '#FFC93C', '#22303C']], ['🇺🇿', 'Uzbekistan', 'the Registan', 'uzbekistan', ['#2FA5CC', '#ffffff', '#2E9A4B']],
  ['🇵🇱', 'Poland', 'the Palace of Culture', 'poland', ['#ffffff', '#D9303E']], ['🇰🇭', 'Cambodia', 'Angkor Wat', 'cambodia', ['#2B4BA0', '#DE3B34']],
  ['🇨🇳', 'China', 'the Great Wall', 'china', ['#DE3B34', '#FFC93C']], ['🇫🇷', 'France', 'the Eiffel Tower', 'france', ['#2456A6', '#ffffff', '#D9303E']],
];
const byFlag = Object.fromEntries(places.map(([flag, country, sight, id, colors]) => [flag, { country, name: sight, sight: id, colors }]));
export const placeFor = flag => byFlag[flag] ?? null;

/** Paint a sight on 0,0. Drawn once, then reused as a picture, so it costs almost nothing. */
const pictures = new Map();
export function drawSight(c, id) {
  if (!pictures.has(id)) {
    const canvas = document.createElement('canvas');
    canvas.width = 1000; canvas.height = 660;
    const q = canvas.getContext('2d');
    q.setTransform(2.4, 0, 0, 2.4, 500, 640);
    draws[id](q);
    pictures.set(id, canvas);
  }
  c.drawImage(pictures.get(id), -500 / 2.4, -640 / 2.4, 1000 / 2.4, 660 / 2.4);
}
