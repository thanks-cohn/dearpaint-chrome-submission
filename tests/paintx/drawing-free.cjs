/* global FileOpen */
const assert=require('node:assert/strict');

module.exports=async ({p,drag,tool,click})=>{
	const action=async name=>{
		await tool('curve-controls');
		await p.getByRole('button',{name,exact:true}).click();
		await p.waitForFunction(()=>!AppConfig.need_render);
	};
	const pixel=(x,y)=>p.evaluate(([x,y])=>Array.from(FileSave.build_save_canvas('PNG','All').canvas.getContext('2d').getImageData(x,y,1,1).data),[x,y]);
	const output=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
	const data=()=>p.evaluate(()=>AppConfig.layer.data);
	const undo=()=>p.evaluate(()=>State.undo_action());
	const color=value=>p.evaluate(value=>{AppConfig.COLOR=value},value);
	const reset=async skin=>{
		await p.reload();
		await p.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
		await p.click('#dp-skins');
		await p.click('[data-choice='+skin+']');
	};
	p.on('dialog',dialog=>dialog.accept());
	for (const skin of ['screen','floppy']) {
		await reset(skin);
		await action('New line');
		await drag([60,80],[240,80]);
		await action('Bend line');
		await drag([120,80],[120,35]);
		await drag([180,80],[180,40]);
		assert.ok((await data()).cp1.y < -30 && (await data()).cp2.y < -30);
		await drag([240,80],[250,90]);
		assert.ok((await data()).end.x>180);
		await action('Add node · click canvas');
		await click(220,200);
		await action('Close path');
		await color('#ff3300');
		await action('Use current fill');
		assert.deepEqual(await pixel(170,110),[255,51,0,255]);
		const filled=await output();
		await undo();
		assert.notEqual(await output()===filled,true);
		await p.evaluate(()=>State.redo_action());
		assert.ok(await output()===filled);
		await p.evaluate(()=>FileOpen.load_document(JSON.parse(FileSave.export_as_json()),'test','Reopen'));
		assert.ok(await output()===filled);
		await action('Edit handles');
		const before=await data();
		await drag([120,35],[130,60]);
		assert.notDeepEqual((await data()).cp1,before.cp1);
		await undo();
		assert.deepEqual((await data()).cp1,before.cp1);
		await action('Path to selection');
		assert.ok(await p.evaluate(()=>Selection.has_selection()));
		console.log(skin,'path, fill, undo/redo, project, handles and selection passed');
		for (const name of ['brush','pencil','soft']) {
			await reset(skin);
			await tool(name==='soft'?'brush':name);
			await color('#000000');
			if(name==='soft') await p.evaluate(()=>{AppConfig.TOOL.attributes.hardness.value=35;AppConfig.TOOL.attributes.size=14});
			await drag([30,30],[150,30],[150,150],[30,150],[30,30]);
			const ink=await output();
			const edge=[];
			for (let y=26;y<=34;y++) edge.push(await pixel(80,y));
			const strongest=edge.reduce((best,rgba,i)=>rgba[3]>edge[best][3]?i:best,0);
			assert.ok(edge[strongest][3]>170);
			assert.equal(edge[strongest][0],0);
			await tool('fill');
			await color('#ff3300');
			await click(80,80);
			await p.waitForFunction(()=>AppConfig.layer.type==='image');
			assert.deepEqual(await pixel(80,80),[255,51,0,255]);
			assert.equal((await pixel(15,15))[3],0);
			assert.ok((await pixel(80,26+strongest))[0]<85);
			await undo();
			assert.ok(await output()===ink);
			console.log(skin,name,'loop fill and undo passed');
		}
	}
};
