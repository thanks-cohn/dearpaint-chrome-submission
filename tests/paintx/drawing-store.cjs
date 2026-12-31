// Original local sample art, captured through the installed editor.
const assert=require('node:assert/strict');
module.exports=async ({p,tool})=>{
	assert.ok(process.env.SHOTS);
	await p.setViewportSize({width:1280,height:800});
	const sample=await p.evaluate(()=>{
		const canvas=Object.assign(document.createElement('canvas'),{width:760,height:540});
		const c=canvas.getContext('2d');
		const ink='#232345', cream='#fff4db', coral='#ff684d', gold='#ffc74f';
		const path=(d,color,line=0)=>{
			const shape=new Path2D(d);
			c.fillStyle=color;
			c.fill(shape);
			if(line){c.lineWidth=line;c.strokeStyle=ink;c.stroke(shape);}
		};
		const circle=(x,y,r,color)=>{
			c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
		};
		c.lineJoin='round';
		circle(380,270,216,'#8ddbd1');
		circle(495,185,88,gold);
		for(const [x,y,r] of [[172,172,25],[527,375,30],[578,335,13],[250,108,13],[557,125,15],[195,351,10]]){
			c.save();c.translate(x,y);c.scale(r,r);
			path('M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1',cream);
			c.restore();
		}
		path('M245 298 Q205 262 228 200 L210 105 Q207 80 232 92 L316 140 Q359 128 406 144 L496 102 Q517 94 513 119 L486 218 Q505 274 460 309 Q445 371 475 412 Q377 479 260 417 Q289 346 245 298Z',coral,9);
		path('M222 243 Q287 229 351 281 Q408 225 486 241 Q487 326 354 340 Q222 308 222 243',cream);
		path('M236 129 L286 157 L246 182Z M477 137 L433 161 L468 186Z',ink);
		for(const x of [294,413]){
			circle(x,223,13,ink);circle(x-3,219,4,cream);circle(x+(x<350?-28:28),253,10,'#ff967d');
		}
		path('M333 269 Q350 262 371 269 Q366 291 352 292 Q337 289 333 269',ink);
		path('M244 302 Q347 347 469 300 L483 340 Q341 388 233 341Z',gold,8);
		path('M429 350 Q510 316 543 391 L501 382 L492 416 Q485 370 429 350Z',gold,8);
		path('M249 423 Q184 372 127 418 Q197 416 212 465 Q323 535 510 437 Q562 409 596 455 Q610 533 342 502 Q286 495 249 423Z',coral,9);
		path('M133 416 Q202 378 259 435 L219 434 L237 454 L210 446 Q191 413 133 416',cream,5);
		return canvas.toDataURL().split(',')[1];
	});
	const picker=p.waitForEvent('filechooser');
	await p.getByRole('button',{name:'Import Image',exact:true}).click();
	await (await picker).setFiles({name:'Fox.png',mimeType:'image/png',buffer:Buffer.from(sample,'base64')});
	await p.waitForFunction(()=>AppConfig.layer.type==='image' && !AppConfig.background_tasks && !AppConfig.need_render);
	const capture=async name=>p.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
	await tool('brush');
	await p.getByText('You can also drag and drop items into browser.',{exact:false}).waitFor({state:'hidden'});
	await capture('01-editor');
	await tool('dp-looks');
	await p.getByRole('button',{name:'White vinyl',exact:true}).click();
	await p.waitForFunction(()=>document.querySelector('.dp-looks .art canvas')?.width>0);
	await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
	await capture('02-preview');
	await p.keyboard.press('Escape');
	await p.click('#dp-skins');
	await p.click('[data-choice=floppy]');
	await p.waitForSelector('#dp-mascot[data-ready=floppy]');
	await capture('03-floppy');
	await tool('dp-looks');
	await p.getByRole('button',{name:'Neon type',exact:true}).click();
	await p.waitForFunction(()=>document.querySelector('.dp-looks .art canvas')?.width>0);
	await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
	await capture('04-neon-preview');
	await p.getByRole('button',{name:'Warm film',exact:true}).click();
	await p.waitForFunction(()=>document.querySelector('.dp-looks .art canvas')?.width>0);
	await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
	await capture('05-warm-film-preview');
};
