const assert=require('node:assert/strict');

module.exports=async({p,tool,click})=>{
	p.on('dialog',d=>d.accept());
	const title=async(text,y)=>{
		await tool('text');
		await click(40,y);
		await p.waitForFunction(()=>document.activeElement.id==='text_tool_keyboard_input');
		await p.keyboard.type(text);
		await tool('select');
	};
	const button=name=>p.locator('.dp-looks').getByRole('button',{name,exact:true}).click();
	const styles=()=>p.evaluate(()=>AppConfig.layer.styles);
	const command=name=>p.evaluate(name=>Layers.Base_gui.modules['layer/style'][name](),name);
	await title('DearPaint illustration studio',90);
	await tool('dp-looks');
	await button('Neon type');
	await button('Save look');
	await button('Apply');
	await p.waitForFunction(()=>AppConfig.layer.styles?.outer_glow);
	const first=await styles();
	await command('copy');
	await title('Second title',260);
	assert.ok(!(await styles())?.outer_glow);
	await command('paste');
	assert.deepEqual(await styles(),first);
	await command('clear');
	assert.ok(!(await styles())?.outer_glow);
	await p.reload();
	await p.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
	await title('Different project',125);
	await tool('dp-looks');
	await button('White vinyl');
	await button('Load look');
	await button('Apply');
	await p.waitForFunction(()=>AppConfig.layer.styles?.outer_glow);
	assert.deepEqual(await styles(),first);
	console.log('Copied to another title, cleared and reused saved neon on a new project');
};
