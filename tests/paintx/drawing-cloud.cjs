/* global FileOpen */
const assert=require('node:assert/strict');

module.exports=async({p,tool,click,drag})=>{
	const action=async name=>{
		await tool('curve-controls');
		await p.getByRole('button',{name,exact:true}).click();
		await p.waitForFunction(()=>!AppConfig.need_render);
	};
	const color=value=>p.evaluate(value=>{AppConfig.COLOR=value},value);
	const output=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
	const pixel=(x,y)=>p.evaluate(([x,y])=>[...FileSave.build_save_canvas('PNG','All').canvas.getContext('2d').getImageData(x,y,1,1).data],[x,y]);
	const command=(module,method)=>p.evaluate(([key,fn])=>Layers.Base_gui.modules[key][fn](),[module,method]);
	p.on('dialog',d=>d.accept());
	for (const skin of ['screen','floppy']) {
		await p.reload();
		await p.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
		await p.click('#dp-skins');
		await p.click('[data-choice='+skin+']');
		await color('#172755');
		await tool('line');
		await drag([135,275],[135,145]);
		await action('Bend line');
		await drag([135,232],[34,232]);
		await drag([135,188],[40,145]);
		for (const [x,y,handleX,handleY] of [[260,125,195,85],[375,165,318,100],[365,275,410,221]]) {
			await action('Add node · click canvas');
			await click(x,y);
			const handle=await p.evaluate(()=>{
				const {x,y,data}=AppConfig.layer;
				const point=data["cp"+(Object.keys(data).filter(k=>k.startsWith("end")).length*2)];
				return [x+point.x,y+point.y];
			});
			await drag(handle,[handleX,handleY]);
		}
		await action('Close path');
		const id=await p.evaluate(()=>AppConfig.layer.id);
		const outline=await p.evaluate(()=>JSON.stringify(AppConfig.layer.data));
		await command('layer/lock','toggle');
		await command('layer/new','new');
		await p.waitForFunction(()=>AppConfig.layer.type===null);
		await command('layer/move','bottom');
		await tool('fill');
		await color('#83dcfa');
		await click(220,180);
		await p.waitForFunction(()=>AppConfig.layer.type==='image');
		assert.deepEqual(await pixel(220,180),[131,220,250,255]);
		assert.equal((await pixel(22,22))[3],0);
		assert.equal(await p.evaluate(id=>JSON.stringify(Layers.get_layer(id).data),id),outline);
		await tool('brush');
		await color('#5592e2');
		await p.evaluate(()=>{AppConfig.TOOL.attributes.size=45});
		await drag([55,265],[415,265]);
		await p.locator('#layer_composition').selectOption('source-atop');
		await p.waitForFunction(()=>AppConfig.layer.composition==='source-atop');
		assert.equal((await pixel(62,265))[3],0);
		await color('#172755');
		await p.evaluate(()=>{AppConfig.TOOL.attributes.size=18});
		await click(176,186);
		await click(289,186);
		await command('layer/raster','raster');
		await p.waitForFunction(()=>AppConfig.layer.type==='image');
		await tool('selection');
		await drag([153,163],[199,209]);
		await p.waitForFunction(()=>Selection.has_selection());
		await command('layer/duplicate','via_cut');
		await p.waitForFunction(()=>!Selection.has_selection());
		await tool('select');
		await drag([176,186],[185,205]);
		await p.waitForFunction(()=>!AppConfig.need_render);
		assert.deepEqual(await pixel(185,205),[23,39,85,255]);
		assert.deepEqual(await pixel(289,186),[23,39,85,255]);
		await p.evaluate(id=>Layers.select(id),id);
		await command('layer/lock','toggle');
		const original=await output();
		await drag([34,232],[55,222]);
		const revised=await output();
		assert.ok(original!==revised);
		await p.evaluate(()=>State.undo_action());
		assert.ok(await output()===original);
		await p.evaluate(()=>State.redo_action());
		assert.ok(await output()===revised);
		await p.evaluate(()=>FileOpen.load_document(JSON.parse(FileSave.export_as_json()),'test','Reopen'));
		assert.ok(await output()===revised);
		if (process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+'/'+skin+'-cloud.png'});
		console.log(skin,'cloud, locked outline, clipped shade, selected eye, revised handle and roundtrip passed');
	}
};
