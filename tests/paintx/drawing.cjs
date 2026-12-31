const {chromium} = require('@playwright/test');
const assert = require('node:assert/strict');
const path = require('node:path');
const dir = path.resolve(process.argv[2]);
const suites = process.argv.slice(3);

(async()=>{
	const sandbox = process.env.PLUS || process.env.EXPIRED;
	let seed;
	if (sandbox) {
		assert.equal(dir,path.resolve('build/fast'));
		const {installFixture} = await import('./drawing-fixture.mjs');
		seed = await installFixture(!!process.env.EXPIRED);
	}
	for (const suite of suites) {
		const c=await chromium.launchPersistentContext('',{
			deviceScaleFactor:process.env.HIDPI?2:1,
			executablePath:chromium.executablePath(),headless:true,ignoreDefaultArgs:['--disable-extensions'],
			args:['--host-resolver-rules=MAP * ~NOTFOUND',process.env.NO_GL?'--disable-webgl':'--enable-unsafe-swiftshader','--disable-extensions-except='+dir,'--load-extension='+dir],
		});
		try {
			await c.route('https://**',r=>r.fulfill({body:'offline'}));
			await c.setOffline(true);
			const worker=c.serviceWorkers()[0]||await c.waitForEvent('serviceworker');
			const p=await c.newPage();
			p.setDefaultTimeout(15000);
			const errors=[];
			p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
			await p.goto(new URL('index.html',worker.url()).href);
			await p.bringToFront();
			await p.waitForFunction(()=>window.Layers&&!AppConfig.need_render);
			const point=(x,y)=>p.evaluate(([x,y])=>{
				const el=document.querySelector('#canvas_minipaint'), b=el.getBoundingClientRect(), s=Layers.get_world_coords(0,0);
				return [b.left+el.clientLeft+(x-s.x)*AppConfig.ZOOM,b.top+el.clientTop+(y-s.y)*AppConfig.ZOOM];
			},[x,y]);
			const click=async(x,y)=>p.mouse.click(...await point(x,y));
			const drag=async(...pts)=>{
				await p.mouse.move(...pts.shift());
				await p.mouse.down();
				for(const pt of pts) await p.mouse.move(...pt,{steps:8});
				await p.mouse.up();
			};
			const tool=id=>p.locator('#tools_container #'+id).click();
			const menu=async(name,item)=>{
				await p.getByRole('menuitem',{name,exact:true}).click();
				await p.locator('#main_menu').getByText(item,{exact:true}).click();
			};
			if (seed) await seed(p);
			console.log(suite,await p.locator('#tools_container #heal').evaluate(el=>[el.style.display,el.offsetWidth,el.offsetHeight]));
			assert.equal(await p.locator('#tools_container #heal').isVisible(),!!process.env.PLUS);
			const drawing=suite.startsWith('drawing-');
			await require('./'+suite+'.cjs')({p,tool,click,point,page:p,menu,
				drag:drawing?async(...pts)=>drag(...await Promise.all(pts.map(pt=>point(...pt)))):drag});
			assert.deepEqual(errors,[]);
			console.log(suite,'passed');
		} finally {await c.close();}
	}
})().catch(e=>{console.error(e);process.exitCode=1});
