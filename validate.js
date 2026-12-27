import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('index.html','utf8');
const match=html.match(/const BANK = (\[[\s\S]*?\n\];)/);
if(!match)throw new Error('Could not locate local question bank in index.html');
const bank=vm.runInNewContext(match[1]);
const additions=[...html.matchAll(/BANK\.push\(\.\.\.(\[[\s\S]*?\])\);/g)];for(const item of additions)bank.push(...JSON.parse(item[1]));
if(!Array.isArray(bank)||bank.length!==700)throw new Error('Expected 700 playable stage questions; found '+(bank?.length??'invalid'));
const texts=new Set();for(const [i,q] of bank.entries()){if(!q.q||texts.has(q.q.trim()))throw new Error('Missing or duplicate stage question at '+i);texts.add(q.q.trim());if(!Array.isArray(q.a)||q.a.length!==4||!Number.isInteger(q.k)||q.k<0||q.k>3)throw new Error('Invalid answer structure at '+i);}
const byCategory={};bank.forEach(q=>(byCategory[q.c]??=[]).push(q));const stageBuckets=Array.from({length:30},()=>[]);const categoryLists=Object.values(byCategory);let round=0,cursor=0,remaining=true;while(remaining){remaining=false;for(let c=0;c<categoryLists.length;c++){const q=categoryLists[c][round];if(q){stageBuckets[cursor%30].push(q);cursor++;remaining=true;}}round++;}const stageCounts=stageBuckets.map(a=>a.length);if(stageCounts.some(n=>n<23||n>24)||stageCounts.reduce((a,b)=>a+b,0)!==700)throw new Error('Stage distribution must contain 23–24 questions in each of 30 stages');
console.log('Playable stage bank OK: 700 unique questions across 30 stages (23–24 each).');

const stageNamesMatch=html.match(/const stageNames=(\[[^;]+\]);/);
if(!stageNamesMatch)throw new Error('Could not locate stage names.');
const stageNames=vm.runInNewContext(stageNamesMatch[1]);
if(stageNames.length!==30)throw new Error(`Expected 30 visible stages; found ${stageNames.length}.`);
const groupMatch=html.match(/const groups=(\[[^;]+\]);/);
if(!groupMatch)throw new Error('Could not locate stage groups.');
const groups=vm.runInNewContext(groupMatch[1]);
if(groups.length!==6||groups[0].from!==1||groups.at(-1).to!==30)throw new Error('Stage groups do not cover all 30 stages.');
if(!html.includes('if($("stages").querySelectorAll("[data-stage]").length!==30)'))throw new Error('Missing 30-stage rendering fallback.');
if(!html.includes('const allCats=CATS;'))throw new Error('New questions are not merged into the original category cards.');
console.log('Stage directory OK: all 30 stages are rendered in six groups; new subjects merge into original categories.');
const classifyMatch=html.match(/function classifyQuestion\(q\)\{[\s\S]*?\n\}/);
if(!classifyMatch)throw new Error('Could not locate question category merger.');
const classify=vm.runInNewContext('('+classifyMatch[0]+')');
const visibleCategories=new Set(['نجوم الكرة','الأندية','جغرافيا الأندية','البطولات القارية','تاريخ كأس العالم','القوانين والتحكيم','المنتخبات']);
const normalized=bank.map(q=>({...q,c:classify(q)}));
const unexpected=[...new Set(normalized.map(q=>q.c).filter(c=>!visibleCategories.has(c)))];
if(unexpected.length)throw new Error('New categories remain separate: '+unexpected.join(', '));
const normalizedByCategory={};normalized.forEach(q=>(normalizedByCategory[q.c]??=[]).push(q));
const normalizedBuckets=Array.from({length:30},()=>[]);const lists=Object.values(normalizedByCategory);let rr=0,cc=0,more=true;while(more){more=false;for(const list of lists){const q=list[rr];if(q){normalizedBuckets[cc%30].push(q);cc++;more=true;}}rr++;}
if(normalizedBuckets.some(x=>x.length<23||x.length>24))throw new Error('Normalized categories do not distribute evenly across 30 stages.');
console.log('Category merge OK: '+visibleCategories.size+' original categories contain all new question subjects.');
