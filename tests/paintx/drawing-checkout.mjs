/* global AppConfig, FileSave, State */
// Disposable sandbox only. All HTTPS requests terminate inside Playwright.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {chromium,expect} from '@playwright/test';
import {buildSandbox} from './drawing-fixture.mjs';
import {licensingProfile as profile} from '../../src/js/unlimited/licensing/release-profile.mjs';
import {thumb,issueLease,sha,hex,utf8} from '../../src/js/unlimited/licensing/premium-crypto.mjs';
import {now,seal,open,audience} from '../../src/js/unlimited/licensing/premium-contract.mjs';

const {root,leaf}=await buildSandbox();
const dir=path.resolve('build/fast');
const common={iss:profile.issuer,env:'sandbox',aud:audience,kid:'sandbox-es256-v1'};
const certificate=await seal({...common,kind:'leaf',seq:1,jwk:leaf.jwk,start:now()-60,end:now()+950000},root.privateKey);
const offer={amount:299,currency:'usd',price:profile.price};
const url='https://checkout.stripe.com/c/pay/cs_test_LocalOnly';
const license=crypto.randomUUID();
const slots=new Map();
let fixed,code,paid=false,revoked=false,unavailable=false,offset=0;
const seen=[];
async function respond(endpoint,packet){

	if(endpoint===profile.issuer || endpoint===new URL('paintx-sandbox-299',profile.issuer).href){

		const body=await open(packet,packet.body.jwk);
		const fp=await thumb(body.jwk);
		const {action,request}=body;
		seen.push(action);
		const time=fixed || now();
		const out={...common,kind:'reply',request,fp,until:time+300};
		const deny=code=>({status:403,json:{code}});
		if(unavailable) throw Error('offline');
		if(action==='quote') Object.assign(out,offer);
		if(action==='buy'){
			assert.equal(body.offer.amount,299);
			assert.equal(body.offer.price,profile.price);
			code=body.code;
		}
		if(body.code) out.recovery=hex(await sha(utf8(body.code)));
		if(action==='resume'||action==='buy') Object.assign(out,offer,{url,active:true});
		if(action==='cancel') Object.assign(out,paid?{paid:true}:{expired:true});
		if(action==='claim'){
			if(code!==body.code) return deny('DENIED');
			if(!paid) return deny('PENDING');
			if(revoked) return deny('REVOKED');
			if(!slots.has(fp) && slots.size>=2) return deny('SLOTS');
			if(!slots.has(fp)) slots.set(fp,crypto.randomUUID());
			const activation=slots.get(fp);
			const iat=time-1;
			const lease=await issueLease({...common,license,activation,v:1,jti:crypto.randomUUID(),generation:1,
				policy_version:1,iat,exp:iat+259200,refresh_after:iat+86400,cnf:fp,recovery_hash:out.recovery},leaf.privateKey,common.kid);
			Object.assign(out,{lease,license,activation});
		}
		return {status:200,json:{certificate,reply:await seal(out,leaf.privateKey)}};
	}
	throw Error('offline');
}
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'dp-local-'));
let context;
async function launch(name){
	await context?.close();
	context=await chromium.launchPersistentContext(path.join(temp,name),{
		headless:true,executablePath:chromium.executablePath(),ignoreDefaultArgs:['--disable-extensions'],
		args:['--host-resolver-rules=MAP * ~NOTFOUND','--load-extension='+dir,'--disable-extensions-except='+dir],
	});
	await context.route('https://**',r=>r.abort());
	const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');
	const p=await context.newPage();
	await p.exposeFunction('fixtureReply',respond);
	await p.addInitScript(()=>{
		const create=globalThis.chrome.tabs.create.bind(globalThis.chrome.tabs);
		globalThis.chrome.tabs.create=async options=>{
			globalThis.redirectTarget=options.url;
			return create({url:'about:blank'});
		};
		const original=globalThis.fetch;
		globalThis.fetch=async (endpoint,opts)=>{
			if(!String(endpoint).startsWith('https://')) return original(endpoint,opts);
			const {json,status}=await globalThis.fixtureReply(endpoint,JSON.parse(opts.body));
			return Response.json(json,{status});
		};
	});
	fixed=offset ? now()+offset : 0;
	if(fixed) await p.clock.setFixedTime(new Date(fixed*1000));
	await p.goto(new URL('index.html',worker.url()).href);
	await p.bringToFront();
	await p.waitForSelector('#dp-license:enabled');
	return p;
}
async function buy(p,selector='#dp-buy'){
	const [checkout]=await Promise.all([context.waitForEvent('page'),p.click(selector)]);
	assert.equal(await p.evaluate(()=>globalThis.redirectTarget),url);
	await checkout.close();
	await p.bringToFront();
	await p.waitForSelector('#dp-cancel:enabled',{state:'attached'});
}
async function cancel(p){
	await p.click('#dp-cancel');
	await p.click('[data-action=cancel]');
}
async function restore(p,value){
	await p.fill('.dp-dialog input',value);
	await p.click('[data-action=redeem]');
}
async function preview(p){
	await p.click('#brush');
	await p.mouse.move(255,180);
	await p.mouse.down();
	await p.mouse.move(360,240,{steps:8});
	await p.mouse.up();
	await p.waitForFunction(()=>AppConfig.layer.type==='brush'&&!AppConfig.layer.status);
	await p.click('#dp-looks');
	await p.getByRole('button',{name:'White vinyl',exact:true}).click();
	const state=()=>p.evaluate(()=>[State.action_history_index,FileSave.build_save_canvas('PNG','All').canvas.toDataURL()]);
	const before=await state();
	return async()=>{
		const apply=p.locator('.dp-looks').getByRole('button',{name:'Apply',exact:true});
		await expect(apply).toBeVisible({timeout:25000});
		assert.deepEqual(await state(),before);
		await apply.click();
		await p.waitForFunction(n=>State.action_history_index===n+1,before[0]);
		assert.ok((await state())[1]!==before[1]);
		await p.evaluate(()=>State.undo_action());
		assert.deepEqual(await state(),before);
	};
}
try{
	let p=await launch('first');
	await buy(p);
	assert.deepEqual(seen.slice(0,3),['enroll','quote','buy']);
	p=await launch('first');
	await buy(p);
	assert.ok(seen.includes('resume'));
	await cancel(p);
	await expect(p.locator('.dp-dialog p')).toContainText('Checkout cancelled');
	await p.keyboard.press('Escape');
	console.log('Signed enrollment, USD 2.99, test redirect, restart, resume and unpaid cancellation passed');
	await buy(p);
	paid=true;
	await cancel(p);
	await expect(p.locator('#dp-license')).toHaveText('Manage license');
	await p.keyboard.press('Escape');
	assert.equal(slots.size,1);
	console.log('Payment won cancellation race');
	p=await launch('second');
	const apply=await preview(p);
	await p.locator('.dp-looks').getByText('Restore purchase',{exact:true}).click();
	await restore(p,'wrong');
	await expect(p.locator('.dp-dialog p')).toContainText('Check the recovery code');
	await restore(p,'PDX-'+'a'.repeat(43));
	await expect(p.locator('.dp-dialog p')).toContainText('Could not restore');
	await restore(p,code);
	await expect(p.locator('#dp-license')).toHaveText('Manage license');
	await p.keyboard.press('Escape');
	await apply();
	console.log('Invalid and unknown codes, second profile, retained preview, explicit Apply and Undo passed');
	p=await launch('third');
	await p.click('#dp-license');
	await restore(p,code);
	await expect(p.locator('.dp-dialog p')).toContainText('installation limit');
	assert.equal(slots.size,2);
	console.log('Slot denial passed');
	offset=90000;
	unavailable=true;
	p=await launch('first');
	await expect(p.locator('#heal')).toBeVisible();
	offset=260000;
	p=await launch('first');
	await expect(p.locator('#dp-buy')).toBeVisible();
	await expect(p.locator('#heal')).toBeHidden();
	unavailable=false;
	await p.click('#dp-license');
	await p.click('[data-action=status]');
	await expect(p.locator('#dp-license')).toHaveText('Manage license');
	offset+=90000;
	revoked=true;
	p=await launch('first');
	await expect(p.locator('#dp-buy')).toBeVisible({timeout:30000});
	console.log('Offline grace, expiry, renewal and revocation passed');
	slots.clear();
	revoked=false;
	paid=false;
	offset=0;
	p=await launch('preview');
	const applyPurchase=await preview(p);
	await buy(p,'.dp-looks button:has-text("Unlock DearPaint+")');
	paid=true;
	await p.waitForTimeout(11000);
	await p.evaluate(()=>{
		for(let i=0;i<2;i++) globalThis.dispatchEvent(new Event('focus'));
	});
	await applyPurchase();
	assert.equal(slots.size,1);
	console.log('Purchase while previewing, repeated refresh, explicit Apply and Undo passed');
} finally {
	await context?.close();
	fs.rmSync(temp,{recursive:true,force:true});
	console.log(seen.join(' '));
}
