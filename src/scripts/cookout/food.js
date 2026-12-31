import { TAU, at, box, line, mix, oval, shape } from './draw.js';

// Ingredients: each draws around 0,0 and is about 36 units wide.
// `b` is how browned it is, 0..1.
const pepperStrip = color => c => {
  shape(c, 'M-16 5C-12-11 12-11 16 5C12-3-12-3-16 5Z', color, color, 4);
  shape(c, 'M-9-3C-4-6 3-6 8-4', null, '#ffffff88', 1.5);
};
const jar = (body, label, lid) => c => {
  box(c, -13, -18, 26, 36, 5, body);
  box(c, -13, -8, 26, 16, 0, label);
  box(c, -14, -23, 28, 7, 2, lid);
};
const carton = (body, band) => c => {
  shape(c, 'M-12-14L-6-26H6L12-14V22H-12Z', body);
  box(c, -12, -4, 24, 14, 0, band);
  shape(c, 'M-12-14H12', null, '#00000018', 2);
  box(c, -6, -29, 12, 5, 1, band);
};
const bottle = (body, cap) => c => {
  shape(c, 'M-9 22V-6C-9-12-4-12-4-18H4C4-12 9-12 9-6V22Z', body);
  shape(c, 'M-4-18L0-30L4-18Z', cap);
  box(c, -9, 0, 18, 12, 0, '#ffffffaa');
};
const dollop = (light, dark) => c => {
  shape(c, 'M-18 7C-20-3-10-4-8-9C-5-17 3-20 5-13C7-7 18-6 18 5C18 12-16 14-18 7Z', light);
  shape(c, 'M-9 4C-3 7 6 6 11 2M-3-6C1-4 4-6 5-9', null, dark, 2);
};
const block = (top, left, right) => c => {
  shape(c, 'M0-15L20-6L0 4L-20-6Z', top);
  shape(c, 'M-20-6L0 4V18L-20 8Z', left);
  shape(c, 'M20-6L0 4V18L20 8Z', right);
};
const wedge = (skin, flesh) => c => {
  shape(c, 'M-16-5A16 16 0 0 0 16-5Z', skin);
  shape(c, 'M-12.5-4A12.5 12.5 0 0 0 12.5-4Z', flesh);
  shape(c, 'M0-3V7M0-3L-7 5M0-3L7 5', null, '#ffffffbb', 1.6);
};

