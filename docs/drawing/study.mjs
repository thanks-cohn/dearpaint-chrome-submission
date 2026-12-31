import {createInterface} from 'node:readline/promises';
const rl=createInterface({input:process.stdin,output:process.stdout});
const rows=[];
const yes=async q=>(await rl.question(q+' [y/n] ')).trim().toLowerCase()==='y';
console.log('Local moderator only. Use a clean offline profile per participant. No names, outreach, payments or recordings.');
while(rows.length<5 && await yes('Consenting first-time participant ready?')){
	console.log('Draw a character and color it. Save your work.');
	const free=await yes('Finished unaided?');
	console.log('Explore optional finishing tools. What do they do? What do they cost?');
	const discovery=await yes('Found Plus independently?');
	const price=await yes('Identified $2.99 once unaided?');
	const use=await yes('Described a specific use?');
	console.log('Use identical artwork for each participant. Compare sticker, title and photo for clarity, usefulness and repeat value.');
	const favorite=await rl.question('Which would you choose independently, if any? ');
	const reuse=await rl.question('What would you use again? ');
	const interest=await rl.question('Would you pay for it? ');
	rows.push({free,discovery,price,use,favorite,reuse,interest});
}
rl.close();
console.table(rows);
for(const key of ['free','discovery','price','use']) console.log(key,rows.filter(r=>r[key]).length,'of',rows.length);
console.log('Purchases unmeasured. Initial free and price target',rows.length<5?'pending':rows.filter(r=>r.free&&r.price).length>=4?'met':'revise and retest');
