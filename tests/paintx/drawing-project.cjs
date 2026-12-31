/* global FileOpen */
const assert=require('node:assert/strict');
const fs=require('node:fs');

module.exports=async({p,tool,drag})=>{
	let discard=false;
	p.on('dialog',d=>d.type()==='beforeunload'?d.accept():discard?d.accept('DISCARD'):d.dismiss());
	const pixels=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
	const quick=method=>p.evaluate(method=>Layers.Base_gui.modules['file/'+method][method](),method);
	for(const skin of ['screen','floppy']){
		await p.reload();
		await p.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
		await p.click('#dp-skins');
		await p.click('[data-choice='+skin+']');
		await tool('brush');
		await drag([100,100],[200,200]);
		await p.waitForFunction(()=>AppConfig.layer.type==='brush'&&!AppConfig.layer.status);
		const first=await pixels();
		const print=await p.evaluate(()=>{
			const old=window.print;
			let data;
			try{
				window.print=()=>{data=document.querySelector('#print_canvas').toDataURL();};
				Layers.Base_gui.modules['file/print'].print();
			}finally{window.print=old;}
			return {data,clean:!document.querySelector('#print_canvas')};
		});
		assert.ok(print.data===first && print.clean);
		await quick('quicksave');
		await drag([120,160],[250,250]);
		assert.ok(first!==await pixels());
		const changed=await pixels();
		assert.equal(await quick('quickload'),false);
		assert.ok(await pixels()===changed);
		discard=true;
		assert.equal(await quick('quickload'),true);
		discard=false;
		await p.waitForFunction(data=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL()===data,first);
		console.log(skin,'manual quick save and reload, print canvas equality and cleanup passed');
		const failure=await p.evaluate(async()=>{
			const data=localStorage.getItem('quicksave_data');
			const write=Storage.prototype.setItem;
			try{
				Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError');};
				const save=Layers.Base_gui.modules['file/quicksave'].quicksave();
				const kept=localStorage.getItem('quicksave_data')===data;
				write.call(localStorage,'quicksave_data','{');
				const load=await Layers.Base_gui.modules['file/quickload'].quickload();
				return [save,kept,load];
			}finally{
				Storage.prototype.setItem=write;
				localStorage.setItem('quicksave_data',data);
			}
		});
		assert.deepEqual(failure,[false,true,false]);
		assert.ok(await pixels()===first);
		console.log(skin,'cancel, quota denial and damaged Quick Load preserved work');
		const shapes='rectangle ellipse triangle right_triangle romb polygon pentagon hexagon star heart arrow callout moon tear cylinder trapezoid parallelogram plus pie cog human'.split(' ');
		for(const name of shapes){
			await tool('shape');
			await p.click('#shapes_menu [data-key="'+name+'"]');
			await p.waitForFunction(name=>AppConfig.TOOL.name===name,name);
		}
		console.log(skin,'21 shape menu activations passed');
	}
	await tool("gradient");
	await drag([60,70],[310,220]);
	await p.waitForFunction(()=>AppConfig.layer.type==="gradient"&&!AppConfig.layer.status);
	await require("./reopen.cjs")(p,await p.evaluate(()=>JSON.parse(FileSave.export_as_json())),await pixels());
	console.log("Gradient project picker passed");
	await p.evaluate(async()=>{
		const data=JSON.parse(FileSave.export_as_json());
		for(const layer of [
			{type:'adjustment',data:{kind:'photo_finish',look:'Unknown',strength:50}},
			{type:'adjustment',data:{kind:'photo_finish',look:'Warm film',strength:101}},
			{type:'gradient',params:{}},
			{type:'pencil',params:{size:1},data:[[0,0],[null,1]]}
		]){
			const doc=structuredClone(data);
			Object.assign(doc.layers[0],layer,{render_function:null});
			let rejected=false;
			try{await FileOpen.parse_project(JSON.stringify(doc));}catch{rejected=true;}
			if(!rejected) throw Error('Expected invalid '+layer.type+' to be rejected');
		}
	});
	console.log('Invalid grade, gradient and pencil projects rejected');
	const legacy=fs.readFileSync('tests/smoke/fixtures/legacy-4.7.1.json','utf8');
	await p.evaluate(data=>FileOpen.load_json(data),legacy);
	assert.deepEqual(await p.evaluate(()=>[AppConfig.WIDTH,AppConfig.HEIGHT,AppConfig.layers.length,AppConfig.guides.length]),[1000,750,45,3]);
	await p.evaluate(()=>FileOpen.load_json(FileSave.export_as_json()));
	const migrated=await pixels();
	await p.evaluate(()=>FileOpen.load_json(FileSave.export_as_json()));
	assert.ok(await pixels()===migrated);
	console.log('Legacy 4.7.1 migration and repeat project pixels passed');
};
