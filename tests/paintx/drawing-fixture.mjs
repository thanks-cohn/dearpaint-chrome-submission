/* global indexedDB, window, AppConfig */
// Run only in a throwaway clone. Test trust never enters the shipping tree.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pair,issueLease,thumb} from '../../src/js/unlimited/licensing/premium-crypto.mjs';
import {seal,now,audience} from '../../src/js/unlimited/licensing/premium-contract.mjs';
import {licensingProfile as profile} from '../../src/js/unlimited/licensing/release-profile.mjs';
export async function buildSandbox() {
	if (profile.mode !== 'sandbox' || !fs.existsSync('.temporary-drawing-test')) throw Error('Disposable sandbox required');
	const root=await pair(), leaf=await pair();
	const file='src/js/unlimited/licensing/sandbox-trust.json';
	const original=fs.readFileSync(file);
	try {
		fs.writeFileSync(file,JSON.stringify({...JSON.parse(original),root:root.jwk}));
		execFileSync(process.execPath,['tools/extension.cjs'],{env:{...process.env,DEARPAINT_RELEASE:'',PAINTX_FAST:'1'}});
	} finally { fs.writeFileSync(file,original); }
	return {root,leaf};
}
export async function installFixture(expired=false) {
	const {root,leaf}=await buildSandbox();
	return async p=>{
		// Let the initial Free installation finish writing its record before seeding.
		await p.waitForSelector('#dp-license:enabled');
		await p.evaluate(()=>navigator.locks.request('paintx-licensing',()=>{}));
		const jwk=await p.evaluate(async()=>{
			const keys=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
			window.drawingKeys={privateKey:keys.privateKey,jwk:await crypto.subtle.exportKey('jwk',keys.publicKey)};
			return window.drawingKeys.jwk;
		});
		const iat=now()-(expired?260000:2);
		const common={iss:profile.issuer,env:'sandbox',aud:audience,kid:'sandbox-es256-v1'};
		const certificate=await seal({...common,kind:'leaf',jwk:leaf.jwk,seq:1,start:iat-10,end:now()+300000},root.privateKey);
		const ids={activation:crypto.randomUUID(),license:crypto.randomUUID()};
		const lease=await issueLease({...common,...ids,v:1,jti:crypto.randomUUID(),generation:1,policy_version:1,
			iat,exp:iat+259200,refresh_after:iat+86400,cnf:await thumb(jwk)},leaf.privateKey,common.kid);
		await p.evaluate(saved=>new Promise((resolve,reject)=>{
			const req=indexedDB.open('paintx-installation-sandbox',1);
			req.onupgradeneeded=()=>req.result.createObjectStore('keys');
			req.onsuccess=()=>{
				const tx=req.result.transaction('keys','readwrite');
				tx.objectStore('keys').put({...window.drawingKeys,saved},'installation');
				tx.oncomplete=()=>{req.result.close();resolve()};
				tx.onerror=reject;
			};
		}),{certificate,lease,...ids});
		await p.reload();
		await p.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
	};
}
