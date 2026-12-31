// Exercise the installed purchase button with every external request intercepted.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, expect } = require('@playwright/test');

async function checkRoute(dir) {
	const context = await chromium.launchPersistentContext('', {
		channel: 'chromium',
		headless: true,
		ignoreDefaultArgs: ['--disable-extensions'],
		args: ['--disable-extensions-except=' + dir, '--load-extension=' + dir,
			'--host-resolver-rules=MAP * ~NOTFOUND'],
	});
	try {
		const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
		const page = await context.newPage();
		const calls = [];
		await context.route(/^https?:/, async route => {
			const request = route.request();
			if (request.method() === 'POST') calls.push(request.url());
			await route.abort();
		});
		await page.goto(new URL('index.html', worker.url()).href);
		await page.bringToFront();
		await expect(page.locator('#dp-buy')).toHaveText('DearPaint+ $2.99');
		await page.click('#dp-buy');
		await expect.poll(() => calls.length, {timeout: 30000}).toBeGreaterThan(0);
		assert.deepEqual([...new Set(calls)], ['https://baracrmlfizliuujmdez.supabase.co/functions/v1/paintx-licensing']);
		console.log('Production purchase label and intercepted licensing destination passed');
	} finally {
		await context.close();
	}
}
checkRoute(path.resolve(process.argv[2])).catch(error => {
	console.error(error.name);
	process.exitCode = 1;
});
