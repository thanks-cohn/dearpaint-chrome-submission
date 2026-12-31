const assert=require('node:assert/strict');

// A fresh tab prevents rejected imports from accidentally passing a pixel comparison.
module.exports=async function reopen(page,project,expected){
	const other=await page.context().newPage();
	try{
		await other.goto(page.url());
		await other.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
		const [picker]=await Promise.all([other.waitForEvent('filechooser'),other.evaluate(()=>window.FileOpen.project())]);
		await picker.setFiles({name:'drawing.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
		await other.waitForFunction(count=>AppConfig.layers.length===count&&AppConfig.layers.some(l=>l.type)&&!AppConfig.background_tasks&&!AppConfig.need_render ||
			document.body.innerText.includes('Unsupported or damaged DearPaint project.'),project.layers.length);
		assert.deepEqual(await other.evaluate(()=>AppConfig.layers.map(l=>l.type)),project.layers.map(l=>l.type));
		assert.ok(await other.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL())===expected);
	}finally{await other.close();await page.bringToFront();}
};
