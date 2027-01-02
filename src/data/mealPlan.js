// 7-day vegetarian (with eggs and dairy), high-protein, low-carb meal plan.
// Every total on the page is computed from `foods`, so correct a number here
// and the recipes, meals and day totals all follow.

// Per unit: kcal, protein (g), net carbs (g). `label(q)` names the amount used.
const foods = {
  yogurt: { kcal: 150, protein: 11, carbs: 9, label: () => 'Homemade yogurt, ¾ cup' },
  cereal: { kcal: 140, protein: 13, carbs: 5, label: () => 'High-protein cocoa cereal (such as Magic Spoon), 1 cup' },
  peanutButter: { kcal: 95, protein: 4, carbs: 2, label: q => `Peanut butter, ${q} level tbsp` },
  nuts: { kcal: 85, protein: 3, carbs: 2, label: q => (q === 2 ? 'Nuts or pumpkin seeds, 1 oz (small handful)' : 'Nuts or pumpkin seeds, ½ oz (small palmful)') },
  shake: { kcal: 180, protein: 30, carbs: 3, label: () => 'Chocolate protein powder, 1 scoop (40 g), in 1 cup unsweetened almond milk' },
  avocado: { kcal: 120, protein: 1.5, carbs: 2, label: () => 'Avocado, half' },
  meatballs: { kcal: 70, protein: 4, carbs: 2, label: q => `Plant-based meatballs (such as Impossible), ${q}` },
  patty: { kcal: 240, protein: 19, carbs: 6, label: () => 'Plant-based burger patty (such as Impossible), 1' },
  bun: { kcal: 60, protein: 10, carbs: 1, label: () => "Keto burger bun (such as Nature's Own), 1" },
  nuggets: { kcal: 230, protein: 12, carbs: 19, label: () => 'Plant-based spicy nuggets (such as Impossible), 5' },
  crumbles: { kcal: 80, protein: 12, carbs: 1, label: q => `Veggie crumbles (such as MorningStar), ${q === 2 ? '1 cup' : '½ cup'}` },
  egg: { kcal: 70, protein: 6.3, carbs: 0.4, label: q => `${q} egg${q > 1 ? 's' : ''}` },
  eggWhite: { kcal: 17, protein: 3.6, carbs: 0.2, label: q => `${q} egg whites` },
  cheese: { kcal: 115, protein: 8, carbs: 0, label: () => 'Gruyère or Swiss, 1 oz' },
  butter: { kcal: 35, protein: 0, carbs: 0, label: () => 'Butter, 1 tsp' },
  oil: { kcal: 120, protein: 0, carbs: 0, label: q => `Olive or avocado oil, ${q === 0.5 ? '½' : q} tbsp` },
  peppers: { kcal: 40, protein: 1, carbs: 7, label: () => 'Peppers and onions, 1 cup' },
  spinach: { kcal: 10, protein: 1, carbs: 0.5, label: q => (q === 2 ? 'Spinach, 2 big handfuls' : 'Spinach, 1 big handful') },
  mushrooms: { kcal: 20, protein: 2, carbs: 2, label: q => (q === 2 ? 'Mushrooms, 6 large' : 'Mushrooms, 1 cup') },
  veggieBacon: { kcal: 50, protein: 2, carbs: 2, label: () => 'Veggie bacon (plant-based), 2 strips' },
  cauliflower: { kcal: 25, protein: 2, carbs: 3, label: () => 'Cauliflower rice, 1 cup' },
  paneer: { kcal: 150, protein: 9, carbs: 1.5, label: q => `Paneer, ${50 * q} g` },
  tofu: { kcal: 140, protein: 15, carbs: 2, label: () => 'Extra-firm tofu, ⅓ block (150 g)' },
  wrap: { kcal: 25, protein: 5.5, carbs: 0.5, label: q => `Egg white wraps, ${q}` },
  noodles: { kcal: 10, protein: 0, carbs: 2, label: () => 'Shirataki noodles (such as Miracle Noodle), 1 pack' },
  ricotta: { kcal: 100, protein: 5, carbs: 4, label: q => `Ricotta, ${q === 2 ? '½' : '¼'} cup` },
  tomato: { kcal: 40, protein: 1, carbs: 6, label: () => 'Tomato sauce, no sugar added, ½ cup' },
  mousse: { kcal: 165, protein: 2, carbs: 3, label: () => 'Chocolate mousse, 1 serving' },
  cannoliDip: { kcal: 140, protein: 4, carbs: 4, label: () => 'Cannoli dip, ¼ cup' },
  pudding: { kcal: 150, protein: 2, carbs: 4, label: () => 'Sugar-free pudding, ⅓ cup' },
  yogurtBark: { kcal: 162, protein: 9, carbs: 10, label: () => 'Frozen yogurt bark, 1 serving' },
  chocolate: { kcal: 80, protein: 1.5, carbs: 4, label: () => '85% dark chocolate, 2 small squares' },
  tortilla: { kcal: 60, protein: 5, carbs: 0, label: q => `Zero net carb tortillas, ${q}` },
  angelHair: { kcal: 12, protein: 0, carbs: 2.5, label: () => 'Shirataki angel hair, 1 pack' },
  edamame: { kcal: 140, protein: 13, carbs: 5, label: () => 'Dry-roasted edamame, ⅓ cup (30 g)' },
  nutBar: { kcal: 130, protein: 5, carbs: 2, label: () => 'Low-sugar caramel nut bar, 1' },
  proteinChips: { kcal: 140, protein: 19, carbs: 4, label: () => 'Protein tortilla chips, 1 small bag (1.1 oz)' },
  deliSlices: { kcal: 100, protein: 13, carbs: 3, label: () => 'Plant-based deli slices, 5' },
  cucumber: { kcal: 10, protein: 0, carbs: 2, label: () => 'Cucumber or dill pickles, a handful' },
  proteinCookie: { kcal: 100, protein: 5, carbs: 1, label: () => 'Strawberry protein cookie, 1' },
  miniWafels: { kcal: 68, protein: 1, carbs: 6, label: () => 'Low-sugar mini caramel wafels, 2' },
  clusters: { kcal: 80, protein: 2, carbs: 2.5, label: () => 'Coconut clusters, ¼ cup' },
  spirit: { kcal: 97, protein: 0, carbs: 0, label: () => 'Whiskey or another plain 80-proof spirit, 1.5 oz, with soda water' },
  dryWine: { kcal: 123, protein: 0, carbs: 4, label: () => 'Dry red or white wine, 5 oz' },
  stout: { kcal: 126, protein: 1, carbs: 10, label: () => 'Light stout (such as Guinness Draught), 12 oz' },
};

