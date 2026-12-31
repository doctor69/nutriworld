// Every recipe on the site in one shape: the ones from the meal plan and the
// world recipes. Each id is the recipe's anchor on /recipes, so other pages
// link to `recipes#<id>` instead of repeating the recipe.
import { planRecipes } from './mealPlan.js';
import world from './recipes.json';
import { cookSteps } from './cookSteps.js';
import { worldLooks, plainLook } from './worldLooks.js';
import { actOut } from './actOut.js';

const unstaged = planRecipes.filter(r => cookSteps[r.id]?.length !== r.steps.length).map(r => r.id);
if (unstaged.length) throw new Error('src/data/cookSteps.js needs one entry per recipe step in mealPlan.js: ' + unstaged.join(', '));

const KETO = 15, LOW_CARB = 25; // net carbs a serving, in grams
const level = carbs => (carbs <= KETO ? 'keto' : carbs <= LOW_CARB ? 'low-carb' : 'higher-carb');
export const levelNames = { keto: 'Keto', 'low-carb': 'Low carb', 'higher-carb': 'Higher carb' };
const seafood = /salmon|prawn|shrimp|saltfish|\bcod\b|white fish|beef or fish|crayfish/i;
const meat = /beef|pork|lamb(?!['’]s quarters)|chicken|\bribs?\b|\bbones?\b/i;
const colors = { bowl: '#F9844A', stew: '#EF476F', salad: '#43AA8B', soup: '#118AB2', breakfast: '#9B5DE5' };

const fromPlan = planRecipes.map(r => ({
  ...r, group: 'plan', kind: r.type, vegetarian: true, level: level(r.nutrition.carbs), tags: [], play: cookSteps[r.id],
}));

const fromWorld = world.map(r => {
  const list = r.ingredients.join(' ; '), n = r.macros;
  const carbs = parseInt(n.carbs) - parseInt(n.fiber);
  const look = worldLooks[r.id] ?? plainLook;
  const fish = seafood.test(list);
  return {
    ...r, group: 'world', kind: r.cuisine, color: colors[r.category] ?? '#F9844A',
    vegetarian: r.vegetarian ?? !(fish || meat.test(list) || /fish sauce|shrimp paste/i.test(list)), fish,
    nutrition: { protein: parseInt(n.protein), carbs, kcal: n.calories }, servingNote: `per serving · makes ${r.servings}`,
    level: level(carbs), tags: r.dietTags, look, play: actOut(r, look),
  };
});

export const allRecipes = [...fromPlan, ...fromWorld];
