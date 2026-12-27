import fs from 'node:fs';
import {targets,run} from './actions/collect.mjs';
const selected=targets().filter(x=>['1212MBLA48','YAM0296C','YAM0292C'].includes(x.variant));
const report=await run(selected);
fs.writeFileSync('market.json',JSON.stringify(report));
console.log(report.summary);