const total = items =>
  items.reduce(
    (t, [key, q]) => ({
      kcal: t.kcal + foods[key].kcal * q,
      protein: t.protein + foods[key].protein * q,
      carbs: t.carbs + foods[key].carbs * q,
    }),
    { kcal: 0, protein: 0, carbs: 0 }
  );

const rounded = t => ({
  kcal: Math.round(t.kcal / 10) * 10,
  protein: Math.round(t.protein),
  carbs: Math.round(t.carbs),
});

const labels = items => items.map(([key, q]) => foods[key].label(q));

const yogurtBowl = [['yogurt', 1], ['cereal', 1], ['peanutButter', 1], ['nuts', 1]];
const omelette = [['egg', 3], ['spinach', 1], ['cheese', 1], ['butter', 1], ['avocado', 1]];
const burger = [['patty', 1], ['cheese', 1], ['bun', 1], ['avocado', 1], ['peppers', 1], ['oil', 1]];
const baconOmelette = [['egg', 3], ['mushrooms', 1], ['veggieBacon', 1], ['cheese', 1], ['butter', 1]];
const baconBurger = [['patty', 1], ['mushrooms', 1], ['veggieBacon', 1], ['cheese', 1], ['bun', 1], ['oil', 0.5], ['avocado', 1]];
const tacoBowl = [['crumbles', 2], ['peppers', 1], ['cauliflower', 1], ['oil', 1], ['avocado', 1], ['cheese', 1]];
const meatballNoodles = [['meatballs', 6], ['noodles', 1], ['tomato', 1], ['ricotta', 1], ['oil', 0.5]];
const palak = [['paneer', 3], ['spinach', 2], ['oil', 0.5], ['cauliflower', 1]];
const paneerTacos = [['paneer', 2], ['mushrooms', 1], ['oil', 1], ['wrap', 2], ['avocado', 1]];
const bhurji = [['tofu', 1], ['crumbles', 1], ['peppers', 1], ['oil', 1], ['bun', 1]];

