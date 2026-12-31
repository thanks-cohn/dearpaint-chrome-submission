/* global FileOpen */
const assert=require('node:assert/strict');
const fs=require('node:fs');

module.exports=async ({p,tool,drag,menu})=>{
	const keys={brush:'b',pencil:'Shift+b',line:'Shift+l',bezier_curve:'p',erase:'e',fill:'Shift+g',pick_color:'i',shape:'u'};
	const active=id=>p.waitForFunction(name=>AppConfig.TOOL.name===name,id);
	const pixels=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
	p.on('dialog',d=>d.accept());
	for (const skin of ['screen','floppy']) {
		await p.reload();
		await p.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
		await p.click('#dp-skins');
		await p.click('[data-choice='+skin+']');
		for (const [width,height] of [[533,400],[800,600],[1280,720]]) {
			await p.setViewportSize({width,height});
			await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
			const controls=await p.evaluate(async ids=>Promise.all(ids.map(async id=>{
				const el=document.querySelector('#tools_container #'+id);
				const b=el.getBoundingClientRect();
				const icon=getComputedStyle(el,'::after').backgroundImage;
				const img=new Image();
				img.src=icon.slice(5,-2);
				await img.decode();
				return {id,title:el.title,shortcut:el.getAttribute('aria-keyshortcuts'),
					visible:document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el, x:b.x,y:b.y};
			})),Object.keys(keys));
			for (const item of controls) {
				assert.ok(item.visible && item.title && item.shortcut,JSON.stringify(item));
			}
			assert.equal(controls[0].y,controls[1].y);
			assert.ok(controls[1].x>controls[0].x);
			if (process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+'/'+skin+'-tools-'+width+'.png'});
		}
		for (const [id,key] of Object.entries(keys)) {
			await tool('select');
			await p.keyboard.press(key);
			await active(id==='shape'?(skin==='screen'?'rectangle':'ellipse'):id);
			await tool('select');
			await tool(id);
			if (id==='shape') await p.locator('[data-key=ellipse]').click();
			await active(id==='shape'?'ellipse':id);
			console.log(skin,id,key,'visible, shortcut and pointer passed');
		}
		for (const [id,x] of [['pencil',40],['brush',200]]) {
			await tool(id);
			const before=await pixels();
			await drag([x,70],[x+105,70],[x+105,185],[x,185],[x,70]);
			await p.waitForFunction(name=>AppConfig.layer.type===name&&!AppConfig.layer.status,id);
			const drawn=await pixels();
			assert.ok(drawn!==before);
			const column=await p.evaluate(x=>Array.from(FileSave.build_save_canvas('PNG','All').canvas.getContext('2d')
				.getImageData(x+50,62,1,16).data).filter((v,i)=>i%4===3 && v>0),x);
			if (id==='pencil') assert.deepEqual(column,[255]);
			else assert.ok(column.length>=3);
			await p.keyboard.press('Control+z');
			assert.ok(await pixels()===before);
			await p.keyboard.press('Control+Shift+z');
			assert.ok(await pixels()===drawn);
			await tool('fill');
			await p.evaluate(()=>{AppConfig.COLOR='#4d66cc'});
			await p.mouse.click(...await p.evaluate(x=>{
				const el=document.getElementById('canvas_minipaint'),b=el.getBoundingClientRect(),s=Layers.get_world_coords(0,0);
				return [b.left+el.clientLeft+(x+35-s.x)*AppConfig.ZOOM,b.top+el.clientTop+(125-s.y)*AppConfig.ZOOM];
			},x));
			await p.waitForFunction(()=>AppConfig.layer.type==='image');
			assert.ok(await pixels()!==drawn);
			await p.evaluate(()=>{AppConfig.COLOR='#000000'});
		}
		const painted=await pixels();
		const [file]=await Promise.all([p.waitForEvent('download'),menu('File','Save Project')]);
		const project=JSON.parse(fs.readFileSync(await file.path()));
		assert.ok(['pencil','brush'].every(id=>project.layers.some(l=>l.type===id)));
		await require("./reopen.cjs")(p,project,painted);
		await p.evaluate(project=>FileOpen.load_document(project,'test','Reopen'),project);
		assert.ok(await pixels()===painted);
		await menu('File','Export');
		await p.locator('input[name="type"][value^="PNG "]').check();
		const [png]=await Promise.all([p.waitForEvent('download'),p.locator('[data-id=popup_ok]:visible').click()]);
		const bytes=fs.readFileSync(await png.path());
		assert.equal(bytes.readUInt32BE(16),800);
		assert.equal(bytes.readUInt32BE(20),600);
		console.log(skin,'distinct widths, undo/redo, project download, reopen and PNG passed');
	}
};
