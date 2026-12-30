// How each world recipe looks when it's done, for the drawings on the site.
// on: bowl (default), plate or glass   color: the bowl   fill: what's in it
// top: ingredients from src/scripts/cookout/food.js, up to 10
// broth: the colour in the pot while it cooks
export const worldLooks = {
  'miso-salmon-bowl': { color: '#22303C', fill: '#FBF6E6', top: ['edamame', 'avocado', 'salmon', 'cucumber', 'nori', 'rice', 'edamame', 'cucumber', 'salmon'] },
  'dal-makhani': { color: '#B8743A', fill: '#9A5230', broth: '#9A5230', top: ['bean', 'bean', 'whippedCream', 'bean', 'bean', 'bean', 'bean', 'butter', 'herbs'] },
  'black-bean-burrito-bowl': { color: '#2F9FB8', fill: '#FBF6E6', top: ['bean', 'avocado', 'redPepper', 'zucchini', 'yellowPepper', 'bean', 'tomato', 'rice', 'herbs', 'lime'] },
  'greek-horiatiki': { color: '#118AB2', fill: '#DDEFC4', top: ['tomato', 'cucumber', 'feta', 'olive', 'tomato', 'cucumber', 'olive', 'onion', 'feta', 'herbs'] },
  'misir-wot': { color: '#7A4A33', fill: '#D9652B', broth: '#D9652B', top: ['lentils', 'lentils', 'lentils', 'onion', 'lentils', 'lentils', 'lentils', 'lemon', 'herbs'] },
  'kimchi-bibimbap': { color: '#33383F', fill: '#FBF6E6', top: ['spinach', 'carrot', 'mushroom', 'kimchi', 'sprouts', 'zucchini', 'nori', 'spinach', 'yolk'] },
  'moroccan-chickpea-tagine': { color: '#D2622A', fill: '#C8502C', broth: '#C8502C', brown: 0.6, top: ['cauliflower', 'eggplant', 'halloumi', 'greenOlive', 'halloumi', 'halloumi', 'cauliflower', 'greenOlive', 'almond', 'herbs'] },
  'thai-som-tam': { on: 'plate', top: ['cabbage', 'cabbage', 'prawn', 'tomato', 'prawn', 'greenBean', 'peanut', 'chilli', 'prawn', 'lime'] },
  'peruvian-quinoa-soup': { color: '#F2B43C', fill: '#F0D48A', broth: '#F0D48A', top: ['potato', 'corn', 'carrot', 'rice', 'corn', 'rice', 'potato', 'herbs', 'lime'] },
  'sardinian-minestrone': { color: '#43AA8B', fill: '#E0803F', broth: '#E0803F', top: ['cabbage', 'zucchini', 'spinach', 'carrot', 'zucchini', 'tomato', 'cabbage', 'cheese', 'herbs'] },
  'natto-avocado-toast': { on: 'plate', size: 1.15, top: ['toast', 'toast', 'natto', 'avocado', 'natto', 'greenOnion', 'nori'] },
  'acai-smoothie-bowl': { color: '#F4EAD8', fill: '#5E2B63', top: ['strawberry', 'brazilNut', 'coconut', 'strawberry', 'brazilNut', 'seed', 'coconut', 'seed', 'herbs'] },
  'nigerian-egusi-soup': { color: '#8E5A33', fill: '#E2A032', broth: '#E2A032', brown: 0.7, top: ['spinach', 'meat', 'meat', 'spinach', 'seed', 'spinach', 'seed', 'meat'] },
  'lebanese-fattoush': { on: 'plate', top: ['romaine', 'romaine', 'yogurt', 'tomato', 'chip', 'cucumber', 'radish', 'cucumber', 'chip', 'herbs'] },
  'egyptian-koshari': { color: '#D9423E', fill: '#D6603A', top: ['rice', 'brownLentils', 'macaroni', 'chickpea', 'macaroni', 'brownLentils', 'rice', 'chickpea', 'onion', 'onion'] },
  'swedish-gravlax': { on: 'plate', size: 1.1, top: ['salmon', 'salmon', 'salmon', 'cucumber', 'cucumber', 'salmon', 'lemon', 'herbs', 'herbs'] },
  'pakistani-saag': { color: '#B8743A', fill: '#3E7B35', broth: '#3E7B35', top: ['spinach', 'spinach', 'butter', 'chilli', 'ginger', 'spinach', 'spinach'] },
  'spanish-gazpacho': { on: 'glass', fill: '#E4512F', broth: '#E4512F', top: ['cucumber', 'tomato', 'cucumber', 'greenPepper', 'tomato'] },
  'vietnamese-pho': { color: '#118AB2', fill: '#D9A25A', broth: '#D9A25A', top: ['noodles', 'noodles', 'beef', 'beef', 'noodles', 'sprouts', 'greenOnion', 'beef', 'herbs', 'lime'] },
  'turkish-red-lentil-soup': { color: '#118AB2', fill: '#E88A35', broth: '#E88A35', top: ['lemon', 'herbs', 'butter', 'lentils', 'lentils'] },
  'filipino-sinigang': { color: '#43AA8B', fill: '#DDBB7A', broth: '#DDBB7A', brown: 0.6, top: ['meat', 'eggplant', 'meat', 'greenBean', 'tomato', 'spinach', 'radish', 'meat', 'chilli'] },
  'jamaican-callaloo': { on: 'plate', top: ['spinach', 'spinach', 'fish', 'spinach', 'tomato', 'fish', 'onion', 'spinach', 'fish', 'redPepper'] },
  'uzbek-plov': { on: 'plate', brown: 0.8, top: ['rice', 'rice', 'meat', 'carrot', 'meat', 'rice', 'rice', 'barberry', 'garlic', 'herbs'] },
  'polish-borscht': { color: '#F4EAD8', fill: '#A81F52', broth: '#A81F52', top: ['beet', 'beet', 'whippedCream', 'herbs', 'herbs'] },
  'cambodian-fish-amok': { color: '#4C9A4A', fill: '#F0C25A', broth: '#F0C25A', top: ['fish', 'fish', 'coconut', 'redPepper', 'fish', 'leafWrap', 'leafWrap', 'herbs'] },
  'chinese-congee': { color: '#E4EEF2', fill: '#FFF8E6', broth: '#FFF8E6', top: ['centuryEgg', 'centuryEgg', 'greenOnion', 'ginger', 'centuryEgg', 'greenOnion', 'herbs'] },
};
/** For a recipe added later without its own entry. */
export const plainLook = { color: '#F9844A', fill: '#F3D66B', broth: '#F3D66B', top: ['spinach', 'tomato', 'onion', 'herbs', 'carrot', 'spinach'] };
