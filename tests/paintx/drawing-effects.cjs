const assert = require('node:assert/strict');
const fixture = require('./fixture.cjs');

module.exports = async ({p}) => {
	const chooser = p.waitForEvent('filechooser');
	await p.getByRole('button',{name:'Import Image',exact:true}).click();
	await (await chooser).setFiles(await fixture(p,240,180));
	await p.waitForFunction(()=>AppConfig.layer.type==='image' && !AppConfig.background_tasks);
	const output = () => p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
	const initial = await output();
	const names = 'blueprint denoise dot_screen edge emboss gradient_map grains heatmap hexagonal_pixelate lens_blur mosaic motion_blur oil pencil solarize swirl tilt_shift unsharp_mask vignette zoom_blur';
	const failed = [];
	for (const name of names.split(' ')) {
		try {
			for (const decision of ['cancel','ok','ok']) {
				await p.evaluate(key=>Layers.Base_gui.modules['effects/'+key][key](),name);
				await p.locator('[data-id=popup_'+decision+']:visible').click();
				await p.waitForFunction(()=>!AppConfig.background_tasks && !AppConfig.need_render);
				if (decision === 'ok') {
					assert.ok(await output()!==initial,'no pixel change');
					await p.evaluate(()=>State.undo_action());
				}
				assert.ok(await output()===initial,'original changed');
			}
			console.log(name,'PASS');
		} catch (error) {
			console.log(name,error.message.slice(0,130));
			failed.push(name);
			await p.keyboard.press('Escape');
			if (await output()!==initial) await p.evaluate(()=>State.undo_action());
		}
	}
	assert.deepEqual(failed,[]);
};