export const items = {
  egg: c => { oval(c, 0, 0, 13, 17, '#F6DFC4'); oval(c, -4, -6, 4, 6, '#ffffff99', 0.4); },
  yolk: c => { oval(c, 0, 2, 21, 10, '#ffffffdd'); oval(c, 1, 0, 9, 7, '#FFB627'); oval(c, -2, -2, 3, 2, '#FFE08A'); },
  spinach: c => { shape(c, 'M-17 8C-19-8-3-17 17-12C17 2 4 14-17 8Z', '#3C9A4C'); shape(c, 'M-20 11C-10 5 0-3 11-8M-6 2L-7-6M2-3L4 4', null, '#8FD08A', 1.8); },
  cheese: c => { shape(c, 'M-20 0L-2-10L20-2L2 9Z', '#FFD45E'); shape(c, 'M-20 0L2 9V13L-20 4ZM20-2L2 9V13L20 2Z', '#E9B23A'); oval(c, -4, -2, 3.5, 1.8, '#E9B23A'); oval(c, 7, 0, 2.6, 1.4, '#E9B23A'); },
  butter: block('#FFE88A', '#F4CF52', '#FFDA66'),
  avocado: c => { shape(c, 'M-20 3C-20-9-8-13 3-11C15-9 21-3 20 3C18 11 6 13-5 12C-14 12-20 9-20 3Z', '#3F6B34'); shape(c, 'M-17 3C-17-7-7-10 3-8C13-7 18-2 17 2C15 8 5 10-5 9C-12 9-17 7-17 3Z', '#D6E58A'); oval(c, -5, 1, 6.5, 5.5, '#8A5A35'); oval(c, -7, -1, 2, 1.5, '#B98A5E'); },
  redPepper: pepperStrip('#E8423F'),
  yellowPepper: pepperStrip('#FFC02E'),
  greenPepper: pepperStrip('#4FAE4B'),
  onion: c => { c.beginPath(); c.ellipse(0, 0, 14, 8, 0.2, 0, TAU); c.strokeStyle = '#E8CBE4'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#B66AA6'; c.lineWidth = 1.5; c.stroke(); },
  mushroom: (c, b = 0) => { shape(c, 'M-5 0H5L7 13C3 16-3 16-7 13Z', mix('#F6E8D3', '#D9A864', b)); shape(c, 'M-18 2C-18-20 18-20 18 2C12 6-12 6-18 2Z', mix('#D8B48C', '#A5672F', b)); shape(c, 'M-11-6C-8-11-4-12-1-12', null, '#ffffff77', 2.5); },
  mushroomStem: c => { box(c, -5, -9, 10, 17, 4, '#F1DEC2'); oval(c, 0, -8, 5, 2.5, '#D8B48C'); },
  cauliflower: c => { shape(c, 'M-4 2L-7 15H7L4 2Z', '#CBDDA0'); [[-9, -2, 8], [9, -2, 8], [0, -8, 10], [0, 1, 8]].forEach(([x, y, r]) => oval(c, x, y, r, r * 0.9, '#FBF6E6')); [[-10, -4], [2, -11], [8, -5], [0, 0]].forEach(([x, y]) => oval(c, x, y, 2.5, 2, '#E4D9B5')); },
  rice: c => { for (let i = 0; i < 9; i++) oval(c, ((i * 7) % 27) - 13, ((i * 11) % 13) - 6, 4, 2.6, i % 3 ? '#FBF6E6' : '#EADFBC', i); },
  paneer: (c, b = 0) => block(mix('#FFFDF4', '#E2A34C', b), mix('#EFE6CE', '#C07F31', b), mix('#F7F0DD', '#D3923F', b))(c),
  tofu: c => at(c, 0, 0, block('#FFF9EA', '#EADFC6', '#F5EAD3'), { sx: 1.35 }),
  tofuBits: (c, b = 0) => { for (let i = 0; i < 6; i++) box(c, ((i * 11) % 28) - 16, ((i * 7) % 12) - 7, 8, 6, 2, mix('#FFF6DD', '#E3B04A', b * (i % 2 ? 1 : 0.6))); },
  crumbles: (c, b = 0) => { for (let i = 0; i < 8; i++) oval(c, ((i * 9) % 29) - 14, ((i * 7) % 13) - 6, 4.6, 3.8, mix(i % 2 ? '#A8714A' : '#8D5836', '#5E3519', b), i); },
  meatball: c => { oval(c, 0, 0, 14, 13, '#8A4B2A'); oval(c, -4, -5, 5, 3.5, '#B77146'); [[5, 3], [-5, 5], [6, -5]].forEach(([x, y]) => oval(c, x, y, 2, 1.6, '#6A351B')); },
  patty: (c, b = 0) => { shape(c, 'M-34-3C-34-14 34-14 34-3V4C34 15-34 15-34 4Z', mix('#A8584A', '#6B3A22', b)); oval(c, 0, -3, 34, 9, mix('#C06C5B', '#8A4E2E', b)); if (b > 0.4) [-14, 0, 14].forEach(x => shape(c, `M${x - 7}-1L${x + 7}-6`, null, '#4A2513', 2.5)); },
  bacon: (c, b = 0) => {
    const wavy = 'M-24-5C-18-12-12-10-6-6C0-2 6-3 12-7C17-10 21-9 24-6V6C20 3 16 3 11 6C5 10-1 10-7 6C-13 2-18 2-24 7Z';
    shape(c, wavy, mix('#D9604F', '#9C3524', b));
    shape(c, 'M-24 1C-18-5-12-4-6 0C0 4 6 3 12-1C17-4 21-3 24 0', null, mix('#FFDCC8', '#E8A877', b), 4);
  },
  bunTop: c => { shape(c, 'M-36 7C-38-28 38-28 36 7C30 11-30 11-36 7Z', '#E5A04B'); shape(c, 'M-26-6C-20-15-8-17 0-17', null, '#F6CA88', 4); [[-14, -10], [0, -13], [13, -9], [-4, -5], [21, -4]].forEach(([x, y]) => oval(c, x, y, 2.6, 1.6, '#FFF1CF', 0.5)); },
  bunBase: c => { shape(c, 'M-35-5H35C37 6 30 10 24 10H-24C-30 10-37 6-35-5Z', '#D9923F'); box(c, -35, -7, 70, 5, 2, '#FBE3B4'); },
  noodles: c => { for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, i - 2, 19 - i * 4.5, 9 - i * 2, i * 0.5, 0, TAU); c.strokeStyle = i % 2 ? '#E9D9A8' : '#FFF4D2'; c.lineWidth = 3; c.stroke(); } },
  ricotta: dollop('#FFFFFF', '#E3DCCB'),
  yogurt: dollop('#FFFEFA', '#DCE4E6'),
  mascarpone: dollop('#FFF6DF', '#E6D5AE'),
  creamCheese: block('#FFFFFF', '#E7ECF0', '#F3F6F8'),
  whippedCream: dollop('#FFFDF6', '#EADFC8'),
  chocolate: c => { box(c, -17, -13, 34, 26, 3, '#5A3322'); [[-15, -11], [1, -11], [-15, 1], [1, 1]].forEach(([x, y]) => { box(c, x, y, 14, 10, 2, '#7A4A33'); line(c, [[x + 2, y + 2], [x + 11, y + 2]], 1.5, '#A06B4F'); }); },
  strawberry: c => { shape(c, 'M0 17C-17 6-17-9-8-10C-4-11 4-11 8-10C17-9 17 6 0 17Z', '#E8344E'); shape(c, 'M-9-10L0-6L9-10L3-13L0-18L-3-13Z', '#4FAE4B'); [[-6, -3], [5, -3], [0, 3], [-4, 7], [5, 5]].forEach(([x, y]) => oval(c, x, y, 1.2, 1.8, '#FFD97A')); },
  berry: c => { oval(c, 0, 0, 9, 8.5, '#4B62B8'); oval(c, -3, -3, 3, 2, '#8FA3E8'); shape(c, 'M2-5L4-2L7-3L5 0', null, '#2C3C80', 1.5); },
  seed: c => oval(c, 0, 0, 8, 4, '#7FA455', 0.5),
  almond: c => { shape(c, 'M-12 0C-8-9 6-9 13 0C6 9-8 9-12 0Z', '#B9743A'); shape(c, 'M-7-1C-2-4 4-4 8-1M-6 3C-1 5 3 5 7 3', null, '#8C5226', 1.4); },
  peanut: c => { oval(c, -6, 0, 8, 6.5, '#D9A55B'); oval(c, 6, 0, 8, 6.5, '#D9A55B'); shape(c, 'M-9-2L-5 2M3-2L7 2', null, '#AC7731', 1.5); },
  cereal: c => { c.beginPath(); c.ellipse(0, 0, 8, 6, 0, 0, TAU); c.strokeStyle = '#7A4630'; c.lineWidth = 5.5; c.stroke(); c.beginPath(); c.ellipse(-1, -1, 8, 6, 0, 3.4, 4.8); c.strokeStyle = '#B4775A'; c.lineWidth = 2; c.stroke(); },
  peanutButter: jar('#B5762F', '#FFE9B8', '#D9423E'),
  garlic: c => { shape(c, 'M0-17C2-8 16-7 14 6C12 15-12 15-14 6C-16-7-2-8 0-17Z', '#FBF3E8'); shape(c, 'M-4-6C-8 1-7 8-5 12M4-6C8 1 7 8 5 12', null, '#D9BFD0', 1.8); },
  ginger: c => { shape(c, 'M-17 4C-18-6-7-6-5-10C-2-17 6-14 5-7C10-6 17-8 17 0C16 9 4 5 0 10C-5 14-16 12-17 4Z', '#D9A860'); shape(c, 'M-10 0L-6 5M3-3L6 2', null, '#B07F3C', 1.6); },
  herbs: c => { shape(c, 'M0 16C0 4 0-2 1-10M0 6L-9-3M0 4L10-4', null, '#4E9B45', 2.2); [[1, -12], [-10, -5], [11, -6], [-4, -8], [7, -11]].forEach(([x, y]) => oval(c, x, y, 6, 5, '#63BC55')); },
  greenOnion: c => { [-6, 0, 6].forEach((x, i) => { oval(c, x, i % 2 ? 3 : -3, 5, 4, '#6CC05A'); oval(c, x, i % 2 ? 3 : -3, 2.4, 1.8, '#E8F6D0'); }); },
  chilli: c => { shape(c, 'M-14-6C-4-10 6-2 17 9C2 9-12 6-14-6Z', '#3F9E45'); shape(c, 'M-13-5L-19-11', null, '#2E6B32', 3); },
  lemon: wedge('#FFD23C', '#FFF08A'),
  lime: wedge('#5DAE3E', '#CFEB8E'),
  pickle: c => { oval(c, 0, 0, 12, 8, '#5E8F36'); oval(c, 0, 0, 9.5, 6, '#B9D279'); [[-4, 0], [3, -2], [2, 3]].forEach(([x, y]) => oval(c, x, y, 1.6, 1.1, '#6F9C44')); },
  wrap: c => { oval(c, 0, 2, 34, 13, '#E4CE9C'); oval(c, 0, 0, 34, 13, '#FFF6DE'); [[-12, -3], [6, 4], [14, -4], [-3, 1]].forEach(([x, y]) => oval(c, x, y, 4, 1.8, '#EBCF95')); },
  milk: c => { shape(c, 'M-13 22V-10L-6-20H6L13-10V22Z', '#F9FDFF'); box(c, -13, 0, 26, 13, 0, '#3C9FDB'); box(c, -6, -26, 12, 7, 2, '#3C9FDB'); shape(c, 'M13-6C22-6 22 8 13 8', null, '#D7E7F0', 4); },
  cream: carton('#FFF9EC', '#F2A65A'),
  almondMilk: carton('#F3E9DB', '#8FB65A'),
  tomatoSauce: jar('#D63B2C', '#FFF1D8', '#F2B43C'),
  eggBowl: c => { shape(c, 'M-20-8H20C19 10 8 14 0 14C-8 14-19 10-20-8Z', '#5BB7D6'); oval(c, 0, -8, 20, 6, '#FFD257'); },
  oil: bottle('#D9C84A', '#6B8E3A'),
  caramel: bottle('#C97A2B', '#7A4326'),
  pudding: dollop('#F6D79A', '#D9AE62'),
  // World recipes
  salmon: c => { shape(c, 'M-20 4C-18-10 4-14 20-6C20 6 6 12-14 11Z', '#FF8F6B'); shape(c, 'M-12 6C-8-2-4-6 2-9M-3 8C1 1 5-3 11-8M7 7C10 2 13-1 17-4', null, '#FFD0BC', 2); },
  fish: c => { shape(c, 'M-18 6C-18-8 8-14 18-4C18 6 4 12-10 11Z', '#FFFDF6'); shape(c, 'M-10 5C-4 0 4-3 12-3M-6 9C0 5 6 4 12 3', null, '#DDE3E2', 1.8); },
  prawn: c => { c.beginPath(); c.arc(0, 2, 11, 2.6, 6.6); c.strokeStyle = '#FF9A76'; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); shape(c, 'M10 5L18 14L8 13Z', '#E8663F'); shape(c, 'M-6-10L-3-3M2-13L2-5M9-8L4-3', null, '#FFE0D2', 1.8); },
  beef: c => { shape(c, 'M-20 2C-16-10 14-12 20-2C18 8-12 12-20 2Z', '#A84E45'); shape(c, 'M-12 1C-4-4 6-6 14-3M-6 6C0 3 6 2 11 2', null, '#E8B7A8', 1.8); },
  meat: (c, b = 0) => { shape(c, 'M-15 2C-17-10-4-14 6-12C17-11 19 3 13 10C4 15-13 13-15 2Z', mix('#C4685A', '#7A4128', b)); shape(c, 'M-8-5C-3-9 4-9 9-6', null, mix('#F0C0B0', '#B97A55', b), 3); },
  nori: c => { shape(c, 'M-12 12L-8-14L12-11L9 14Z', '#22483A'); shape(c, 'M-7 6L-4-9M1 8L4-9', null, '#38705A', 1.6); },
  tomato: c => { oval(c, 0, 0, 13, 12, '#E8402F'); oval(c, -4, -5, 4, 2.6, '#FF9C8A'); shape(c, 'M-6-10L0-7L6-10L2-12L0-16L-2-12Z', '#3F9E45'); },
  cucumber: c => { oval(c, 0, 0, 13, 9, '#3F8F42'); oval(c, 0, -0.5, 10.5, 7, '#D9F0B4'); [[-4, 0], [3, -2], [2, 3]].forEach(([x, y]) => oval(c, x, y, 1.8, 1, '#A9CF7E')); },
  zucchini: (c, b = 0) => { oval(c, 0, 0, 13, 9, '#4E8F3C'); oval(c, 0, -0.5, 11, 7.2, mix('#F1F3C4', '#D9B45C', b)); },
  eggplant: c => { oval(c, 0, 0, 14, 10, '#5B2E6B'); oval(c, 0, -0.5, 11.5, 7.8, '#F3E6C6'); [[-4, 1], [4, -2], [1, 4]].forEach(([x, y]) => oval(c, x, y, 1.6, 1, '#C9AE7E')); },
  olive: c => { oval(c, 0, 0, 9, 7.5, '#4B3458'); oval(c, -2.5, -2.5, 2.8, 1.8, '#8E739C'); },
  greenOlive: c => { oval(c, 0, 0, 9, 7.5, '#97A83B'); oval(c, 4, 0, 2.6, 2.4, '#D9402F'); },
  feta: c => { shape(c, 'M0-12L16-5L0 3L-16-5Z', '#FFFFFF'); shape(c, 'M-16-5L0 3V14L-16 7Z', '#E3E6E4'); shape(c, 'M16-5L0 3V14L16 7Z', '#F1F3F1'); oval(c, -7, 5, 1.8, 1.4, '#CFD4D1'); },
  halloumi: (c, b = 0) => { box(c, -17, -10, 34, 20, 4, mix('#FFF6DC', '#E9B45A', b)); if (b > 0.3) [-9, 0, 9].forEach(x => line(c, [[x - 3, 7], [x + 3, -7]], 2.4, '#A8692C')); },
  carrot: c => { shape(c, 'M-17 3C-10-6 8-7 17-3C10 6-8 8-17 3Z', '#FF8A34'); shape(c, 'M-9 0L-5 3M0-3L3 1', null, '#D96A1A', 1.6); },
  sprouts: c => { shape(c, 'M-15 7C-6-6 4 8 15-5M-13-3C-3 6 5-9 14 5', null, '#F6F1DA', 3); [[15, -6], [-14, -4], [14, 6]].forEach(([x, y]) => oval(c, x, y, 3.6, 2.8, '#E9D36B')); },
  kimchi: c => { shape(c, 'M-17 6C-20-6-8-13 2-10C13-12 20-3 16 6C6 13-8 12-17 6Z', '#E05A35'); shape(c, 'M-10 4C-5-4 2-6 10-4M-3 8C1 3 7 2 12 3', null, '#FFE1B8', 2.4); },
  cabbage: c => { shape(c, 'M-17 5C-16-10 14-12 17 3C8 11-9 12-17 5Z', '#BFE39A'); shape(c, 'M-9 6C-4-3 2-6 9-6M0 8C3 2 7-1 12-1', null, '#F2FBE2', 2.4); },
  redCabbage: c => { shape(c, 'M-17 5C-16-10 14-12 17 3C8 11-9 12-17 5Z', '#8E3A78'); shape(c, 'M-9 6C-4-3 2-6 9-6M0 8C3 2 7-1 12-1', null, '#E9C6E0', 2.4); },
  beet: block('#B02A5B', '#7E1B40', '#961F4C'),
  bean: c => { shape(c, 'M-10 1C-11-8 1-9 5-6C12-6 12 5 5 7C-2 9-9 8-10 1Z', '#2E2A33'); oval(c, -3, -3, 3, 1.6, '#77707F'); },
  greenBean: c => { shape(c, 'M-19 5C-8-6 8-7 19-3', null, '#4E9E45', 6); shape(c, 'M-14 1C-5-5 5-6 13-4', null, '#8CCB74', 1.6); },
  edamame: c => { oval(c, 0, 0, 8, 6.4, '#8CC656'); oval(c, -2, -2, 2.8, 1.6, '#C8E9A0'); },
  lentils: c => { for (let i = 0; i < 9; i++) oval(c, ((i * 7) % 27) - 13, ((i * 11) % 13) - 6, 4, 2.8, i % 3 ? '#E8823A' : '#C9602A', i); },
  brownLentils: c => { for (let i = 0; i < 9; i++) oval(c, ((i * 7) % 27) - 13, ((i * 11) % 13) - 6, 4, 2.8, i % 3 ? '#8A6238' : '#6B4826', i); },
  chickpea: c => { oval(c, 0, 0, 8.5, 7.6, '#E9C27A'); shape(c, 'M-2-6C1-3 1 1-1 4', null, '#C3954B', 1.6); },
  macaroni: c => { c.beginPath(); c.arc(0, 4, 9, 3.3, 6.1); c.strokeStyle = '#F5D27A'; c.lineWidth = 7; c.stroke(); },
  corn: c => { for (let i = 0; i < 6; i++) oval(c, ((i * 9) % 24) - 11, ((i * 7) % 12) - 6, 4, 3.4, i % 2 ? '#FFD23C' : '#FFC01F', i); },
  potato: block('#F7E3A1', '#D9B962', '#E8CC7C'),
  romaine: c => { shape(c, 'M-16 9C-21-7-4-18 14-13C21-3 7 15-16 9Z', '#7CC04E'); shape(c, 'M-15 8C-5 3 3-4 11-11', null, '#EAF7D2', 3.4); },
  radish: c => { oval(c, 0, 0, 11, 9, '#E0406F'); oval(c, 0, -0.5, 9, 7, '#FFF7FA'); },
  chip: c => { shape(c, 'M-15 8L0-13L16 6C6 10-6 11-15 8Z', '#E0AE62'); [[-3, 1], [4, 3], [1, -5]].forEach(([x, y]) => oval(c, x, y, 2, 1.4, '#B77F36')); },
  halfEgg: c => { oval(c, 0, 0, 15, 11, '#ffffff'); oval(c, 1, 0, 7.5, 6, '#FFB627'); },
  centuryEgg: c => { oval(c, 0, 0, 15, 11, '#4A3A35'); oval(c, 1, 0, 8, 6.4, '#6E8B7C'); oval(c, -5, -5, 3.5, 1.8, '#8A7168'); },
  toast: c => { box(c, -19, -15, 38, 30, 8, '#B9773A'); box(c, -16, -12, 32, 24, 6, '#F0C887'); },
  natto: c => { [[-9, 2], [0, -4], [8, 3], [-2, 5], [5, -6], [-8, -5]].forEach(([x, y]) => oval(c, x, y, 5.4, 4.2, '#C68B3C')); shape(c, 'M-13-3C-4-11 6 4 14-7', null, '#FFF1CC', 1.4); },
  coconut: c => { [[-8, 2, 0.4], [3, -5, -0.5], [8, 4, 0.9], [-3, 6, -0.2]].forEach(([x, y, r]) => at(c, x, y, () => box(c, -7, -2, 14, 4, 2, '#FFFDF4'), { r })); },
  brazilNut: c => { shape(c, 'M-15 4C-10-10 10-12 16 0C8 9-8 11-15 4Z', '#C99A63'); shape(c, 'M-9 1C-3-5 5-6 11-2', null, '#F2DAB4', 3); },
  star: c => { for (let i = 0; i < 8; i++) at(c, 0, 0, () => oval(c, 0, -8, 3, 7, '#8A4A26'), { r: (i * TAU) / 8 }); oval(c, 0, 0, 3, 3, '#C98443'); },
  bone: c => { line(c, [[-10, 4], [10, -4]], 8, '#F6EDDC'); [[-13, 1], [-10, 8], [10, -8], [13, -1]].forEach(([x, y]) => oval(c, x, y, 5.5, 5, '#F6EDDC')); },
  leafWrap: c => { shape(c, 'M-20 4C-10-14 12-14 20 0C10 12-10 13-20 4Z', '#4C9A4A'); shape(c, 'M-17 3C-6-1 6-3 17-1', null, '#A8D88F', 2); },
  barberry: c => { [[-8, 1], [0, -4], [7, 3], [-2, 5]].forEach(([x, y]) => oval(c, x, y, 3.8, 3, '#C3243A')); },
  broth: carton('#FFF3DC', '#C98A3B'),
  soy: bottle('#4A2A1C', '#D9402F'),
  coconutMilk: carton('#F4FAF6', '#7FBF9A'),
  vinegar: bottle('#B5455A', '#5B2E3B'),
};

