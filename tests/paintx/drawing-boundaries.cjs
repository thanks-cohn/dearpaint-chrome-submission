/* global FileOpen */
const assert=require('node:assert/strict');

module.exports=async ({p,tool,click,drag})=>{
	const load=async opts=>p.evaluate(async({gap,split,rotated,locked,hidden})=>{
		const width=320,height=240;
		const image=()=>Object.assign(document.createElement('canvas'),{width,height});
		const ink=image(), ctx=ink.getContext('2d');
		ctx.lineWidth=2;
		ctx.strokeRect(40,40,60,60);
		ctx.strokeRect(165,40,60,60);
		ctx.strokeRect(80,145,110,30);
		if (gap) ctx.clearRect(66,38,1,4);
		if (split) ctx.clearRect(42,38,56,4);
		const layers=[{id:1,type:'image',locked:true,name:'Ink',order:3,width,height},
			{id:2,type:null,order:1,name:'Paint',locked,visible:!hidden}];
		const data=[{id:1,data:ink}];
		if (split) layers.push({id:3,type:'bezier_curve',is_vector:true,order:2,x:0,y:0,name:'Curve',color:'#000000',
			render_function:['bezier_curve','render'],params:{size:2},
			data:{start:{x:40,y:40},cp1:{x:60,y:40},cp2:{x:80,y:40},end:{x:100,y:40}}});
		if (rotated) {
			Object.assign(layers[1],{type:'image',x:10,y:10,width:200,height:200,rotate:90});
			data.push({id:2,data:Object.assign(image(),{width:100,height:100})});
		}
		await FileOpen.load_document({info:{width,height,layer_active:2},layers,data},'fixture','Ink');
		AppConfig.COLOR='#ee2211';
	},opts);
	const ink=()=>p.evaluate(()=>Layers.get_layer(1).link.toDataURL());
	const color=(x,y)=>p.evaluate(([x,y])=>[...FileSave.build_save_canvas('PNG','All').canvas.getContext('2d').getImageData(x,y,1,1).data],[x,y]);
	const red=[238,34,17,255], empty=[0,0,0,0];
	for (const skin of ['screen','floppy']) {
		await p.click('#dp-skins');
		await p.click('[data-choice='+skin+']');
		for (const mode of ['auto','reference','split','gap','closed','selection','rotated','locked','hidden']) {
			await load({gap:mode==='gap'||mode==='closed',[mode]:true});
			await tool('fill');
			if (process.env.HIDPI) {
				await p.evaluate(()=>Layers.Base_gui.GUI_preview.zoom(200));
				await p.waitForFunction(()=>AppConfig.ZOOM===2 && !AppConfig.need_render);
			}
			await p.evaluate(async mode=>{
				const a=AppConfig.TOOL.attributes;
				a.sample.value=mode==='reference'?'#1 Ink':mode==='rotated'?'Visible':'Auto';
				a.gap.value=mode==='closed'?1:0;
				if (mode==='selection') await Selection.select_rect(45,45,35,35);
			},mode);
			const original=await ink();
			const index=await p.evaluate(()=>State.action_history_index);
			await click(61,61);
			await p.waitForFunction(()=>!AppConfig.need_render);
			const blocked=mode==='locked'||mode==='hidden';
			assert.deepEqual(await color(61,61),blocked?empty:red,mode);
			assert.deepEqual(await color(200,70),empty,mode);
			assert.deepEqual(await color(12,12),mode==='gap'?red:empty,mode);
			if (mode==='selection') assert.deepEqual(await color(90,90),empty);
			assert.equal(await ink()===original,true);
			assert.equal(await p.evaluate(()=>State.action_history_index),index+(blocked?0:1));
			if (!blocked) await p.evaluate(()=>State.undo_action());
			assert.deepEqual(await color(61,61),empty);
			console.log(skin,mode,'locked ink, boundaries and undo passed');
		}
		await load({});
		await tool('brush');
		await p.getByRole('button',{name:'Mirror',exact:true}).click();
		await p.getByLabel('Symmetry').selectOption(process.env.PLUS?'Radial':'Horizontal');
		await p.getByRole('button',{name:'Use brush'}).click();
		await drag([30,125],[50,125]);
		assert.equal(await p.evaluate(()=>AppConfig.layer.data.length),process.env.PLUS?6:2);
		if (!process.env.PLUS) assert.deepEqual(await color(280,125),red);
		console.log(skin,'brush symmetry passed');
	}
};
