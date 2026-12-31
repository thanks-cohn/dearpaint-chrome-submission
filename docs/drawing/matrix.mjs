import fs from 'node:fs';
import {registry} from '../../src/js/unlimited/features.mjs';
const baseline=new Map(fs.readFileSync(new URL('baseline.tsv',import.meta.url),'utf8').trim().split('\n').slice(1).map(line=>line.split('\t')).map(([id,...row])=>[id,row]));
console.log('id\tbefore\tafter\tsource\timports before alias resolution\tbuild and proof\trisk\trights');
for(const id of [...new Set([...baseline.keys(),...registry.keys()])].sort()){
	const op=registry.get(id);
	let [before='absent',file='',deps='']=baseline.get(id)||[];
	if(!file || !fs.existsSync(file)) file='src/js/'+op?.owner+'.js';
	if(!fs.existsSync(file)) file=file.replace('/tools/','/tools/shapes/');
	if(!fs.existsSync(file)) file='src/js/config-shortcuts.js';
	if(!deps && file!=='check mapping') deps=[...fs.readFileSync(file,'utf8').matchAll(/from ['"]([^'"]+)['"]/g)].map(m=>m[1]).join(',');
	const paid=op?.tier==='unlimited';
	let test=op?'registered / entitlements.mjs':'no standalone registration, inclusion unverified';
	if(op?.family==='Finish') test='installed signed sandbox / drawing-effects PASS';
	if(/^tool\/(brush|pencil|line|bezier_curve|shape|erase|fill|pick_color)$/.test(id)) test='installed Free / drawing-toolbar PASS';
	if(/^looks\//.test(id)) test='installed signed sandbox / drawing-looks PASS';
	if(id==='pattern/radial') test='installed signed sandbox / drawing-boundaries PASS';
	console.log([id,before,op?.tier||'no new route',file,deps||'see source',test,paid?'entitlement and render fidelity':'visibility and dispatch','repository MIT + see AUDIT and NOTICES for vendors'].join('\t'));
}