/** Eyes and a smile. Blinks now and then. */
export function face(c, x, y, s, T, seed = 0) {
  const blink = (T + seed * 1.7) % 3.4 < 0.13;
  at(c, x, y, () => {
    for (const side of [-1, 1]) {
      if (blink) line(c, [[side * 9 - 3, 0], [side * 9 + 3, 0]], 2.4, '#2B2320');
      else { oval(c, side * 9, 0, 3.6, 4.6, '#2B2320'); oval(c, side * 9 + 1.2, -1.6, 1.3, 1.6, '#fff'); }
      oval(c, side * 16, 5.5, 4, 2.4, '#FF6B6B66');
    }
    c.beginPath(); c.arc(0, 3, 5, 0.25, Math.PI - 0.25); c.strokeStyle = '#2B2320'; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke();
  }, { sx: s });
}

const put = (c, name, x, y, sx = 1, r = 0, b = 0) => at(c, x, y, k => items[name](k, b), { sx, r });
const plate = (c, w = 74) => { oval(c, 0, -4, w, 11, '#C9D6DC'); oval(c, 0, -7, w, 11, '#fff'); oval(c, 0, -7, w * 0.72, 7, '#EAF1F4'); };
function bowl(c, color, fill, topping) {
  oval(c, 0, -52, 64, 17, mix(color, '#000000', 0.25));
  oval(c, 0, -50, 58, 14, fill);
  topping();
  shape(c, 'M-64-52C-60-34-28-35 0-35C28-35 60-34 64-52C64-18 36 0 24 0H-24C-36 0-64-18-64-52Z', color);
  shape(c, 'M-54-34C-50-20-42-12-34-8', null, '#ffffff66', 4);
}
function taco(c, x, filling) {
  at(c, x, -6, () => {
    shape(c, 'M-32 0C-32-52 32-52 32 0Z', '#E4C27A');
    filling();
    shape(c, 'M-36 0C-34-42 24-44 28 0Z', '#FFF0CC');
    [[-18, -10], [-4, -22], [8, -9]].forEach(([a, b]) => oval(c, a, b, 3.5, 2.5, '#EBCF95'));
  });
}

