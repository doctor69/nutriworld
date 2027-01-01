// What the pantry keeps count of, and how the meal plan's foods draw on it.
// This file is public: it holds only general kitchen facts. What is actually in
// stock, and any size read from a label at home, lives in the sealed ledger.

// unit: what one of it is counted in. `g`: grams in one unit, so a weight can be
// used instead. `guess`: that weight is an estimate, not a label or a standard
// measure. `pack`: units in one shop pack. `dish`: made at home, in BATCHES.
const g = (name, group, rest = {}) => ({ name, group, unit: 'g', g: 1, ...rest });
const each = (name, group, one, many, rest = {}) => ({ name, group, unit: one, units: many, ...rest });

export const ITEMS = {
  powder: each('Protein powder', 'Protein', 'scoop', 'scoops', { g: 35, guess: true }),
  eggs: each('Eggs', 'Protein', 'egg', 'eggs', { pack: 12 }),
  crumbles: each('Veggie crumbles', 'Protein', 'half-cup', 'half-cups', { g: 55, guess: true }),
  meatballs: each('Plant-based meatballs', 'Protein', 'meatball', 'meatballs', { g: 28, guess: true }),
  patties: each('Burger patties', 'Protein', 'patty', 'patties', { g: 113 }),
  bacon: each('Veggie bacon', 'Protein', 'strip', 'strips', { g: 8, guess: true }),
  nuggets: each('Spicy nuggets', 'Protein', 'nugget', 'nuggets', { g: 19, guess: true }),
  deli: each('Deli slices', 'Protein', 'slice', 'slices', { g: 10.4, guess: true }),
  tofu: g('Extra-firm tofu', 'Protein', { pack: 450, guess: true }),
  paneer: g('Paneer', 'Protein'),

  yogurt: each('Homemade yogurt (¾ cup)', 'Fridge', 'serving', 'servings', { g: 185, guess: true, dish: true }),
  cheese: each('Gruyère or Swiss', 'Fridge', 'slice', 'slices', { g: 28 }),
  ricotta: each('Ricotta', 'Fridge', '¼ cup', '¼ cups', { g: 62 }),
  butter: each('Butter', 'Fridge', 'tsp', 'tsp', { g: 4.7, pack: 96 }),
  cream: each('Heavy cream', 'Fridge', 'tbsp', 'tbsp', { g: 15, pack: 32 }),
  creamCheese: g('Cream cheese', 'Fridge', { pack: 227 }),
  mascarpone: g('Mascarpone', 'Fridge', { pack: 227 }),
  milk: each('Milk for yogurt', 'Fridge', 'cup', 'cups', { g: 244, pack: 8 }),
  almondMilk: each('Almond milk', 'Fridge', 'cup', 'cups', { g: 240, pack: 8 }),
  wraps: each('Egg white wraps', 'Fridge', 'wrap', 'wraps', { pack: 6 }),

  avocado: each('Avocados', 'Vegetables and fruit', 'avocado', 'avocados'),
  spinach: each('Spinach', 'Vegetables and fruit', 'big handful', 'big handfuls', { g: 40, guess: true }),
  peppers: each('Peppers and onions', 'Vegetables and fruit', 'cup', 'cups', { g: 120, guess: true }),
  cauliflower: each('Cauliflower rice', 'Vegetables and fruit', 'cup', 'cups', { g: 113, guess: true }),
  mushrooms: each('Mushrooms', 'Vegetables and fruit', 'cup', 'cups', { g: 70, guess: true }),
  berries: each('Berries', 'Vegetables and fruit', '¼ cup', '¼ cups', { g: 37, guess: true }),

  cereal: each('Cocoa cereal', 'Cupboard', 'cup', 'cups', { g: 37, guess: true }),
  peanutButter: each('Peanut butter', 'Cupboard', 'tbsp', 'tbsp', { g: 16 }),
  nuts: g('Nuts and seeds', 'Cupboard'),
  buns: each('Keto buns', 'Cupboard', 'bun', 'buns', { pack: 8 }),
  tortillas: each('Zero net carb tortillas', 'Cupboard', 'tortilla', 'tortillas', { g: 40 }),
  noodles: each('Shirataki noodles', 'Cupboard', 'pack', 'packs', { pack: 1 }),
  angelHair: each('Shirataki angel hair', 'Cupboard', 'pack', 'packs', { pack: 1 }),
  tomato: each('Tomato sauce', 'Cupboard', 'half-cup', 'half-cups', { g: 125 }),
  oil: each('Olive or avocado oil', 'Cupboard', 'tbsp', 'tbsp', { g: 14 }),
  cocoa: each('Unsweetened cocoa', 'Cupboard', 'tbsp', 'tbsp', { g: 5 }),
  puddingMix: each('Vanilla pudding mix', 'Cupboard', 'box', 'boxes', { pack: 1 }),
  syrup: each('Sugar-free caramel syrup', 'Cupboard', 'tbsp', 'tbsp', { g: 15, guess: true }),

  cannoliDip: each('Cannoli dip (¼ cup)', 'Sweets and snacks', 'serving', 'servings', { g: 73, guess: true, dish: true }),
  pudding: each('Vanilla pudding (⅓ cup)', 'Sweets and snacks', 'serving', 'servings', { g: 72, guess: true, dish: true }),
  darkChocolate: g('85% dark chocolate', 'Sweets and snacks', { rough: true }),
  nutBar: each('Caramel nut bars', 'Sweets and snacks', 'bar', 'bars'),
  cookies: each('Protein cookies', 'Sweets and snacks', 'cookie', 'cookies'),
  wafels: each('Mini caramel wafels', 'Sweets and snacks', 'wafel', 'wafels'),
  clusters: g('Coconut clusters', 'Sweets and snacks'),
  chips: each('Protein chips', 'Sweets and snacks', 'small bag', 'small bags', { pack: 1 }),
  edamame: g('Roasted edamame', 'Sweets and snacks'),
};
export const GROUPS = ['Protein', 'Fridge', 'Vegetables and fruit', 'Cupboard', 'Sweets and snacks'];

