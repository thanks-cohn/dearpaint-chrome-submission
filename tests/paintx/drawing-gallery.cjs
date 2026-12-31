const assert=require('node:assert/strict');
const fixture=require('./fixture.cjs');

module.exports=async({p,menu})=>{
	const chooser=p.waitForEvent('filechooser');
	await menu('File','Import Image');
	await (await chooser).setFiles(await fixture(p,320,200));
	await p.waitForFunction(()=>AppConfig.layer.type==='image' && !AppConfig.background_tasks);
	const output=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
	const original=await output();
	const supported=await p.evaluate(async()=>{
		const results={};
		for (const format of ['BMP','AVIF']) {
			try {
				const data=await FileSave.encode(document.createElement('canvas'),format,.9);
				results[format]=data.type;
			} catch {results[format]='unsupported';}
		}
		return results;
	});
	for (const [name,mime] of Object.entries(supported)) assert.ok(['unsupported','image/'+name.toLowerCase()].includes(mime));
	console.log('Native formats',supported);
	if (!process.env.PLUS) {
		await p.evaluate(()=>{
			for(const key of ['edge','oil','pencil','denoise','browser']) Layers.Base_gui.modules['effects/'+key][key]();
		});
		assert.equal(await p.locator('#popups .popup').count(),0);
		assert.ok(await output()===original);
		return;
	}
	await p.evaluate(()=>Layers.Base_gui.modules['effects/browser'].browser());
	const items=p.locator('.effects_browser .item[data-target]');
	assert.equal(await items.count(),20);
	const search=p.locator('.effects_search');
	await search.fill('oil');
	assert.equal(await p.locator('.effects_browser .item[data-target]:visible').count(),1);
	await p.locator('.effects_browser .item[data-target]:visible').click();
	await p.locator('[data-id=popup_cancel]:visible').click();
	assert.ok(await output()===original);
	if (process.env.NO_GL) {
		await p.evaluate(()=>Layers.Base_gui.modules['effects/swirl'].swirl());
		await p.locator('[data-id=popup_ok]:visible').click();
		assert.ok(await output()===original);
		console.log('No WebGL preserved image');
	}
	await menu('File','Batch Studio');
	const batch=p.locator('.px-batch');
	await batch.locator('#look').selectOption('Cool light');
	await batch.locator('#strength').fill('62');
	await batch.locator('#width').fill('150');
	await batch.locator('#height').fill('120');
	const input=await fixture(p,160,100);
	await batch.locator('#sources').setInputFiles([input,input]);
	await batch.locator('#run').click();
	await p.waitForFunction(()=>document.querySelectorAll('.px-batch a').length===2);
	const files=await batch.locator('a').evaluateAll(list=>list.map(a=>a.download));
	assert.equal(new Set(files).size,2);
	await batch.locator('#done').click();
	assert.ok(await output()===original);
	console.log('Gallery, search, cancel, graded copies and duplicate filenames passed');
};