// `items` drives the nutrition. `ingredients` replaces the generated list where
// the recipe is a batch or a component; `extras` are seasonings and toppings.
const recipeSource = [
  {
    id: 'instant-pot-yogurt', name: 'Instant Pot Yogurt, High Protein', emoji: '🥛', type: 'Batch', time: 'Mostly hands-off', color: '#118AB2',
    items: [['yogurt', 1]], servingNote: 'per ¾ cup',
    ingredients: ['½ gallon 2% milk (half whole, half 2% also works)', '2 tbsp plain yogurt with live cultures'],
    steps: [
      'Pour the milk into the pot. Press Yogurt until it shows Boil and let it finish heating.',
      'Switch to Sauté on Low for 20–30 minutes. Stir and scrape the bottom often, because milk burns easily.',
      'Cool to about 110°F, comfortably warm, then whisk in the plain yogurt.',
      'Ferment on the Yogurt setting for 8 hours, or up to 24 hours for less lactose, then chill.',
      'Strain through a cloth for 2–3 hours.',
    ],
    tip: 'Skip the heavy cream: 1 cup adds about 800 calories to the batch. The nutrition here is an estimate, because it depends on how far you reduce and strain the yogurt.',
  },
  {
    id: 'yogurt-cereal-bowl', name: 'Yogurt and Crunchy Cereal Bowl', emoji: '🥣', type: 'First meal', time: '3 min', color: '#9B5DE5',
    items: yogurtBowl, extras: ['Monk fruit, to taste'],
    steps: [
      'Spoon the yogurt into a bowl and stir in monk fruit if you want it sweeter.',
      'Swirl in the peanut butter.',
      'Add the nuts or pumpkin seeds.',
      'Top with the cereal just before eating so it stays crunchy.',
    ],
    tip: 'The peanut butter and nuts together make one full nut portion for the day.',
  },
  {
    id: 'power-omelette', name: 'Power Omelette', emoji: '🍳', type: 'First meal', time: '8 min', color: '#FF8C42',
    items: omelette, extras: ['Salt and pepper'],
    steps: [
      'Whisk the eggs with salt and pepper.',
      'Melt the butter over medium heat and wilt the spinach for 60 seconds.',
      'Pour in the eggs and let the edges set.',
      'Add the cheese on one half, fold, and cook 30 seconds more, until the eggs are set.',
      'Serve with the avocado.',
    ],
  },
  {
    id: 'bacon-mushroom-omelette', name: 'Veggie Bacon Mushroom Omelette', emoji: '🥓', type: 'First meal', time: '20 min', color: '#F9844A',
    items: baconOmelette, extras: ['Pepper'],
    steps: [
      'Cook the veggie bacon in a nonstick pan on medium-low for 8–10 minutes, turning, until crisp. Chop it.',
      'Slice the mushrooms and fry them in the butter on medium-high for about 5 minutes, until browned and dry.',
      'Beat the eggs with pepper, pour them in and let the edges set.',
      'Add the cheese and bacon on one half, fold, and cook 30 seconds more, until the eggs are set.',
    ],
    tip: 'Go easy on salt, because the bacon and cheese have plenty. Veggie bacon can contain egg, milk, wheat and soy, so check the label.',
  },
  {
    id: 'smash-burger', name: 'Plant-Based Smash Burger', emoji: '🍔', type: 'Dinner', time: '10 min', color: '#EF476F',
    items: burger, extras: ['Mustard and dill pickles'],
    steps: [
      'Heat a heavy pan on high and fry the peppers and onions in the oil, then set aside.',
      'Put the patty in the hot pan and press it flat right away. Leave it for 2 minutes.',
      'Flip, lay the cheese on top and cover for 90 seconds, or until cooked as the pack says.',
      'Serve on the toasted bun with avocado, mustard and pickles, and the peppers and onions on the side.',
    ],
    tip: "Not part of the 7-day week. Swap it for Monday's burger.",
  },
  {
    id: 'bacon-mushroom-burger', name: 'Veggie Bacon Mushroom Swiss Burger', emoji: '🍔', type: 'Dinner', time: '20 min', color: '#8D5B4C',
    items: baconBurger, extras: ['Garlic', 'Mustard'],
    steps: [
      'Cook the veggie bacon in a nonstick pan on medium-low for 8–10 minutes, turning, until crisp. Set it aside.',
      'Slice the mushrooms and brown them in the oil with garlic on medium-high for about 5 minutes. Set them aside.',
      'Press the patty flat in the hot pan and leave it for 2 minutes.',
      'Flip, top with the mushrooms and cheese, and cover for 90 seconds, or until cooked as the pack says.',
      'Serve on the toasted bun with the bacon, avocado and mustard.',
    ],
    tip: 'Veggie bacon is here for the flavour: 2 strips have only about 2 g of protein.',
  },
  {
    id: 'crumble-taco-bowl', name: 'Crumble Taco Bowl', emoji: '🌮', type: 'Dinner', time: '12 min', color: '#F9844A',
    items: tacoBowl, extras: ['Cumin, chilli and garlic', 'Cilantro, lime and hot sauce'],
    steps: [
      'Fry the peppers and onions in the oil for 4 minutes.',
      'Add the crumbles from frozen with cumin, chilli and garlic. Cook until browned.',
      'Spoon over hot cauliflower rice.',
      'Top with cheese, avocado, cilantro, lime and hot sauce.',
    ],
  },
  {
    id: 'meatballs-noodles', name: 'Meatballs and Noodles', emoji: '🍝', type: 'Dinner', time: '15 min', color: '#EF476F',
    items: meatballNoodles, extras: ['Garlic'],
    steps: [
      'Heat the meatballs as the bag says.',
      'Drain and rinse the noodles, then dry-fry them for 2 minutes so they lose the water.',
      'Warm the tomato sauce with garlic and the oil, then stir in the noodles.',
      'Add the meatballs and a scoop of ricotta.',
    ],
  },
  {
    id: 'paneer-palak', name: 'Paneer Palak', emoji: '🥬', type: 'Dinner', time: '15 min', color: '#27AE60',
    items: palak, extras: ['Cumin seeds, garlic and ginger', 'Turmeric, garam masala, salt and lemon'],
    steps: [
      'Heat the oil and cook the cumin seeds, garlic and ginger for 60 seconds.',
      'Wilt the spinach for 2 minutes.',
      'Add the cubed paneer and cook 3–4 minutes until the edges are golden.',
      'Season with salt, turmeric and garam masala, then finish with lemon.',
      'Serve over the cauliflower rice.',
    ],
  },
  {
    id: 'paneer-mushroom-tacos', name: 'Paneer Mushroom Tacos', emoji: '🍄', type: 'Dinner', time: '12 min', color: '#43AA8B',
    items: paneerTacos, extras: ['Cumin, coriander, chilli powder and salt', 'Lime'],
    steps: [
      'Toss the cubed paneer with cumin, coriander, chilli powder and salt.',
      'Fry the mushrooms in the oil on high for 4 minutes until golden.',
      'Add the paneer and cook 3 minutes.',
      'Warm the wraps in a dry pan for about 20 seconds a side.',
      'Fill, then top with avocado and lime.',
    ],
    tip: 'Low-carb tortillas or the homemade wraps below work too.',
  },
  {
    id: 'egg-white-wrap', name: 'Homemade Egg White Wrap', emoji: '🌯', type: 'Wrap', time: '5 min', color: '#118AB2',
    items: [['eggWhite', 3]], extras: ['Pinch of salt', 'Garlic and herbs, optional', 'A little oil for the pan'],
    steps: [
      'Whisk the egg whites with the salt, plus garlic and herbs if you like.',
      'Wipe a nonstick pan with a little oil and warm it on medium-low.',
      'Pour in the whites and tilt the pan so they spread thin.',
      'Cover for 2–3 minutes until set, loosen the edges and slide it out. No need to flip.',
    ],
    tip: 'One wrap has about the same protein as 2 store-bought egg white wraps. Carton egg whites save wasting the yolks.',
  },
  {
    id: 'tofu-bhurji', name: 'Tofu and Crumble Bhurji', emoji: '🍛', type: 'Dinner', time: '12 min', color: '#FF8C42',
    items: bhurji, extras: ['Cumin, turmeric and green chilli', 'Green onion, cilantro and lemon'],
    steps: [
      'Fry the peppers and onions in the oil with cumin, turmeric and green chilli.',
      'Press the tofu, then crumble it in with the veggie crumbles.',
      'Cook 5–6 minutes until dry and lightly browned.',
      'Finish with green onion, cilantro and lemon. Eat with the toasted bun.',
    ],
  },
  {
    id: 'cauliflower-rice', name: 'Cauliflower Rice, Nepali Style', emoji: '🍚', type: 'Side', time: '10 min', color: '#F9844A',
    items: [['cauliflower', 1], ['oil', 0.5]], extras: ['Cumin seeds, mustard seeds and turmeric', 'Salt, lemon and cilantro'],
    steps: [
      'Heat the oil and toast the cumin seeds, mustard seeds and turmeric for 30 seconds.',
      'Add the cauliflower and stir-fry on high for 4–5 minutes.',
      'Finish with salt, lemon and cilantro.',
    ],
  },
  {
    id: 'stuffed-mushrooms', name: 'Gruyère Stuffed Mushrooms', emoji: '🧀', type: 'Side', time: '20 min', color: '#9B5DE5',
    items: [['mushrooms', 2], ['ricotta', 1], ['cheese', 1], ['spinach', 1], ['butter', 1]], extras: ['Garlic, salt and pepper'],
    steps: [
      'Heat the oven to 375°F and pull the stems from the mushrooms.',
      'Chop the stems and fry with garlic in the butter for 3 minutes.',
      'Mix with the ricotta, spinach, salt and pepper.',
      'Fill the caps, top with the cheese, and bake for 15 minutes.',
    ],
    tip: 'Not part of the week above. Use it in place of the avocado and cheese on a paneer day.',
  },
  {
    id: 'chocolate-mousse', name: 'Chocolate Mousse', emoji: '🍫', type: 'Sweet', time: '5 min', color: '#8D5B4C',
    items: [['mousse', 1]],
    ingredients: ['3 tbsp heavy cream', '1 tbsp unsweetened cocoa', 'Monk fruit, to taste', 'Pinch of salt', 'A little dark chocolate, grated'],
    steps: [
      'Pour the cream into a cold bowl.',
      'Add the cocoa, monk fruit and salt.',
      'Whisk to soft peaks, about 2 minutes. Cardamom is good here.',
      'Grate a little dark chocolate on top.',
    ],
  },
  {
    id: 'cannoli-dip', name: 'Cannoli Dip', emoji: '🍓', type: 'Sweet', time: '10 min, plus chilling', color: '#EF476F',
    items: [['cannoliDip', 1]], servingNote: 'per ¼ cup · makes 6',
    ingredients: ['1 cup ricotta', '¼ cup (2 oz) mascarpone', '2 oz cream cheese, softened', '2 tbsp monk fruit sweetener', '2 tbsp sugar-free caramel syrup (such as DaVinci)'],
    steps: [
      'Drain the ricotta in a cloth or fine strainer for 30 minutes, so the dip is thick.',
      "Grind the sweetener to a powder so it isn't gritty.",
      'Beat the cream cheese smooth, then beat in the ricotta and sweetener.',
      'Fold in the mascarpone gently and swirl in the caramel syrup.',
      'Chill for 30 minutes.',
    ],
    tip: 'Good with strawberries. Keeps for 3 days in the fridge. Regular caramel syrup adds about 20 calories and 4 g of carbs a serving.',
  },
  {
    id: 'sugar-free-pudding', name: 'Sugar-Free Vanilla Cream Cheese Pudding', emoji: '🍮', type: 'Sweet', time: '10 min, plus chilling', color: '#8D5B4C',
    items: [['pudding', 1]], servingNote: 'per ⅓ cup · makes about 12',
    ingredients: ['1 small box sugar-free vanilla instant pudding', '1½ cups cold unsweetened almond milk', '8 oz block cream cheese, softened', '1 cup heavy cream', 'Monk fruit sweetener, to taste'],
    steps: [
      'Whisk the pudding mix into the almond milk.',
      'Beat the cream cheese smooth with half the sweetener, then beat in the pudding.',
      'Whip the cream with the rest of the sweetener to soft peaks. Fold it in or layer it on top.',
      'Chill for 1 hour, then serve ⅓ cup at a time.',
    ],
    tip: 'Use less milk than the box says, because instant pudding sets poorly in almond milk. Keeps for 3 days in the fridge, so halve everything if you are making it for one.',
  },
  {
    id: 'yogurt-bark', name: 'Frozen Yogurt Bark', emoji: '🫐', type: 'Sweet', time: '5 min, plus freezing', color: '#9B5DE5',
    items: [['yogurtBark', 1]],
    ingredients: ['½ cup strained yogurt', 'Monk fruit, to taste', '¼ cup berries', '¼ oz pumpkin seeds'],
    steps: [
      'Line a small tray with parchment and spread the yogurt thin.',
      'Sweeten with monk fruit, then scatter the berries and seeds on top.',
      'Freeze for 2 hours and break into pieces.',
    ],
    tip: 'Not part of the week above. Swap it for any other sweet.',
  },
];