// One plan unit of each food in mealPlan.js, in the units above. Null means it is
// not worth counting. A food missing from here fails the test.
export const FOOD_USE = {
  yogurt: { yogurt: 1 }, cereal: { cereal: 1 }, peanutButter: { peanutButter: 1 }, nuts: { nuts: 14 },
  shake: { powder: 1, almondMilk: 1 }, avocado: { avocado: 0.5 }, meatballs: { meatballs: 1 }, patty: { patties: 1 },
  bun: { buns: 1 }, nuggets: { nuggets: 5 }, crumbles: { crumbles: 1 }, egg: { eggs: 1 }, eggWhite: null,
  cheese: { cheese: 1 }, butter: { butter: 1 }, oil: { oil: 1 }, peppers: { peppers: 1 }, spinach: { spinach: 1 },
  mushrooms: { mushrooms: 1 }, veggieBacon: { bacon: 2 }, cauliflower: { cauliflower: 1 }, paneer: { paneer: 50 },
  tofu: { tofu: 150 }, wrap: { wraps: 1 }, noodles: { noodles: 1 }, ricotta: { ricotta: 1 }, tomato: { tomato: 1 },
  mousse: { cream: 3, cocoa: 1, darkChocolate: 2 }, cannoliDip: { cannoliDip: 1 }, pudding: { pudding: 1 },
  yogurtBark: { yogurt: 2 / 3, berries: 1, nuts: 7 }, chocolate: { darkChocolate: 14 }, tortilla: { tortillas: 1 },
  angelHair: { angelHair: 1 }, edamame: { edamame: 30 }, nutBar: { nutBar: 1 }, proteinChips: { chips: 1 },
  deliSlices: { deli: 5 }, cucumber: null, proteinCookie: { cookies: 1 }, miniWafels: { wafels: 2 }, clusters: { clusters: 14 },
  spirit: null, dryWine: null, stout: null,
};

// Making a batch takes `uses` off the shelf and adds `makes` servings.
export const BATCHES = {
  yogurt: { uses: { milk: 8 }, makes: 5 },
  cannoliDip: { uses: { ricotta: 4, mascarpone: 57, creamCheese: 57, syrup: 2 }, makes: 6 },
  pudding: { uses: { puddingMix: 1, almondMilk: 1.5, creamCheese: 227, cream: 16 }, makes: 12 },
};
