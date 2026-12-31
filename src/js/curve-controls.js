import app from './app.js';
import config from './config.js';
import {pathOf,segments,straighten} from './libs/curve-path.js';
import {from_path} from './libs/selection-mask.js';

export function curveControls(button) {
	const anchor = button('Path', () => {
		const layer = config.layer;
		const curve = layer.type === 'bezier_curve' && !layer.status;
		const line = layer.type === 'line' && !layer.status;
		const menu = document.createElement('div');
		menu.popover = 'auto';
		menu.className = 'px-commands';
		function item(label, run) {
			menu.append(button(label, async () => {
				menu.hidePopover();
				if (config.layer === layer) await run();
			}));
		}
		const activate = name => app.GUI.GUI_tools.activate_tool(name);
		item('New line', () => activate('line'));
		item('New Bézier', () => activate('bezier_curve'));
		if ((curve || line) && !app.Layers.is_locked(layer)) {
			const {params,data} = layer;
			const change = async settings => {
				await app.State.do_action(new app.Actions.Bundle_action('curve','Edit curve',[
					new app.Actions.Update_layer_action(layer.id,settings),
				]));
				app.GUI.GUI_object.select(layer.id);
			};
			if (line) item('Bend line', () => change({
				params:{cap:'round',join:'round',...params},type:'bezier_curve', render_function:['bezier_curve','render'],
				width:null,height:null,hide_selection_if_active:true,
				data:straighten({start:{x:0,y:0},end:{x:layer.width,y:layer.height}}),
			}));
			if (curve) {
				const set = updates => change({params:{...params,...updates}});
				item('Edit handles', async () => {
					await activate('select');
					app.GUI.GUI_object.select(layer.id);
				});
				if (!params.closed) item('Add node · click canvas', async () => {
					await activate('bezier_curve');
					app.GUI.GUI_object.select(layer.id);
					app.GUI.GUI_tools.tools_modules.bezier_curve.object.extend = layer;
				});
				const parts = segments(data);
				if (parts.length > 1) item('Remove last node', () => {
					const next = {...data};
					for (const key of parts.at(-1).slice(1)) delete next[key];
					return change({data:next});
				});
				item(params.closed ? 'Reopen path' : 'Close path', () => set({closed:!params.closed}));
				item(params.smooth ? 'Corner nodes' : 'Smooth nodes', () => set({smooth:!params.smooth}));
				item('Straighten', () => change({data:straighten(data)}));
				item('Use current fill', () => set({fill_color:config.COLOR,fill_alpha:config.ALPHA/255,fill:true}));
				if (params.fill) item('Remove fill', () => set({fill:false}));
				item('Use current stroke', () => change({color:config.COLOR,params:{...params,stroke:true}}));
				if (params.stroke !== false) item('Remove stroke', () => set({stroke:false}));
				item('Path to selection', () => {
					const {WIDTH:w,HEIGHT:h} = config;
					const mask = from_path(pathOf(layer),{x:0,y:0,width:w,height:h},w,h,true);
					if (mask) return app.State.do_action(new app.Actions.Set_selection_mask_action(mask,'Path to selection'));
				});
			}
		}
		document.body.append(menu);
		menu.addEventListener('toggle', () => {
			if (!menu.matches(':popover-open')) menu.remove();
		});
		menu.showPopover();
		menu.style.left = anchor.getBoundingClientRect().right+'px';
		menu.style.top = Math.max(0,Math.min(innerHeight-menu.offsetHeight,anchor.getBoundingClientRect().top))+'px';
	});
	anchor.id = 'curve-controls';
	anchor.title = 'Bend a line, extend a curve, close a path or set fill and stroke';
	return anchor;
}
