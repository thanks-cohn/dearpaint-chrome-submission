import config from './config.js';
import app from './app.js';
import {canUse} from './unlimited/features.mjs';

const modes = ['Off','Horizontal','Vertical','Both axes','Radial','Kaleidoscope'];
let settings = null;

function transforms({mode,x,y,count}) {
	const center = new DOMMatrix().translateSelf(x,y);
	const result = [];
	if (['Horizontal','Both axes'].includes(mode)) result.push(center.scale(-1,1));
	if (['Vertical','Both axes'].includes(mode)) result.push(center.scale(1,-1));
	if (mode==='Both axes') result.push(center.scale(-1,-1));
	if (mode==='Radial' || mode==='Kaleidoscope') {
		for (let i=1;i<count;i++) {
			const matrix=center.rotate(i*360/count);
			if (mode==='Kaleidoscope' && i%2) matrix.scaleSelf(1,-1);
			result.push(matrix);
		}
	}
	return result.map(matrix=>matrix.translateSelf(-x,-y));
}

// Persist generated strokes in the existing vector format, including pressure.
export function repeats() {
	if (!settings || settings.width!==config.WIDTH || settings.height!==config.HEIGHT) return [];
	if (modes.indexOf(settings.mode)>3 && !canUse('tool/brush_repeat')) return [];
	return transforms(settings);
}

export function patternDialog() {
	const {WIDTH:width,HEIGHT:height}=config;
	const dialog=document.createElement('dialog');
	dialog.className='dp-looks';
	dialog.innerHTML=`<h2>Brush symmetry</h2>
		<p>Choose an axis or a center for new brush strokes.</p>
		<select aria-label="Symmetry"></select>
		<label>X <input name="x" type="number" min="0" max="${width}" value="${Math.round(width/2)}"></label>
		<label>Y <input name="y" type="number" min="0" max="${height}" value="${Math.round(height/2)}"></label>
		<label>Copies <input name="count" type="number" min="2" max="16" value="6"></label>
		<div class="art"><canvas width="360" height="200"></canvas></div>
		<button>Use brush</button><button>Back to drawing</button>`;
	const select=dialog.querySelector('select');
	const [apply,cancel]=dialog.querySelectorAll('button');
	const ctx=dialog.querySelector('canvas').getContext('2d');
	const inputs=Array.from(dialog.querySelectorAll('input'));
	const paid=()=>canUse('tool/brush_repeat');
	for (const [i,mode] of modes.entries()) select.add(new Option(mode+(i>3?' · Plus':''),mode));
	if (settings?.width===width && settings.height===height) {
		select.value=settings.mode;
		for (const input of inputs) input.value=settings[input.name];
	}
	const read=()=>({width,height,mode:select.value,...Object.fromEntries(inputs.map(i=>[i.name,i.valueAsNumber]))});
	const draw=()=>{
		const value=read();
		const premium=select.selectedIndex>3;
		inputs[2].parentElement.hidden=!premium;
		apply.disabled=(premium&&!paid()) || inputs.some(i=>!i.value || !i.validity.valid);
		apply.textContent=premium&&!paid()?'DearPaint+ · $2.99 once':'Use brush';
		ctx.clearRect(0,0,360,200);
		if (inputs.some(i=>!i.value || !i.validity.valid)) return;
		ctx.save();
		ctx.scale(360/width,200/height);
		const r=Math.min(width,height)/4;
		const group=config.layer.type==='brush' && config.layer.data.at(-1);
		for (const m of [new DOMMatrix(),...transforms(value)]) {
			ctx.save();
			ctx.transform(m.a,m.b,m.c,m.d,m.e,m.f);
			ctx.strokeStyle='#77e3c6';
			ctx.lineWidth=width/160;
			ctx.beginPath();
			if (group?.length) {
				for (const [x,y] of group) ctx.lineTo(x+config.layer.x,y+config.layer.y);
			}
			else {
				ctx.moveTo(value.x+r,value.y);
				ctx.quadraticCurveTo(value.x+r,value.y-r,value.x+r/3,value.y-r/2);
			}
			ctx.stroke();
			ctx.restore();
		}
		ctx.restore();
	};
	dialog.oninput=draw;
	dialog.onkeydown=e=>e.stopPropagation();
	cancel.onclick=()=>dialog.close();
	apply.onclick=()=>{
		if (apply.disabled || (select.selectedIndex>3 && !paid())) return;
		settings=read();
		dialog.close();
		app.GUI.GUI_tools.activate_tool('brush');
	};
	dialog.onclose=()=>dialog.remove();
	document.body.append(dialog);
	dialog.showModal();
	draw();
}
