const assert=require('node:assert/strict');
const path=require('node:path');
module.exports=async({p,tool,click})=>{
	await tool('text');
	const chooser=p.waitForEvent('filechooser');
	await p.locator('#action_attributes #font').selectOption('[Load local font...]');
	await (await chooser).setFiles(path.resolve('extension/fonts/LiberationMono-Regular.ttf'));
	await p.waitForFunction(()=>AppConfig.TOOL.attributes.font.value.startsWith('Local '));
	await click(90,110);
	await p.keyboard.type('DearPaint');
	await tool('select');
	const text=await p.evaluate(()=>JSON.parse(FileSave.export_as_json()));
	assert.ok(JSON.stringify(text.layers).includes('Local LiberationMono-Regular'));
	assert.deepEqual(text.user_fonts,{});
	console.log('Local font file, text layer and metadata only passed');
};
