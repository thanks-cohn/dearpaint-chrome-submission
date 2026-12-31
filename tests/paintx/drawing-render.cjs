// Exercise the committed ES modules directly. No server or external requests.
const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
	const browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--enable-unsafe-swiftshader','--host-resolver-rules=MAP * ~NOTFOUND']});
	try{
		const page=await browser.newPage();
		await page.route('**/*',r=>{
			const u=new URL(r.request().url());
			if(u.origin!=='https://drawing.test') return r.abort();
			if(u.pathname==='/') return r.fulfill({contentType:'text/html',body:'<title>Render test</title>'});
			if(!/^\/src\/js\/[a-z0-9_./-]+\.(m?js|json)$/.test(u.pathname)) return r.abort();
			return r.fulfill({path:path.resolve('.'+u.pathname),contentType:u.pathname.endsWith('.json')?'application/json':'text/javascript'});
		});
		await page.goto('https://drawing.test/');
		const results=await page.evaluate(async()=>{
			const {draw_bands,set_use_gl}=await import('/src/js/libs/distance-field.js');
			const contexts=[];
			const get=HTMLCanvasElement.prototype.getContext;
			HTMLCanvasElement.prototype.getContext=function(type,...args){
				const ctx=get.call(this,type,...args);
				if(type==='webgl2'&&ctx) contexts.push(ctx);
				return ctx;
			};
			const make=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
			const ring=make(256,256), ink=ring.getContext('2d');
			ink.arc(128,128,90,0,2*Math.PI);
			ink.fill();
			ink.clearRect(95,95,66,66);
			const band=source=>{
				const ctx=make(source.width,source.height).getContext('2d');
				draw_bands(source,12,[{ctx,from:0,to:12,color:[255,0,0]}]);
				return ctx;
			};
			const alpha=(c,x,y)=>c.getImageData(x,y,1,1).data[3];
			const check=ctx=>[alpha(ctx,99,128),alpha(ctx,128,128),alpha(ctx,128,34),alpha(ctx,128,6)];
			const before=band(ring);
			const gl=contexts[0];
			gl.getExtension('WEBGL_lose_context').loseContext();
			await new Promise(r=>setTimeout(r,100));
			const after=band(ring);
			set_use_gl(false);
			const cpu=band(ring);
			const faded=make(256,256);
			const f=faded.getContext('2d');
			f.globalAlpha=0.6;
			f.beginPath();f.ellipse(128,128,90,45,0,0,Math.PI*2);f.fill();
			const ellipse=band(faded);
			const wide=make(4096,2160);
			wide.getContext('2d').fillRect(40,40,4016,2080);
			const start=performance.now();
			const out=band(wide);
			const elapsed=Math.round(performance.now()-start);
			const row=out.getImageData(40,35,4016,1).data;
			return {lost:gl.isContextLost(),contexts:contexts.length,ring:[before,after,cpu].map(check),
				ellipse:[alpha(ellipse,128,78),alpha(ellipse,128,34)],elapsed,
				holes:row.filter((v,i)=>i%4===3&&v!==255).length,rgbaBytesPerCanvas:wide.width*wide.height*4};
		});
		console.log(results);
		assert.ok(results.lost && results.contexts>=2);
		for(const pixels of results.ring) assert.deepEqual(pixels,[255,0,255,0]);
		assert.deepEqual(results.ellipse,[255,0]);
		assert.equal(results.holes,0);
	}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
