export const grades = ['Warm film','Cool light','Silver print'];

// Keep the same noise field on repaint and export. Use document coordinates
// rather than viewport coordinates for both the vignette and the noise seed.
export function grade(ctx, data, width, height, options = {}) {
	if (!grades.includes(data.look) || !Number.isFinite(data.strength)) return;
	const amount = Math.min(100, Math.max(0,data.strength)) / 100 * (options.opacity ?? 1);
	const mask = options.mask;
	const area = mask || {x:0,y:0,width:ctx.canvas.width,height:ctx.canvas.height};
	const m = ctx.getTransform().inverse();
	const warmth = data.look === grades[0] ? 1 : data.look === grades[1] ? -1 : 0;
	for (let top = 0; top < area.height; top += 128) {
		const rows = Math.min(128,area.height-top);
		const image = ctx.getImageData(area.x,area.y+top,area.width,rows);
		const alpha = mask?.canvas.getContext('2d').getImageData(0,top,area.width,rows).data;
		const p = image.data;
		for (let i=0; i<p.length; i+=4) {
			if (!p[i+3]) continue;
			const x = area.x + (i/4)%area.width + .5;
			const y = area.y + top + Math.floor(i/4/area.width) + .5;
			const u = x*m.a+y*m.c+m.e, v=x*m.b+y*m.d+m.f;
			const r = (u/width-.5)**2+(v/height-.5)**2;
			let seed = Math.imul(Math.floor(u),374761393) ^ Math.imul(Math.floor(v),668265263);
			seed = Math.imul(seed ^ (seed >>> 13),1274126177);
			const grain = ((seed >>> 24)-128)*.065;
			const t = amount*(alpha ? alpha[i+3]/255 : 1);
			const gray = .2126*p[i]+.7152*p[i+1]+.0722*p[i+2];
			for (let c=0;c<3;c++) {
				const value = ((warmth ? p[i+c] : gray)-128)*1.13+128+warmth*(1-c)*20;
				p[i+c] += t*(value*(1-.6*r)+grain-p[i+c]);
			}
		}
		ctx.putImageData(image,area.x,area.y+top);
	}
}
