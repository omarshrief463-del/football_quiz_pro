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
