// Works out how to act out a recipe step from its words, so new recipes are
// animated without extra work. The meal plan recipes are staged by hand in
// cookSteps.js. The result has the same shape as an entry there.
import { plainLook } from './worldLooks.js';

// [words in the step, drawing, how many]. First match wins for overlapping words.
const things = [
  [/black soybeans?/, 'bean', 5], [/sweet potato/, 'carrot', 3], [/century egg/, 'centuryEgg', 3], [/eggplant/, 'eggplant', 4], [/beaten eggs/, 'yolk', 2], [/\beggs?\b/, 'egg', 2],
  [/salmon/, 'salmon', 3], [/prawns?/, 'prawn', 4], [/beef bones|\bbones\b/, 'bone', 3], [/beef/, 'beef', 4], [/lamb|pork|\bmeat/, 'meat', 4], [/saltfish|\bfish\b(?! sauce)/, 'fish', 3],
  [/halloumi/, 'halloumi', 4], [/feta/, 'feta', 4], [/parmesan/, 'cheese', 2], [/labneh|sour cream/, 'yogurt', 1], [/coconut flakes/, 'coconut', 3], [/heavy cream/, 'cream', 0],
  [/cauliflower rice|basmati|jasmine rice|\brice\b/, 'rice', 5], [/cauliflower/, 'cauliflower', 4], [/quinoa/, 'rice', 4], [/noodles/, 'noodles', 4], [/macaroni/, 'macaroni', 4], [/chickpeas/, 'chickpea', 4],
  [/red lentils|\blentils\b/, 'lentils', 5], [/egusi/, 'seed', 5], [/hemp|chia/, 'seed', 3], [/natto/, 'natto', 2], [/edamame/, 'edamame', 4],
  [/avocado/, 'avocado', 2], [/zucchini/, 'zucchini', 3], [/eggplant/, 'eggplant', 3], [/cucumber/, 'cucumber', 3], [/tomato/, 'tomato', 3], [/red cabbage/, 'redCabbage', 3], [/cabbage/, 'cabbage', 3], [/beets?\b/, 'beet', 4],
  [/spinach|kale|callaloo|kangkong|greens/, 'spinach', 5], [/romaine/, 'romaine', 4], [/radish/, 'radish', 3], [/carrots?/, 'carrot', 3], [/potato/, 'potato', 3], [/corn\b/, 'corn', 2], [/green beans/, 'greenBean', 3], [/sprouts/, 'sprouts', 2], [/kimchi/, 'kimchi', 2], [/papaya/, 'cabbage', 3],
  [/mushrooms/, 'mushroom', 3], [/(?<!black |white )pepper(?!corn)s?(?=[ ,.]*(?:and zucchini|in olive|,|cucumber))|red pepper|bell pepper|green pepper/, 'redPepper', 3], [/scotch bonnet|chil(?:i|ies)/, 'chilli', 2], [/spring onion/, 'greenOnion', 2], [/onions?/, 'onion', 3], [/garlic/, 'garlic', 2], [/ginger/, 'ginger', 1], [/shallots?/, 'onion', 2],
  [/olives\b/, 'olive', 3], [/peanuts/, 'peanut', 3], [/almonds/, 'almond', 2], [/brazil nuts/, 'brazilNut', 2], [/strawberr/, 'strawberry', 3], [/açaí|acai/, 'berry', 3], [/barberries/, 'barberry', 2], [/star anise/, 'star', 2],
  [/toast the bread|on the toast|\bbread\b(?!\.)/, 'toast', 2], [/tortilla|pita/, 'chip', 4], [/nori/, 'nori', 2], [/lime leaves|banana leaf/, 'leafWrap', 2],
  [/lemon\b/, 'lemon', 1], [/\blime\b(?! leaves)/, 'lime', 1], [/dill|cilantro|coriander(?!,)|basil|parsley|mint|thyme|rosemary|bay leaf/, 'herbs', 2], [/butter\b|ghee/, 'butter', 1],
];
const spices = [[/cumin/, '#9A6A35'], [/turmeric|curry/, '#F0A818'], [/paprika|chili|berbere|cayenne|ras el hanout/, '#D8402B'], [/cinnamon|masala|allspice/, '#8A4A26'], [/oregano|sumac|dried mint/, '#7D9B4A'], [/\bsalt\b/, '#D5DEE4'], [/black pepper|white pepper|and pepper/, '#55504C'], [/monk fruit|sugar/, '#C9BFE6']];
const pours = [[/coconut (?:cream|milk)/, 'coconutMilk', '#FFFDF4'], [/heavy cream/, 'cream', '#FFF6E2'], [/\bbroth\b|stock/, 'broth', '#E0B060'], [/crushed tomatoes|tomato puree|tomatoes and|add the tomatoes/, 'tomatoSauce', '#D6452F'], [/soy sauce/, 'soy', '#5A3420'], [/vinegar/, 'vinegar', '#C4607A'], [/olive oil|\boil\b/, 'oil', '#D9B23A']];