export const planRecipes = recipeSource.map(({ items, extras = [], ingredients, ...r }) => ({
  servingNote: 'per serving',
  ...r,
  ingredients: ingredients ?? [...labels(items), ...extras],
  nutrition: rounded(total(items)),
}));

// A meal's `recipe` is the id of the recipe card it links to.
const meal = (slot, name, items, recipe) => ({ slot, name, items, recipe });
const first = (...a) => meal('First meal', ...a);
const dinner = (...a) => meal('Dinner', ...a);
const shakeAvocado = meal('Snack', 'Chocolate protein shake with avocado', [['shake', 1], ['avocado', 1]]);
const shakeNuts = meal('Snack', 'Chocolate protein shake and nuts', [['shake', 1], ['nuts', 2]]);
const mousse = meal('Sweet', 'Chocolate mousse', [['mousse', 1]], 'chocolate-mousse');
const cannoliDip = meal('Sweet', 'Cannoli dip', [['cannoliDip', 1]], 'cannoli-dip');
const pudding = meal('Sweet', 'Sugar-free pudding', [['pudding', 1]], 'sugar-free-pudding');
const darkChocolate = meal('Sweet', 'Dark chocolate', [['chocolate', 1]]);

const daySource = [
  ['Monday', [first('Yogurt bowl and 3 meatballs', [...yogurtBowl, ['meatballs', 3]], 'yogurt-cereal-bowl'), shakeAvocado, dinner('Veggie bacon mushroom Swiss burger', baconBurger, 'bacon-mushroom-burger'), mousse]],
  ['Tuesday', [first('Omelette and peanut butter toast', [...omelette, ['bun', 1], ['peanutButter', 2]], 'power-omelette'), shakeAvocado, dinner('Meatballs and noodles, extra ricotta', meatballNoodles.map(([k, q]) => [k, k === 'ricotta' ? 2 : q]), 'meatballs-noodles'), darkChocolate]],
  ['Wednesday', [first('Yogurt bowl and 5 spicy nuggets', [...yogurtBowl, ['nuggets', 1]], 'yogurt-cereal-bowl'), shakeAvocado, dinner('Crumble taco bowl with a fried egg', [...tacoBowl, ['egg', 1]], 'crumble-taco-bowl'), mousse]],
  ['Thursday', [first('Veggie bacon mushroom omelette on a keto bun', [...baconOmelette, ['bun', 1]], 'bacon-mushroom-omelette'), shakeNuts, dinner('Paneer palak with plain yogurt', [...palak, ['yogurt', 1]], 'paneer-palak'), cannoliDip]],
  ['Friday', [first('Yogurt bowl and 3 meatballs', [...yogurtBowl, ['meatballs', 3]], 'yogurt-cereal-bowl'), shakeAvocado, dinner('Crumble tacos and cauliflower rice', [...tacoBowl, ['wrap', 2]], 'crumble-taco-bowl'), mousse]],
  ['Saturday', [first('Omelette on a keto bun', [...omelette, ['bun', 1]], 'power-omelette'), shakeNuts, dinner('Paneer mushroom tacos with cheese', [...paneerTacos, ['cheese', 1]], 'paneer-mushroom-tacos'), darkChocolate]],
  ['Sunday', [first('Yogurt bowl, 2 eggs and avocado', [...yogurtBowl, ['egg', 2], ['butter', 1], ['avocado', 1]], 'yogurt-cereal-bowl'), shakeAvocado, dinner('Tofu and crumble bhurji, cheese toast', [...bhurji, ['cheese', 1]], 'tofu-bhurji'), pudding]],
];