// Finished dishes: they stand on y = 0 and are about 150 wide.
export const dishes = {
  'instant-pot-yogurt': (c, T) => {
    shape(c, 'M-40-78H40L36-4C36 2-36 2-36-4Z', '#DDF1F8');
    shape(c, 'M-38-62H38L35-6C34 0-34 0-35-6Z', '#FFFFFF');
    put(c, 'yogurt', 0, -80, 1.7); put(c, 'berry', -8, -98, 0.9); put(c, 'berry', 10, -96, 0.9);
    face(c, 0, -36, 1, T, 1);
  },
  'yogurt-cereal-bowl': (c, T) => {
    bowl(c, '#9B5DE5', '#FFFDF8', () => {
      shape(c, 'M-34-52C-18-62 6-46 28-56', null, '#C08A4A', 7);
      [[-40, -54], [-24, -60], [-8, -57], [30, -60], [44, -53]].forEach(([x, y], i) => put(c, 'cereal', x, y, 1, i));
      put(c, 'almond', 12, -60, 0.95, 0.4); put(c, 'peanut', -30, -48, 0.8, -0.3); put(c, 'almond', 30, -48, 0.8, -0.5);
    });
    face(c, 0, -20, 1, T, 2);
  },
  'power-omelette': (c, T) => {
    plate(c);
    put(c, 'spinach', 34, -24, 1); put(c, 'spinach', -42, -20, 0.9, 2.6);
    shape(c, 'M-56-14C-54-58 40-66 52-14C40-4-44-4-56-14Z', '#FFCF45');
    shape(c, 'M-56-14C-44-6 40-6 52-14C44-22-44-22-56-14Z', '#F0AC2A');
    shape(c, 'M-38-38C-24-48 0-50 14-46', null, '#FFE999', 5);
    put(c, 'avocado', 56, -14, 0.9, 0.2);
    face(c, -4, -30, 1, T, 3);
  },
  'bacon-mushroom-omelette': (c, T) => {
    plate(c);
    put(c, 'bacon', -48, -18, 0.95, -0.35, 0.8); put(c, 'mushroom', 50, -22, 0.9, 0.25, 0.7);
    put(c, 'bacon', -10, -52, 1, -0.15, 0.8); put(c, 'mushroom', 22, -50, 0.8, 0.2, 0.7);
    shape(c, 'M-54-14C-52-54 38-62 50-14C38-4-42-4-54-14Z', '#FFCF45');
    shape(c, 'M-54-14C-42-6 38-6 50-14C42-22-42-22-54-14Z', '#F0AC2A');
    put(c, 'mushroom', 30, -8, 0.6, -0.2, 0.7); put(c, 'bacon', -28, -9, 0.6, 0.1, 0.8);
    face(c, -4, -30, 1, T, 5);
  },
  'smash-burger': (c, T) => {
    plate(c);
    put(c, 'bunBase', 0, -16); put(c, 'pickle', -20, -25, 0.9); put(c, 'pickle', 18, -25, 0.9);
    put(c, 'patty', 0, -33, 1.05, 0, 1);
    shape(c, 'M-38-42H38L26-31L14-39L0-28L-14-39L-27-31Z', '#FFD045');
    shape(c, 'M-37-44C-28-52-18-42-8-47C4-53 16-42 37-47L34-41H-34Z', '#7DBB4A');
    put(c, 'bunTop', 0, -58, 1.08);
    face(c, 0, -60, 0.95, T, 4);
  },
  'bacon-mushroom-burger': (c, T) => {
    plate(c);
    put(c, 'bunBase', 0, -16);
    put(c, 'patty', 0, -32, 1.05, 0, 1);
    shape(c, 'M-38-41H38L26-30L14-38L0-27L-14-38L-27-30Z', '#FFF0B8');
    [-24, 0, 24].forEach((x, i) => put(c, 'mushroom', x, -47, 0.72, (i - 1) * 0.3, 0.7));
    put(c, 'bacon', -19, -57, 1, 0.06, 0.8); put(c, 'bacon', 21, -57, 1, -0.06, 0.8);
    put(c, 'bunTop', 0, -71, 1.08);
    face(c, 0, -73, 0.95, T, 6);
  },
  'crumble-taco-bowl': (c, T) => {
    bowl(c, '#F9844A', '#FBF6E6', () => {
      [[-42, -53], [-30, -58], [-20, -52]].forEach(([x, y]) => put(c, 'crumbles', x, y, 0.95, 0, 0.6));
      put(c, 'redPepper', -4, -58, 0.9); put(c, 'yellowPepper', 4, -51, 0.9, 0.4);
      put(c, 'cheese', 20, -61, 0.8); put(c, 'avocado', 38, -57, 0.9, 0.4); put(c, 'herbs', 6, -66, 0.8); put(c, 'lime', -24, -69, 0.8, 0.5);
    });
    face(c, 0, -20, 1, T, 5);
  },
  'meatballs-noodles': (c, T) => {
    bowl(c, '#2F9FB8', '#D6452F', () => {
      [[-34, -53], [0, -55], [34, -53], [-16, -49], [18, -49]].forEach(([x, y]) => put(c, 'noodles', x, y, 1.05));
      [[-28, -64], [2, -68], [30, -63]].forEach(([x, y]) => put(c, 'meatball', x, y, 1));
      put(c, 'ricotta', -2, -80, 0.75);
    });
    face(c, 0, -20, 1, T, 6);
  },
  'paneer-palak': (c, T) => {
    bowl(c, '#B8743A', '#3E8B45', () => {
      [[-36, -57], [-12, -62], [14, -60], [37, -55], [0, -49]].forEach(([x, y]) => put(c, 'paneer', x, y, 0.85, 0, 0.45));
      shape(c, 'M-44-47C-28-42-16-44-8-43', null, '#ffffffaa', 3);
    });
    face(c, 0, -20, 1, T, 7);
  },
  'paneer-mushroom-tacos': (c, T) => {
    plate(c, 80);
    for (const x of [-32, 36]) taco(c, x, () => {
      put(c, 'paneer', -12, -36, 0.7, 0, 0.7); put(c, 'mushroom', 6, -40, 0.7, 0, 0.5); put(c, 'avocado', 20, -28, 0.6, 0.9); put(c, 'herbs', -22, -26, 0.6);
    });
    face(c, -35, -20, 0.75, T, 8); face(c, 33, -20, 0.75, T, 9);
  },
  'egg-white-wrap': (c, T) => {
    plate(c, 76);
    at(c, 0, -30, () => {
      shape(c, 'M-56-20C-66-20-66 22-56 22H50C62 22 62-20 50-20Z', '#FFF3D6');
      oval(c, 52, 1, 10, 21, '#E7CB93'); oval(c, 53, 1, 7, 16, '#5CA04B'); oval(c, 53, -4, 4, 5, '#E8423F'); oval(c, 54, 7, 4, 5, '#FFF6DD');
      [[-36, -8], [-20, 10], [22, -10], [30, 9]].forEach(([x, y]) => oval(c, x, y, 5, 3, '#EBCF95'));
      shape(c, 'M-24-20C-18-6-18 8-24 22', null, '#E4CE9C', 2.5);
    }, { r: -0.08 });
    face(c, -2, -32, 1, T, 10);
  },
  'tofu-bhurji': (c, T) => {
    bowl(c, '#D9423E', '#E7B23C', () => {
      [[-36, -54], [-14, -60], [10, -58], [32, -54], [-24, -49]].forEach(([x, y], i) => put(c, i % 2 ? 'crumbles' : 'tofuBits', x, y, 1, 0, 0.7));
      put(c, 'greenPepper', -4, -52, 0.8); put(c, 'redPepper', 20, -50, 0.8, 0.4); put(c, 'greenOnion', -6, -66, 0.8); put(c, 'bunTop', 48, -66, 0.55, 0.35);
    });
    face(c, 0, -20, 1, T, 11);
  },
  'cauliflower-rice': (c, T) => {
    bowl(c, '#43AA8B', '#F7E08A', () => {
      [[-38, -53], [-16, -58], [8, -62], [30, -57], [-26, -64], [-4, -70], [18, -50]].forEach(([x, y]) => put(c, 'rice', x, y, 1.1));
      put(c, 'herbs', -4, -82, 0.8); put(c, 'lemon', 40, -64, 0.9, -0.5);
    });
    face(c, 0, -20, 1, T, 12);
  },
  'stuffed-mushrooms': (c, T) => {
    plate(c, 80);
    [[-44, 0.9], [44, 0.9], [0, 1.15]].forEach(([x, s], i) => at(c, x, -10, () => {
      shape(c, 'M-28-22C-26 6 26 6 28-22Z', '#B98555');
      oval(c, 0, -22, 28, 9, '#8E5E38');
      put(c, 'ricotta', 0, -27, 1.15); put(c, 'spinach', -8, -30, 0.45);
      shape(c, 'M-22-27C-14-40 14-40 22-27C16-20 12-26 6-18C2-26-8-26-12-17C-14-25-20-22-22-27Z', '#FFD25A');
      if (i === 2) face(c, 0, -9, 0.75, T, 13);
    }, { sx: s }));
  },
  'chocolate-mousse': (c, T) => {
    shape(c, 'M-6-26H6V-8H-6Z', '#CFE4EC'); oval(c, 0, -5, 30, 6, '#CFE4EC');
    shape(c, 'M-42-92H42C40-40 22-24 0-24C-22-24-40-40-42-92Z', '#DDF1F8');
    shape(c, 'M-39-78H39C36-40 20-28 0-28C-20-28-36-40-39-78Z', '#7A4A33');
    shape(c, 'M-40-78C-40-96-18-94-14-104C-8-118 8-114 8-102C18-98 40-96 40-78C20-70-20-70-40-78Z', '#8D5B4C');
    put(c, 'chocolate', 22, -104, 0.6, 0.5);
    face(c, 0, -58, 1, T, 14);
  },
  'cannoli-dip': (c, T) => {
    bowl(c, '#EF6F8A', '#FFF8E8', () => {
      put(c, 'ricotta', -4, -60, 1.9); shape(c, 'M-34-54C-20-66-6-50 8-62C16-68 26-60 34-56', null, '#C97A2B', 5);
      put(c, 'strawberry', 44, -64, 1.05, 0.4); put(c, 'strawberry', -46, -62, 0.95, -0.4);
    });
    face(c, 0, -20, 1, T, 15);
  },
  'sugar-free-pudding': (c, T) => {
    shape(c, 'M-40-84H40L30-4C28 1-28 1-30-4Z', '#DDF1F8');
    shape(c, 'M-37-70H37L29-7C26-2-26-2-29-7Z', '#F6D79A');
    shape(c, 'M-34-46H34L33-36H-33Z', '#FFFDF6');
    put(c, 'whippedCream', 0, -80, 1.9);
    face(c, 0, -22, 0.9, T, 16);
  },
  'yogurt-bark': (c, T) => {
    plate(c, 78);
    const slab = (x, y, r, s) => at(c, x, y, () => {
      shape(c, 'M-34 10L-28-24L6-30L34-12L28 14L-6 20Z', '#D5DDEA'); shape(c, 'M-34 6L-28-28L6-34L34-16L28 10L-6 16Z', '#FFFEFA');
      put(c, 'berry', -18, -16, 0.8); put(c, 'berry', 20, -14, 0.8); put(c, 'seed', 2, -24, 0.8); put(c, 'strawberry', 16, 4, 0.5); put(c, 'seed', -22, 4, 0.7, 1);
    }, { r, sx: s });
    slab(-34, -30, -0.2, 0.9); slab(38, -28, 0.25, 0.9); slab(2, -36, 0, 1.1);
    face(c, 0, -34, 0.85, T, 17);
  },
  shake: (c, T) => {
    shape(c, 'M12-128L4-60', null, '#EF476F', 7);
    shape(c, 'M-34-100H34L26-4C25 1-25 1-26-4Z', '#DDF1F8');
    shape(c, 'M-32-88H32L25-7C23-2-23-2-25-7Z', '#9A6448');
    put(c, 'whippedCream', -2, -98, 1.7); put(c, 'avocado', 38, -94, 0.85, 0.7);
    face(c, 0, -46, 1, T, 18);
  },
  'dark-chocolate': (c, T) => {
    plate(c, 70);
    at(c, -22, -36, k => items.chocolate(k), { sx: 1.6, r: -0.12 }); at(c, 24, -34, k => items.chocolate(k), { sx: 1.6, r: 0.1 });
    face(c, 24, -34, 0.9, T, 19);
  },
};

