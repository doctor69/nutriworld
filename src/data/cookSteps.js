// How each recipe step on the meal plan page is acted out.
// One entry per step in mealPlan.js, in the same order; the page build fails if
// the counts differ. When a recipe's steps change, change its entry here too.
//
// v      vessel: pan, bowl, pot, strainer, board, tray, oven, cups
// heat   flames underneath
// has    already in the vessel        add   jumps in   ('egg*3' means three)
// pool   liquid [colour, 0..1 full]   poolTo   what it becomes
// pour   [container, colour]          dust  seasoning colours
// act    stir, whisk, swirl, toss, flip, press, fold, wilt, melt, lid, tilt,
//        chop, grate, boil, chill
// brown  [from, to] how browned       tag   the time or temperature sign
// dish   serve: `add` jumps onto the finished dish
const MILK = '#FFFFFF', EGG = '#FFD257', OIL = '#D9B23A', SAUCE = '#D6452F', COCOA = '#8D5B4C', PUDDING = '#F6D79A', CREAM = '#FFF6E2';
const CUMIN = '#9A6A35', CHILLI = '#D8402B', TURMERIC = '#F0A818', SALT = '#D5DEE4', PEPPER = '#55504C', SWEET = '#C9BFE6';
const PEPPERS = ['redPepper*2', 'yellowPepper*2', 'onion*2', 'greenPepper'];

