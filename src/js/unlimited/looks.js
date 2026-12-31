import app from '../app.js';
import config from '../config.js';
import {get_default_style,normalize_styles,render_styles} from '../libs/layer-styles.js';
import {canUse} from './features.mjs';
import {grade,grades} from './finish.mjs';
import {NO_POSITION} from '../modules/layer/mask.js';

const names = ['White vinyl','Dark badge','Peach sticker','Neon type','Vintage ink','Raised title',...grades];
const key = 'dearpaint.look.v1';
const canvas = (width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const style = (type,values)=>({...get_default_style(type),...values});
function stack(look,strength,unit) {
	const size = Math.max(1,Math.round(unit*strength/100));
	const shadow = style('drop_shadow',{opacity:45,distance:size,size:size*2});
	const index = names.indexOf(look);
	if (index<3) return {
		stroke:style('stroke',{size,color:['#ffffff','#232036','#ffb791'][index]}),drop_shadow:shadow,
	};
	if (index===3) return {
		outer_glow:style('outer_glow',{color:'#00eaff',spread:25,size:size*3}),
		color_overlay:style('color_overlay',{color:'#edffff'}),
		stroke:style('stroke',{color:'#1988ef',size:Math.max(1,Math.round(size/3))}),
	};
	if (index===4) return {
		color_overlay:style('color_overlay',{color:'#ffca82'}),
		stroke:style('stroke',{color:'#903833',size}),
		drop_shadow:{...shadow,size:0,color:'#253655',opacity:100,distance:size*2},
	};
	return {bevel:style('bevel',{style:'emboss',size,depth:275}),drop_shadow:shadow};
}

export async function openLooks() {
	if (document.querySelector('.dp-looks')) return;
	await app.GUI.finish_tool_changes();
	const layer=config.layer;
	const editing=layer.type==='adjustment' && layer.data?.kind==='photo_finish';
	const subject=editing ? app.Layers.find_previous(layer.id) : layer;
	const targets=app.Layers.get_selected_top_layers();
	if (!targets.length) targets.push(layer);
	const last=()=>app.State.action_history[app.State.action_history_index-1];
	const previous=last();
	const valid=()=>config.layer===layer && previous===last() && config.layers.includes(layer);
	const paid=()=>canUse('layer/style.paste') && canUse('layer/adjustment.edit');
	const dialog=document.createElement('dialog');
	dialog.className='dp-looks';
	dialog.innerHTML=`
		<h2>DearPaint+ · Finishing studio</h2>
		<p class="hint"></p><div class="looks"></div>
		<div class="art"></div>
		<label>Strength <input type="range" min="1" max="100" value="75"></label>
		<button class="compare">Compare</button><button class="reset">Reset</button>
		<p role="status"></p><div class="choices"></div>
		<button class="back">Back to drawing</button>`;
	const find=s=>dialog.querySelector(s);
	const status=find('[role=status]');
	const range=find('input');
	for (const event of ['keydown','keyup','paste','drop']) dialog.addEventListener(event,e=>e.stopPropagation());
	const close=()=>dialog.close();
	find('.back').onclick=close;
	dialog.onclose=()=>{observer.disconnect();dialog.remove();};
	document.body.append(dialog);
	dialog.showModal();
	const observer=new MutationObserver(()=>{if (dialog.open) choices();});
	if (!subject?.type || subject.type==='adjustment' || !app.Layers.is_layer_visible(subject)) {
		find('.hint').textContent='Select a visible drawing, title or photo first.';
		for (const el of dialog.querySelectorAll('label,.compare,.reset')) el.hidden=true;
		return;
	}
	const unit=Math.max(3,Math.min(36,Math.round(Math.min(config.WIDTH,config.HEIGHT)/42)));
	const scale=Math.min(1,560/config.WIDTH,300/config.HEIGHT);
	const source=canvas(Math.max(1,Math.round(config.WIDTH*scale)),Math.max(1,Math.round(config.HEIGHT*scale)));
	const ctx=source.getContext('2d');
	ctx.scale(scale,scale);
	const layers=[subject,...app.Layers.get_group_layers(subject)];
	app.Layers.render_objects(ctx,null,layers,()=>ctx.save(),item=>!item.visible);
	const preview=canvas(source.width,source.height);
	find('.art').append(preview);
	const photo=subject.type==='image';
	const first=editing ? layer.data.look : subject.type==='text' ? names[3] : photo ? grades[0] : names[0];
	let current=names.includes(first)?first:names[0];
	if (editing) range.value=layer.data.strength;
	let compare=false;
	const styles=()=>stack(current,Number(range.value),unit);
	const data=()=>({kind:'photo_finish',look:current,strength:Number(range.value)});
	function render(out,look,strength,split) {
		const work=canvas(out.width,out.height);
		const c=work.getContext('2d');
		c.drawImage(source,0,0,out.width,out.height);
		let result=work;
		if (grades.includes(look)) grade(c,{look,strength},work.width,work.height);
		else result=render_styles(work,normalize_styles(stack(look,strength,unit)),out.width/config.WIDTH,
			()=>canvas(out.width,out.height));
		const dest=out.getContext('2d');
		dest.clearRect(0,0,out.width,out.height);
		dest.drawImage(result,0,0);
		if (split) {
			dest.save();
			dest.beginPath();
			dest.rect(0,0,out.width/2,out.height);
			dest.clip();
			dest.clearRect(0,0,out.width,out.height);
			dest.drawImage(source,0,0);
			dest.restore();
			dest.fillStyle='#777';
			dest.fillRect(out.width/2,0,1,out.height);
		}
	}
	function refresh() {
		for (const b of find('.looks').children) b.setAttribute('aria-pressed',b.textContent===current);
		find('.hint').textContent=grades.includes(current)?'Grade a photo with grain and a vignette on an adjustment layer.'
			:names.indexOf(current)<3?'Outline a sticker with a soft shadow. Leave room around the edges.':'Style lettering and keep your text editable.';
		render(preview,current,Number(range.value),compare);
	}
	function button(parent,label,fn) {
		const el=document.createElement('button');
		el.textContent=label;
		el.onclick=fn;
		parent.append(el);
		return el;
	}
	const choicesBox=find('.choices');
	async function apply() {
		if (!paid() || !valid() || !dialog.open || app.Layers.warn_if_locked(targets)) return;
		if (grades.includes(current)) {
			const action=editing ? new app.Actions.Update_layer_action(layer.id,{data:data()})
				:new app.Actions.Insert_layer_action({type:'adjustment',name:'Photo finish',data:data(),
					composition:'source-atop',color:null,...NO_POSITION,...app.Layers.get_position_above(layer)});
			close();
			await app.State.do_action(new app.Actions.Bundle_action('finish','Photo finish',[action]));
		}
		else {
			if (editing || !targets.every(t=>app.Layers.can_have_styles(t))) return;
			close();
			await app.GUI.modules['layer/style'].save_layers(targets.map(t=>[t.id,{...t.styles,...styles()}]),current);
		}
	}
	function choices() {
		choicesBox.replaceChildren();
		if (paid()) {
			button(choicesBox,'Apply',apply);
			button(choicesBox,'Save look',()=>{
				if (!paid() || !valid()) return;
				try {
					localStorage.setItem(key,JSON.stringify(data()));
					status.textContent='Saved on this device.';
				} catch { status.textContent='Local storage unavailable.'; }
			});
			button(choicesBox,'Load look',()=>{
				if (!paid()) return;
				try {
					const value=JSON.parse(localStorage.getItem(key));
					if (!names.includes(value.look) || !Number.isInteger(value.strength) || (editing && !grades.includes(value.look))) throw Error();
					current=value.look;
					range.value=value.strength;
					refresh();
				} catch { status.textContent='No compatible saved look.'; }
			});
		}
		else {
			choicesBox.append('One-time purchase · All Plus tools · No subscription ');
			const buy=document.getElementById('dp-buy');
			button(choicesBox,buy.textContent.includes('Resume')?'Resume checkout · $2.99':'Unlock DearPaint+ · $2.99 once',()=>{
				if (!navigator.onLine) status.textContent='Connect to the internet to purchase. Your work is unchanged.';
				else buy.click();
			});
			button(choicesBox,'Restore purchase',()=>document.getElementById('dp-license').click());
		}
	}
	const order=editing ? grades : [current,...names.filter(name=>name!==current)];
	for (const name of order) {
		const b=button(find('.looks'),name,()=>{current=name;refresh();});
		const thumb=canvas(88,Math.max(1,Math.round(88*source.height/source.width)));
		thumb.height=Math.min(72,thumb.height);
		b.prepend(thumb);
		requestAnimationFrame(()=>{if(dialog.open && valid()) render(thumb,name,75,false);});
	}
	find('.compare').onclick=()=>{compare=!compare;refresh();};
	find('.reset').onclick=()=>{compare=false;range.value=75;refresh();};
	range.oninput=refresh;
	observer.observe(document.getElementById('dp-license'),{childList:true});
	choices();
	refresh();
}