// Optional swaps: every day has one for the snack and one for the sweet, and most
// have one more. Each replaces the meal in `slot`; the plan's own totals and the
// main shopping list leave them out. `recipe` links to a recipe card.
// Saturday's sweet can also be one drink. Keep the cookie ahead of the drinks:
// the pantry's swap command takes the first alternate for a slot.
const oneDrink = 'Choose one drink, have it with dinner and not on an empty stomach, and keep to one or two a week, because alcohol slows fat loss and muscle recovery. Skip it if you are under 21, pregnant, driving later or taking medicine that does not mix with alcohol.';
const alternates = {
  Monday: [
    {
      slot: 'Dinner', name: 'Veggie bacon mushroom Swiss wraps',
      items: [['tortilla', 2], ['crumbles', 2], ['mushrooms', 1], ['veggieBacon', 1], ['cheese', 1], ['oil', 0.5], ['avocado', 1]],
      how: 'Crisp the bacon. Brown the crumbles and mushrooms in the oil, then fill the tortillas with them, the bacon, cheese and avocado.',
    },
    {
      slot: 'Snack', name: 'Chocolate protein shake and protein chips',
      items: [['shake', 1], ['proteinChips', 1]],
      how: "A crunchy, salty snack in place of the avocado. Stop at one small bag.",
    },
    {
      slot: 'Sweet', name: 'Sugar-free pudding', recipe: 'sugar-free-pudding',
      items: [['pudding', 1]],
      how: "Spoon it into ⅓ cup portions when you make it, because it is hard to judge from the bowl.",
    },
  ],
  Tuesday: [
    {
      slot: 'Dinner', name: 'Angel hair with crumble tomato sauce',
      items: [['angelHair', 1], ['crumbles', 2], ['tomato', 1], ['ricotta', 2], ['cheese', 1], ['oil', 1]],
      how: 'Rinse the angel hair and dry-fry it for 2 minutes. Brown the crumbles in the oil with garlic, add the tomato sauce, and top with the ricotta and cheese.',
    },
    {
      slot: 'Snack', name: 'Chocolate protein shake and 2 boiled eggs',
      items: [['shake', 1], ['egg', 2]],
      how: "Eggs in place of the avocado. Boil them ahead and add salt, pepper or hot sauce.",
    },
    {
      slot: 'Sweet', name: '2 mini caramel wafels',
      items: [['miniWafels', 1]],
      how: "Take out two and put the pack away.",
    },
  ],
  Wednesday: [
    {
      slot: 'Snack', name: 'Chocolate protein shake and roasted edamame',
      items: [['shake', 1], ['edamame', 1]],
      how: 'Edamame takes the place of the avocado. Measure it into a bowl.',
    },
    {
      slot: 'Sweet', name: 'Caramel nut bar',
      items: [['nutBar', 1]],
      how: "Check the label for gelatin or collagen, which are not vegetarian.",
    },
  ],
  Thursday: [
    {
      slot: 'Sweet', name: 'Caramel nut bar',
      items: [['nutBar', 1]],
      how: "This is the day's one sweet. A protein cookie of about 100 kcal works too. Check the label for gelatin or collagen, which are not vegetarian.",
    },
    {
      slot: 'Snack', name: 'Chocolate protein shake and deli snack plate',
      items: [['shake', 1], ['deliSlices', 1], ['cheese', 1], ['cucumber', 1]],
      how: "The plate takes the place of the nuts. For a lighter one, skip the cheese and dip the slices in mustard.",
    },
  ],
  Friday: [
    {
      slot: 'Dinner', name: 'Crumble tacos in zero net carb tortillas',
      items: [...tacoBowl, ['tortilla', 2]],
      how: 'Make the taco filling as usual and use the tortillas in place of the egg white wraps.',
    },
    {
      slot: 'Snack', name: 'Chocolate protein shake and roasted edamame',
      items: [['shake', 1], ['edamame', 1]],
      how: "Edamame takes the place of the avocado. Measure it into a bowl.",
    },
    {
      slot: 'Sweet', name: 'Frozen yogurt bark', recipe: 'yogurt-bark',
      items: [['yogurtBark', 1]],
      how: "It has more protein than the mousse, but more carbs too. Freeze it 2 hours ahead.",
    },
  ],
  Saturday: [
    {
      slot: 'Dinner', name: 'Angel hair with paneer and mushrooms',
      items: [['angelHair', 1], ['paneer', 2], ['mushrooms', 1], ['spinach', 2], ['oil', 1], ['cheese', 1], ['avocado', 1]],
      how: 'Rinse the angel hair and dry-fry it for 2 minutes. Fry the paneer and mushrooms in the oil with garlic and chilli, wilt the spinach, then toss it all together. Cheese on top, avocado on the side.',
    },
    {
      slot: 'Snack', name: 'Chocolate protein shake and deli snack plate',
      items: [['shake', 1], ['deliSlices', 1], ['cheese', 1], ['cucumber', 1]],
      how: "The plate takes the place of the nuts. Dill pickles make it saltier, cucumber keeps it fresh.",
    },
    {
      slot: 'Sweet', name: 'Strawberry protein cookie',
      items: [['proteinCookie', 1]],
      how: "One cookie is the sweet for the day. Check the label for gelatin or collagen.",
    },
    {
      slot: 'Sweet', name: 'Optional drink: whiskey and soda water',
      items: [['spirit', 1]],
      how: `The lowest in carbs, as long as the mixer is soda water and not juice, tonic or regular soda. ${oneDrink}`,
    },
    {
      slot: 'Sweet', name: 'Optional drink: a glass of dry wine',
      items: [['dryWine', 1]],
      how: `Measure the 5 oz once, because most glasses hold more. Strict vegetarians should check the maker, since some wines are cleared with gelatin or fish products. ${oneDrink}`,
    },
    {
      slot: 'Sweet', name: 'Optional drink: a light stout',
      items: [['stout', 1]],
      how: `Stronger stouts can have about double the calories and carbs. ${oneDrink}`,
    },
  ],
  Sunday: [
    {
      slot: 'First meal', name: 'Yogurt bowl with coconut clusters, 2 eggs and avocado',
      items: [['yogurt', 1], ['cereal', 1], ['peanutButter', 1], ['clusters', 1], ['egg', 2], ['butter', 1], ['avocado', 1]],
      how: 'Clusters take the place of the nuts in the bowl. Keep to ¼ cup, because ½ cup is already about 160 kcal.',
    },
    {
      slot: 'Snack', name: 'Chocolate protein shake and protein chips',
      items: [['shake', 1], ['proteinChips', 1]],
      how: "Chips in place of the avocado, for a day you want something salty.",
    },
    {
      slot: 'Sweet', name: 'Cannoli dip', recipe: 'cannoli-dip',
      items: [['cannoliDip', 1]],
      how: "Measure ¼ cup into a small bowl.",
    },
  ],
};