const source = {
  'instant-pot-yogurt': [
    { v: 'pot', heat: 1, pour: ['milk', MILK], poolTo: [MILK, 0.95], act: 'boil', tag: 'Boil' },
    { v: 'pot', heat: 1, pool: [MILK, 0.95], act: 'stir', tag: '20–30 min' },
    { v: 'pot', pool: [MILK, 0.9], add: ['yogurt*2'], act: 'whisk', tag: '110°F' },
    { v: 'pot', pool: [MILK, 0.9], act: 'lid', tag: '8 hours' },
    { v: 'strainer', pool: [MILK, 0.95], tag: '2–3 hours' },
  ],
  'yogurt-cereal-bowl': [
    { v: 'bowl', add: ['yogurt*4'], dust: [SWEET], act: 'stir', poolTo: [MILK, 0.9] },
    { v: 'bowl', pool: [MILK, 0.95], pour: ['peanutButter', '#C08A4A'], act: 'swirl', swirl: '#C08A4A' },
    { v: 'bowl', pool: ['#F6E7D2', 0.95], add: ['almond*3', 'peanut*2', 'seed*3'] },
    { dish: 'yogurt-cereal-bowl', add: ['cereal*7'], cold: 1 },
  ],
  'power-omelette': [
    { v: 'bowl', add: ['egg*3'], dust: [SALT, PEPPER], act: 'whisk', poolTo: [EGG, 0.85] },
    { v: 'pan', heat: 1, pool: [OIL, 0.5], add: ['butter', 'spinach*6'], act: 'wilt', tag: '60 sec' },
    { v: 'pan', heat: 1, has: ['spinach*4'], pour: ['eggBowl', EGG], poolTo: [EGG, 0.95] },
    { v: 'pan', heat: 1, pool: [EGG, 0.95], add: ['cheese*2'], act: 'fold', tag: '30 sec' },
    { dish: 'power-omelette', add: ['avocado*2'] },
  ],
  'bacon-mushroom-omelette': [
    { v: 'pan', heat: 1, add: ['bacon*2'], act: 'flip', brown: [0, 1], tag: '8–10 min' },
    { v: 'pan', heat: 1, pool: [OIL, 0.5], add: ['butter', 'mushroom*6'], act: 'toss', brown: [0, 1], tag: '5 min' },
    { v: 'pan', heat: 1, has: ['mushroom*5'], pour: ['eggBowl', EGG], poolTo: [EGG, 0.95], dust: [PEPPER], brown: [1, 1] },
    { v: 'pan', heat: 1, pool: [EGG, 0.95], add: ['cheese*2', 'bacon*2'], act: 'fold', brown: [1, 1], tag: '30 sec' },
  ],
  'smash-burger': [
    { v: 'pan', heat: 1, pool: [OIL, 0.7], add: PEPPERS, act: 'toss' },
    { v: 'pan', heat: 1, add: ['patty'], act: 'press', brown: [0, 0.5], tag: '2 min' },
    { v: 'pan', heat: 1, has: ['patty'], add: ['cheese'], act: 'lid', brown: [0.9, 1], tag: '90 sec' },
    { dish: 'smash-burger', add: ['avocado', 'pickle*2', 'redPepper', 'onion'] },
  ],
  'bacon-mushroom-burger': [
    { v: 'pan', heat: 1, add: ['bacon*2'], act: 'flip', brown: [0, 1], tag: '8–10 min' },
    { v: 'pan', heat: 1, pool: [OIL, 0.6], add: ['garlic', 'mushroom*6'], act: 'toss', brown: [0, 1], tag: '5 min' },
    { v: 'pan', heat: 1, add: ['patty'], act: 'press', brown: [0, 0.5], tag: '2 min' },
    { v: 'pan', heat: 1, has: ['patty'], add: ['mushroom*2', 'cheese'], act: 'lid', brown: [0.9, 1], tag: '90 sec' },
    { dish: 'bacon-mushroom-burger', add: ['bacon*2', 'avocado'] },
  ],
  'crumble-taco-bowl': [
    { v: 'pan', heat: 1, pool: [OIL, 0.7], add: PEPPERS, act: 'toss', tag: '4 min' },
    { v: 'pan', heat: 1, has: ['redPepper', 'yellowPepper', 'onion'], add: ['crumbles*5'], dust: [CUMIN, CHILLI], act: 'stir', brown: [0, 1] },
    { v: 'bowl', has: ['rice*6'], add: ['crumbles*4', 'redPepper', 'yellowPepper'], pool: ['#FBF6E6', 0.9] },
    { dish: 'crumble-taco-bowl', add: ['cheese', 'avocado', 'herbs', 'lime'] },
  ],
  'meatballs-noodles': [
    { v: 'pan', heat: 1, add: ['meatball*6'], act: 'toss' },
    { v: 'pan', heat: 1, add: ['noodles*6'], act: 'toss', tag: '2 min' },
    { v: 'pan', heat: 1, pour: ['tomatoSauce', SAUCE], poolTo: [SAUCE, 0.95], add: ['garlic', 'noodles*5'], act: 'stir' },
    { dish: 'meatballs-noodles', add: ['meatball*4', 'ricotta'] },
  ],
  'paneer-palak': [
    { v: 'pan', heat: 1, pool: [OIL, 0.7], add: ['garlic*2', 'ginger'], dust: [CUMIN], act: 'stir', tag: '60 sec' },
    { v: 'pan', heat: 1, add: ['spinach*9'], act: 'wilt', tag: '2 min' },
    { v: 'pan', heat: 1, pool: ['#3E8B45', 0.9], add: ['paneer*6'], act: 'toss', brown: [0, 0.8], tag: '3–4 min' },
    { v: 'pan', heat: 1, pool: ['#3E8B45', 0.9], has: ['paneer*6'], dust: [SALT, TURMERIC, CUMIN], add: ['lemon'], act: 'stir', brown: [0.8, 0.8] },
    { dish: 'paneer-palak', add: ['rice*3', 'cauliflower'] },
  ],
  'paneer-mushroom-tacos': [
    { v: 'bowl', has: ['paneer*6'], dust: [CUMIN, CHILLI, SALT], act: 'toss', brown: [0, 0.35] },
    { v: 'pan', heat: 1, pool: [OIL, 0.7], add: ['mushroom*7'], act: 'toss', brown: [0, 1], tag: '4 min' },
    { v: 'pan', heat: 1, has: ['mushroom*5'], add: ['paneer*4'], act: 'stir', brown: [0.6, 0.9], tag: '3 min' },
    { v: 'pan', heat: 1, add: ['wrap'], act: 'flip', tag: '20 sec a side' },
    { dish: 'paneer-mushroom-tacos', add: ['paneer', 'mushroom', 'avocado', 'lime'] },
  ],
  'egg-white-wrap': [
    { v: 'bowl', add: ['garlic', 'herbs'], dust: [SALT], pool: ['#FFF9E4', 0.9], act: 'whisk' },
    { v: 'pan', heat: 1, pour: ['oil', OIL], poolTo: [OIL, 0.45] },
    { v: 'pan', heat: 1, pour: ['eggBowl', '#FFF9E4'], poolTo: ['#FFF9E4', 0.75], act: 'tilt' },
    { v: 'pan', heat: 1, pool: ['#FFF6DE', 1], act: 'lid', tag: '2–3 min' },
  ],
  'tofu-bhurji': [
    { v: 'pan', heat: 1, pool: [OIL, 0.7], add: PEPPERS, dust: [CUMIN, TURMERIC], act: 'stir' },
    { v: 'pan', heat: 1, has: ['redPepper', 'greenPepper', 'onion'], add: ['tofu', 'tofuBits*3', 'crumbles*3'], act: 'stir' },
    { v: 'pan', heat: 1, has: ['tofuBits*5', 'crumbles*4', 'redPepper', 'greenPepper'], act: 'toss', brown: [0, 1], tag: '5–6 min' },
    { dish: 'tofu-bhurji', add: ['greenOnion', 'herbs', 'lemon', 'bunTop'] },
  ],
  'cauliflower-rice': [
    { v: 'pan', heat: 1, pour: ['oil', OIL], poolTo: [OIL, 0.8], dust: [CUMIN, TURMERIC], tag: '30 sec' },
    { v: 'pan', heat: 1, pool: ['#F3D66B', 0.8], add: ['cauliflower*2', 'rice*7'], act: 'toss', tag: '4–5 min' },
    { dish: 'cauliflower-rice', add: ['lemon', 'herbs*2'] },
  ],
  'stuffed-mushrooms': [
    { v: 'oven', tag: '375°F' },
    { v: 'pan', heat: 1, pool: [OIL, 0.6], add: ['mushroomStem*5', 'garlic', 'butter'], act: 'stir', tag: '3 min' },
    { v: 'bowl', has: ['mushroomStem*3'], add: ['ricotta*3', 'spinach*3'], dust: [SALT, PEPPER], act: 'stir' },
    { v: 'oven', has: ['mushroom*4'], add: ['cheese*3'], act: 'melt', brown: [0.2, 1], tag: '15 min' },
  ],
  'chocolate-mousse': [
    { v: 'bowl', pour: ['cream', CREAM], poolTo: [CREAM, 0.85] },
    { v: 'bowl', pool: [CREAM, 0.85], dust: ['#6B3F2A', SWEET, SALT], poolTo: ['#D9BFA8', 0.85] },
    { v: 'bowl', pool: ['#D9BFA8', 0.85], poolTo: [COCOA, 1], act: 'whisk', tag: '2 min' },
    { v: 'bowl', pool: [COCOA, 1], has: ['whippedCream'], act: 'grate' },
  ],
  'cannoli-dip': [
    { v: 'strainer', has: ['ricotta*4'], tag: '30 min' },
    { v: 'bowl', pool: ['#EFEAF8', 0.7], poolTo: ['#ffffff', 0.7], act: 'whisk', dust: [SWEET] },
    { v: 'bowl', add: ['creamCheese', 'ricotta*3'], dust: [SWEET], act: 'whisk', poolTo: ['#FFFBF0', 0.9] },
    { v: 'bowl', pool: ['#FFFBF0', 0.9], add: ['mascarpone*2'], pour: ['caramel', '#C97A2B'], act: 'swirl', swirl: '#C97A2B' },
    { v: 'bowl', pool: ['#FFF3DA', 0.95], has: ['strawberry*2'], act: 'chill', tag: 'Chill 30 min' },
  ],
  'sugar-free-pudding': [
    { v: 'bowl', pour: ['almondMilk', '#F7EEDD'], dust: [PUDDING], poolTo: [PUDDING, 0.85], act: 'whisk' },
    { v: 'bowl', pool: [PUDDING, 0.8], add: ['creamCheese*2'], dust: [SWEET], act: 'whisk' },
    { v: 'bowl', pour: ['cream', CREAM], dust: [SWEET], poolTo: ['#FFFDF6', 0.95], act: 'whisk' },
    { v: 'cups', act: 'chill', tag: 'Chill 1 hour' },
  ],
  'yogurt-bark': [
    { v: 'tray', add: ['yogurt*5'], act: 'stir', tool: 'spatula', poolTo: ['#EFF4F6', 0.95] },
    { v: 'tray', pool: ['#EFF4F6', 0.95], dust: [SWEET], add: ['berry*5', 'strawberry', 'seed*4'] },
    { v: 'tray', pool: ['#EFF4F6', 0.95], has: ['berry*5', 'strawberry', 'seed*4'], act: 'chill', tag: 'Freeze 2 hours' },
  ],
};

const spread = list => list?.flatMap(entry => {
  const [name, n = 1] = entry.split('*');
  return Array(Number(n)).fill(name);
});

export const cookSteps = Object.fromEntries(
  Object.entries(source).map(([id, steps]) => [id, steps.map(s => ({ ...s, has: spread(s.has), add: spread(s.add) }))])
);
