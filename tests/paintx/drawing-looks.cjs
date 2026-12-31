/* global FileOpen */
const assert=require('node:assert/strict');
const fixture=require('./fixture.cjs');

module.exports=async ({p,tool,drag,click})=>{
	const paid=!!process.env.PLUS;
	const output=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
	const history=()=>p.evaluate(()=>State.action_history_index);
	const button=name=>p.locator('.dp-looks').getByRole('button',{name,exact:true}).click();
	const open=async()=>{
		await tool('dp-looks');
		await p.waitForSelector('.dp-looks .art canvas');
	};
	const undo=()=>p.evaluate(()=>State.undo_action());
	p.on('dialog',d=>d.accept());
	for (const skin of ['screen','floppy']) {
		for (const goal of ['White vinyl','Neon type','Warm film']) {
			await p.reload();
			await p.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
			await p.click('#dp-skins');
			await p.click('[data-choice='+skin+']');
			if (goal==='White vinyl') {
				await tool('brush');
				await drag([80,180],[200,90],[320,180],[200,270],[80,180]);
				await tool('fill');
				await p.evaluate(()=>{AppConfig.COLOR='#dc5648'});
				await click(190,160);
				await p.waitForFunction(()=>AppConfig.layer.type==='image');
			}
			else if (goal==='Neon type') {
				await tool('text');
				await click(110,110);
				await p.waitForFunction(()=>document.activeElement.id==='text_tool_keyboard_input');
				await p.keyboard.type('DearPaint Studio');
				await tool('select');
			}
			else {
				const chooser=p.waitForEvent('filechooser');
				await p.getByRole('button',{name:'Import Image',exact:true}).click();
				await (await chooser).setFiles(await fixture(p,320,220));
				await p.waitForFunction(()=>AppConfig.layer.type==='image' && !AppConfig.background_tasks);
			}
			const original=await output(), index=await history();
			if (process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+"/"+skin+"-"+goal.split(" ")[0]+"-before.png"});
			await open();
			await button(goal);
			await button('Compare');

			if (process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+'/'+skin+'-'+goal.split(' ')[0]+'.png'});
			assert.ok(await output()===original && await history()===index);
			if (!paid) {
				await button('Unlock DearPaint+ · $2.99 once');
				await p.waitForSelector('.dp-looks [role=status]:not(:empty)');
				assert.equal(await p.locator('.dp-looks').getByText('Apply',{exact:true}).count(),0);
			}
			await p.keyboard.press('Escape');
			await p.waitForSelector('.dp-looks',{state:'detached'});
			assert.ok(await output()===original && await history()===index);
			if (paid) {
				await open();
				await button(goal);
				await button('Save look');
				await button('Reset');
				await button('Load look');
				await button('Apply');
				await p.waitForFunction(n=>State.action_history_index===n+1,index);
				const after=await output();
				if(goal==="Warm film") await require("./reopen.cjs")(p,await p.evaluate(()=>JSON.parse(FileSave.export_as_json())),after);
				assert.ok(after!==original);
				await undo();
				assert.ok(await output()===original);
				await p.evaluate(()=>State.redo_action());
				assert.ok(await output()===after);
				await p.evaluate(()=>FileOpen.load_document(JSON.parse(FileSave.export_as_json()),'test','Reopen'));
				assert.ok(await output()===after);
				if(goal==='Warm film') {
					await open();
					await button('Silver print');
					await button('Apply');
					await p.waitForFunction(()=>AppConfig.layer.data.look==='Silver print');
					assert.ok(await output()!==after);
				}
			}
			console.log(skin,goal,paid?'Plus':'Free','PASS');
		}
	}
};
