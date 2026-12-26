import {budgetTiers,categories,compares,machines,slug} from './catalog.mjs';
import {guideGroups,guides,policyRoutes,temuOfferPath} from './content.mjs';
import {activeToolIds} from './tools.mjs';
import {budgetGuidePath} from './shopping.mjs';

function pathPair(items){return [...items].sort().join('-vs-')}
export const routes=[
 '',
 'best','machines','finder','compare','tools','guides','search','saved','deals','deals/black-friday','deals/cyber-monday',
 temuOfferPath.slice(1,-1),
 budgetGuidePath.slice(1,-1),
 ...categories.map(([name])=>'best/'+slug(name)),
 ...['built-in-grinder','automatic-milk','small-kitchens','sharing-a-pot','glass-brewers'].map(id=>'best/'+id),
 ...budgetTiers.map(b=>'best/coffee-makers-under-'+b),
 ...machines.map(m=>'machines/'+m.id),
 ...[...new Set(machines.map(m=>slug(m.brand)))].map(b=>'brands/'+b),
 ...compares.map(ids=>'compare/'+pathPair(ids)),
 ...[...activeToolIds].map(id=>'tools/'+id),
 ...guideGroups.map(g=>'guides/'+slug(g)),
 ...guides.map(([title])=>'guides/'+slug(title)),
 ...policyRoutes
];