function sign(text) {
  const t = text.toLowerCase();
  if (/refrigerate|\bchill\b/.test(t)) return `Chill ${t.match(/(\d+) hours?/)?.[0] ?? ''}`.trim();
  const heat = text.match(/\d{3}°[CF]/);
  if (heat) return heat[0];
  const time = text.match(/(\d+(?:[-–]\d+)?) ?(min|sec|hours?)\b/);
  return time ? `${time[1].replace('-', '–')} ${time[2]}` : undefined;
}

export function actOut(recipe, look = plainLook) {
  const broth = look.broth ?? look.fill ?? plainLook.broth;
  let v = null, inside = [], liquid = null, onHeat = false;
  return recipe.steps.map((text, n) => {
    const t = text.toLowerCase();
    const last = n === recipe.steps.length - 1;
    const add = [];
    let left = t;
    for (const [words, name, count] of things) if (words.test(left)) {
      left = left.replace(new RegExp(words.source, 'g'), ' ');
      if (count && !add.includes(name)) add.push(...Array(count).fill(name));
    }
    if (!add.length && /all (vegetables|greens)/.test(t)) add.push(...(look.top ?? []).slice(0, 5));
    // Several ingredients: a few of each rather than a crowd of the first
    const kinds = [...new Set(add)];
    const some = kinds.length > 2 ? kinds.slice(0, 7).flatMap(k => Array(kinds.length > 4 ? 1 : 2).fill(k)) : add;
    const dust = spices.filter(([w]) => w.test(t)).map(([, c]) => c).slice(0, 3);
    if (last || (/^(serve|assemble|ladle|garnish)/.test(t) && n >= recipe.steps.length - 2)) return { dish: recipe.id, add: some.slice(0, 7), cold: /chill|cold/.test(t) ? 1 : undefined };

    const before = v;
    let heat = 0;
    if (/\bblend\b|blender/.test(t)) v = 'blender';
    else if (/^wrap/.test(t)) v = 'board';
    else if (/^cover and cook/.test(t) && onHeat) v = before;
    else if (/°c|\broast\b|\bbake\b|\boven\b/.test(t)) v = 'oven';
    else if (/\bpot\b|simmer|boil|\bsteam\b|\bcook lentils/.test(t) && !/^(heat|melt|sauté|toast|dry-toast|push)|\bpan\b/.test(t)) v = 'pot';
    else if (/\bpan\b|fry|sauté|\bwok\b|melt|sizzle|toast|\bheat\b|caramelized|tadka|warm the/.test(t)) v = 'pan';
    else if (/slice|chop|shred|unwrap|wrap |place salmon|spread/.test(t) && !/toss|whisk|combine|mix/.test(t)) v = 'board';
    else if (/refrigerate|\bchill\b/.test(t)) v = before === 'blender' ? 'bowl' : before ?? 'bowl';
    else if (/sieve|^(mix|whisk|combine|toss|mash|pound|stir the natto|coat|pickle|make|pour into|arrange|cover|top)|marinate|dressing/.test(t) || !before) v = 'bowl';
    else if (before === 'blender' && onHeat) v = 'pot';
    if (before !== v) { if (!(v === 'pot' && before === 'pan')) inside = []; if (v !== 'blender' && v !== 'pot') liquid = null; }
    heat = v === 'pot' || v === 'pan' ? 1 : 0;
    onHeat ||= !!heat;

    const step = { v, heat, has: inside.slice(-4), add: some.slice(0, 8), dust: dust.length ? dust : undefined, tag: sign(text) };
    if (v === 'board' && !step.add.length) step.has = (look.top ?? []).slice(0, 3); // it's the food itself on the board
    const pour = pours.find(([w]) => w.test(t));
    if (pour && v !== 'oven' && v !== 'board') step.pour = [pour[1], pour[2]];
    let end = v === 'pan' ? (/tomato|broth|cream|stock/.test(t) ? [broth, 0.85] : ['#D9B23A', 0.6]) : v === 'pot' || v === 'blender' ? [broth, 0.92] : v === 'bowl' && (step.pour || /blend|whisk|paste|glaze|sauce/.test(t)) ? [pour?.[2] ?? broth, 0.7] : null;
    if (liquid) step.pool = liquid;
    if (before === 'blender' && v === 'bowl') end = [broth, 0.8];
    if (end) { if (liquid || step.pour) step.poolTo = end; else step.pool = end; liquid = end; }

    step.act = v === 'blender' ? 'whisk' : v === 'oven' ? undefined
      : /refrigerate|\bchill\b/.test(t) ? 'chill' : /\bcover\b|\bsteam\b/.test(t) && heat ? 'lid'
      : v === 'board' ? 'chop' : /whisk/.test(t) ? 'whisk' : /toss|dry-fry|stir-fry|browned|golden|brown/.test(t) ? 'toss'
      : /mash|pound/.test(t) ? 'press' : v === 'pot' ? (/stir|mix/.test(t) ? 'stir' : 'boil') : 'stir';
    if (v === 'blender') step.tool = 'none';
    if (/golden|brown|roast|bake|crisp|fry/.test(t)) step.brown = [0, 0.8];
    inside = [...inside, ...kinds.filter(k => !['egg', 'butter', 'lemon', 'lime'].includes(k))].slice(-6);
    return step;
  });
}
