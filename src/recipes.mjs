import { toolConfigs } from './tools.mjs';

export const recipeToolIds = new Set([
 'coffee-ratio-calculator', 'espresso-ratio-calculator', 'pour-over-calculator',
 'french-press-calculator', 'cold-brew-calculator',
]);

const storageKey = 'brewchoice-recipes';

export function normalizeRecipe(recipe){
 if(!recipe || typeof recipe.id!=='string' || !/^[a-f0-9-]{36}$/i.test(recipe.id))return null;
 const {toolId,mode,values}=recipe;
 if(!recipeToolIds.has(toolId))return null;
 const config=toolConfigs[toolId];
 if(!Number.isInteger(mode)||mode<0||mode>=config.modes.length)return null;
 const fields=mode&&config.alternate?config.alternate:config.fields;
 if(!Array.isArray(values)||values.length!==fields.length||values.some(value=>!Number.isFinite(value)||value<=0))return null;
 if(!Number.isFinite(config.calculate(values,mode)))return null;
 return {id:recipe.id,toolId,mode,values};
}

export function readRecipes(storage){
 try {
  const stored=JSON.parse(storage.getItem(storageKey)||'[]');
  if(!Array.isArray(stored))return [];
  const recipes=stored.map(normalizeRecipe).filter(Boolean);
  return [...new Map(recipes.map(recipe=>[recipe.id,recipe])).values()];
 } catch {
  return [];
 }
}

export function saveRecipe(storage,recipe){
 const valid=normalizeRecipe(recipe);
 if(!valid)return null;
 const existing=readRecipes(storage);
 const duplicate=existing.find(entry=>entry.toolId===valid.toolId&&entry.mode===valid.mode&&entry.values.every((value,index)=>value===valid.values[index]));
 if(duplicate)return duplicate;
 storage.setItem(storageKey,JSON.stringify([valid,...existing]));
 return valid;
}

export function removeRecipe(storage,id){
 const recipes=readRecipes(storage).filter(recipe=>recipe.id!==id);
 if(recipes.length)storage.setItem(storageKey,JSON.stringify(recipes));
 else storage.removeItem(storageKey);
 return recipes;
}