// World recipes have no drawing of their own: this builds one from a short
// description (see src/data/worldLooks.js) out of the ingredients above.
const bowlSpots = [[-36, -55], [36, -55], [0, -60], [-18, -61], [19, -61], [-26, -50], [26, -50], [0, -51], [-10, -71], [11, -71]];
const plateSpots = [[-38, -17], [38, -17], [0, -24], [-19, -27], [20, -27], [-28, -12], [27, -12], [0, -12], [-9, -36], [11, -36]];
export function addDish(id, look, seed = 1) {
  const on = look.on ?? 'bowl';
  const spots = on === 'plate' ? plateSpots : bowlSpots;
  const laid = look.top.map((name, i) => [name, ...spots[i % spots.length], i]).sort((a, b) => a[2] - b[2]);
  const topping = c => laid.forEach(([name, x, y, i]) => put(c, name, x, y, look.size ?? 0.95, ((i * 0.9) % 0.7) - 0.35, look.brown ?? 0));
  dishes[id] = (c, T) => {
    if (on === 'plate') {
      plate(c, 80); topping(c);
      // The plate carries the face, so nothing has to be drawn on the food
      shape(c, 'M-34-4C-30 14 30 14 34-4Z', '#ffffff'); face(c, 0, 0, 0.7, T, seed);
    } else if (on === 'glass') {
      shape(c, 'M-40-78H40L36-4C36 2-36 2-36-4Z', '#DDF1F8'); shape(c, 'M-38-66H38L35-6C34 0-34 0-35-6Z', look.fill);
      laid.forEach(([name, x, y, i]) => put(c, name, x * 0.62, y - 16, 0.85, (i % 3) * 0.3 - 0.3)); face(c, 0, -34, 1, T, seed);
    } else {
      bowl(c, look.color, look.fill, () => topping(c)); face(c, 0, -20, 1, T, seed);
    }
  };
}
