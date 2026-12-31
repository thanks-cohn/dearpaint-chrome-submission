const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'dp-update-'));
const dir=path.join(root,'extension');
const profile=path.join(root,'profile');
async function run(source,first) {
	fs.cpSync(source,dir,{recursive:true});
	const c=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,ignoreDefaultArgs:['--disable-extensions'],
		args:['--host-resolver-rules=MAP * ~NOTFOUND','--disable-extensions-except='+dir,'--load-extension='+dir]});
	try {
		await c.route('https://**',r=>r.fulfill({body:'offline'}));
		await c.setOffline(true);
		const worker=c.serviceWorkers()[0]||await c.waitForEvent('serviceworker');
		const p=await c.newPage();
		await p.goto(new URL('index.html',worker.url()).href);
		await p.bringToFront();
		await p.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
		if(first){
			await p.click('#dp-skins');
			await p.click('[data-choice=floppy]');
			await p.click('#tools_container #brush');
			await p.mouse.move(270,195);
			await p.mouse.down();
			await p.mouse.move(370,225,{steps:6});
			await p.mouse.up();
			await p.waitForFunction(()=>AppConfig.layer.type==='brush'&&!AppConfig.layer.status);
			await p.evaluate(()=>localStorage.setItem('upgrade-fixture',FileSave.export_as_json()));
		} else {
			assert.equal(await p.getAttribute('body','data-skin'),'floppy');
			await p.evaluate(()=>window.FileOpen.load_document(JSON.parse(localStorage.getItem('upgrade-fixture')),'test','Old project'));
			await p.waitForSelector('#tools_container #pencil');
		}
		return await p.evaluate(()=>({id:location.hostname,pixels:FileSave.build_save_canvas('PNG','All').canvas.toDataURL(),version:chrome.runtime.getManifest().version}));
	} finally {await c.close();}
}
(async()=>{
	try {
		const old=await run(process.argv[2],true);
		fs.rmSync(dir,{recursive:true});
		const current=await run(process.argv[3],false);
		assert.equal(old.version,'0.3.0');
		assert.equal(current.version,'0.4.2');
		assert.equal(current.id,old.id);
		assert.ok(current.pixels===old.pixels);
		console.log('Same unpacked ID, 0.3.0 to 0.4.2, old project pixels and skin passed');
	} finally {fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