const alternatesFor = (day, meals) =>
  alternates[day]
    .map(({ items, ...alt }) => {
      const at = meals.findIndex(m => m.slot === alt.slot);
      if (at < 0) throw new Error(`${day} has no ${alt.slot} for its alternate to replace`);
      return {
        ...alt,
        at,
        replaces: meals[at].name,
        foods: labels(items),
        nutrition: rounded(total(items)),
        dayNutrition: rounded(total(meals.flatMap((m, i) => (i === at ? items : m.items)))),
      };
    })
    .sort((a, b) => a.at - b.at);

export const planDays = daySource.map(([name, meals]) => ({
  id: name.toLowerCase(),
  name,
  meals: meals.map(({ items, ...m }) => ({ ...m, foods: labels(items), nutrition: rounded(total(items)) })),
  nutrition: rounded(total(meals.flatMap(m => m.items))),
  alternates: alternatesFor(name, meals),
}));

// The same meals as [food key, quantity] pairs, for counting down the pantry.
export const planItems = daySource.map(([name, meals]) => ({
  name,
  meals: meals.map(({ slot, name, items }) => ({ slot, name, items })),
  alternates: alternates[name].map(({ slot, name, items }) => ({ slot, name, items })),
}));

const range = key => {
  const values = planDays.map(d => d.nutrition[key]);
  return { min: Math.min(...values), max: Math.max(...values) };
};
export const planRanges = { kcal: range('kcal'), protein: range('protein'), carbs: range('carbs') };

