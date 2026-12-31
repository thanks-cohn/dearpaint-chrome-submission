// Keep the original four point keys for older projects. Extra cubics share
// the previous endpoint. Only points go in data (also used by transforms).
export function segments(data) {
	const list = [['start','cp1','cp2','end']];
	for (let i = 2; data['end'+i]; i++) {
		list.push([list.at(-1)[3], 'cp'+(2*i-1), 'cp'+(2*i), 'end'+i]);
	}
	return list;
}

export function interpolate(a, b, t) {
	return {x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t};
}

export function pathOf(layer) {
	const path = new Path2D();
	const {x,y,data} = layer;
	path.moveTo(x+data.start.x,y+data.start.y);
	for (const [,a,b,c] of segments(data)) {
		path.bezierCurveTo(x+data[a].x,y+data[a].y,x+data[b].x,y+data[b].y,x+data[c].x,y+data[c].y);
	}
	if (layer.params.closed) path.closePath();
	return path;
}

export function straighten(data) {
	const result = {...data};
	for (const [a,b,c,d] of segments(data)) {
		result[b] = interpolate(data[a],data[d],1/3);
		result[c] = interpolate(data[a],data[d],2/3);
	}
	return result;
}