// Amounts cover the seven days above for one person. The last group is extra,
// for anyone who makes the alternates.
export const shoppingList = [
  {
    title: 'Protein', emoji: '💪',
    items: [
      ['Chocolate protein powder', '7 scoops. Look for 25–30 g protein and no more than 3 g carbs a scoop'],
      ['Eggs, 1 dozen', 'All 12 are used'],
      ['Veggie crumbles', '5 half-cups'],
      ['Plant-based meatballs', '12'],
      ['Plant-based burger patties', '1. Freeze the rest'],
      ['Veggie bacon', '4 strips'],
      ['Plant-based spicy nuggets', '5'],
      ['Extra-firm tofu', '⅓ block (150 g)'],
      ['Paneer', '250 g'],
      ['High-protein cocoa cereal', '4 cups'],
    ],
  },
  {
    title: 'Dairy', emoji: '🥛',
    items: [
      ['2% milk, ½ gallon', 'For the yogurt batch. The week uses 5 servings'],
      ['Plain yogurt with live cultures', '2 tbsp, to start the batch'],
      ['Gruyère or Swiss, 8 oz', '8 slices, 1 oz each. Strict vegetarians should check the label for rennet'],
      ['Ricotta, 15 oz tub', '1½ cups, including the cannoli dip'],
      ['Mascarpone, small tub', '¼ cup, for the cannoli dip'],
      ['Cream cheese, 2 blocks (8 oz each)', '10 oz, for full batches of the pudding and cannoli dip'],
      ['Heavy cream, 1 pint', 'Just over 1½ cups, for the mousse and pudding'],
      ['Butter', 'About 4 tsp'],
      ['Unsweetened almond milk', '8½ cups, including the pudding, so slightly more than a 64 oz carton'],
    ],
  },
  {
    title: 'Vegetables and Fruit', emoji: '🥑',
    items: [
      ['Avocados, 6', 'All 12 halves are used. Buy some unripe'],
      ['Baby spinach, large bag', '4 big handfuls'],
      ['Peppers and onions, fresh or frozen', '3 cups'],
      ['Cauliflower rice, fresh or frozen', '3 cups'],
      ['Mushrooms, 16 oz', '3 cups sliced, for the burger, omelette and tacos'],
      ['Lemons, limes, garlic, ginger, green chilli', 'For the palak, bhurji and tacos'],
      ['Green onions and cilantro', 'Toppings'],
    ],
  },
  {
    title: 'Bread and Pantry', emoji: '🫙',
    items: [
      ['Keto burger buns', '5'],
      ['Egg white wraps', '4. Low-carb tortillas or homemade wraps cost less'],
      ['Shirataki noodles', '1 pack'],
      ['Tomato sauce, no sugar added', '½ cup'],
      ['Peanut butter, no added sugar', '6 tbsp'],
      ['Nuts or pumpkin seeds', '4 oz. Portion them into small bags'],
      ['85% dark chocolate, 1 bar', 'Two days, plus a little for the mousse'],
      ['Unsweetened cocoa and monk fruit', 'For the sweets and yogurt'],
      ['Sugar-free vanilla instant pudding', '1 small box'],
      ['Sugar-free caramel syrup', '2 tbsp, for the cannoli dip. DaVinci, for example, lists 0 calories for 2 tbsp'],
      ['Olive or avocado oil', 'About 5½ tbsp'],
      ['Spices', 'Cumin, coriander, turmeric, garam masala, chilli'],
      ['Mustard, dill pickles, hot sauce', 'Lots of flavour for few calories'],
    ],
  },
  {
    title: 'Only for the Alternates', emoji: '🔁',
    items: [
      ['Zero net carb tortillas', '4, for Monday and Friday'],
      ['Shirataki angel hair', '2 packs, for Tuesday and Saturday'],
      ['More veggie crumbles', '4 half-cups, for Monday and Tuesday'],
      ['Protein tortilla chips', '2 small bags, for Monday and Sunday'],
      ['Dry-roasted edamame', '⅔ cup, for Wednesday and Friday'],
      ['Plant-based deli slices', '10, for Thursday and Saturday'],
      ['Cucumber', 'For the snack plates, or use the dill pickles'],
      ['More eggs', '2, for Tuesday'],
      ['More cheese', '3 oz of Gruyère or Swiss, for Tuesday, Thursday and Saturday'],
      ['More spinach', '2 big handfuls, for Saturday'],
      ['Berries', '¼ cup, for the yogurt bark on Friday. It also takes ½ cup of yogurt and a few pumpkin seeds'],
      ['Low-sugar mini caramel wafels', '2, for Tuesday'],
      ['Low-sugar caramel nut bars', '2, for Wednesday and Thursday'],
      ['Strawberry protein cookie', '1, for Saturday'],
      ['One drink, if you want it', '1.5 oz plain spirit with soda water, 5 oz dry wine or a 12 oz light stout, for Saturday'],
      ['Coconut clusters', '¼ cup, for Sunday'],
    ],
  },
];
