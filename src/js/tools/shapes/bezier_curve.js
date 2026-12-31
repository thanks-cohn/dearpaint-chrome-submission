import app from '../../app.js';
import {pathOf,segments,interpolate} from '../../libs/curve-path.js';
import config from './../../config.js';
import Base_point_shape_class from './../../core/base-point-shape.js';
import { set_line_style } from './../../libs/line-style.js';

/**
 * First drag sets start and its control point, second drag sets end and its control point.
 */
class Bezier_Curve_class extends Base_point_shape_class {

	constructor(ctx) {
		super(ctx, 'bezier_curve');
		this.title = 'Bezier';
	}

	add_point(e, mouse) {
		var point = this.get_snapped_position(e, mouse.x, mouse.y);

		const layer = config.layer;
		if (this.extend === layer && !layer.status && !layer.params.closed && !app.Layers.warn_if_locked(layer)) {
			this.extend = null;
			const data = {...layer.data};
			const parts = segments(data);
			const n = parts.length + 1;
			const start = data[parts.at(-1)[3]];
			const end = {x:point.x-layer.x,y:point.y-layer.y};
			data['cp'+(n*2-1)] = layer.params.smooth ? interpolate(data[parts.at(-1)[2]],start,2) : interpolate(start,end,1/3);
			data['cp'+(n*2)] = interpolate(start,end,2/3);
			data['end'+n] = end;
			app.State.do_action(new app.Actions.Update_layer_action(layer.id,{data}));
			app.GUI.GUI_object.select(layer.id);
			return;
		}
		this.extend = null;
		if (!this.is_adding() || this.get_params_hash() != this.params_hash) {
			//current layer is not ours, is finished, or params changed
			this.insert_point_layer({
				start: point,
				cp1: {x: null, y: null},
				cp2: {x: null, y: null},
				end: {x: null, y: null},
			}, { color: config.COLOR });
		}
		else {
			config.layer.data.end = point;
		}
		this.Base_layers.render();
	}

	/**
	 * moves control point of the end that is added now
	 */
	move_added_point(e, mouse) {
		var position = { x: Math.round(mouse.x), y: Math.round(mouse.y) };
		if (e.shiftKey) {
			position = this.keep_direction(position, { x: Math.round(mouse.click_x), y: Math.round(mouse.click_y) });
		}
		var data = config.layer.data;
		data[data.end.x === null ? 'cp1' : 'cp2'] = this.get_snapped_position(e, position.x, position.y, config.layer.id);
		this.Base_layers.render();
	}

	finish_point() {
		if (config.layer.data.end.x !== null) {
			this.finish_point_layer();
		}
	}

	// Pick a point along the cubic after the actual handles have had priority.
	find_point(layer,position) {
		const handle=super.find_point(layer,position);
		if (handle !== undefined || layer.status || !Number.isFinite(position.x)) return handle;
		const x=position.x-layer.x,y=position.y-layer.y;
		let nearest=6/config.ZOOM, result;
		for (const [a,b,c,d] of segments(layer.data)) {
			const pts=[a,b,c,d].map(key=>layer.data[key]);
			for (let j=4;j<=36;j++) {
				const t=j/40,u=1-t;
				const at=k=>u**3*pts[0][k]+3*t*u*u*pts[1][k]+3*t*t*u*pts[2][k]+t**3*pts[3][k];
				const dx=x-at('x'),dy=y-at('y');
				const distance=Math.hypot(dx,dy);
				if (distance<nearest) {
					nearest=distance;
					result={b,c,x:position.x,y:position.y,weight:3*t*u};
				}
			}
		}
		return result;
	}

	move_point(start, key, position, e) {
		if (typeof key === 'object') {
			const data={...start.data};
			for (const k of [key.b,key.c]) data[k]={x:data[k].x+(position.x-key.x)/key.weight,
				y:data[k].y+(position.y-key.y)/key.weight};
			return {data};
		}
		const parts = segments(start.data);
		const i = parts.findIndex(part => part.includes(key));
		const index = parts[i].indexOf(key);
		const anchor = start.data[parts[i][[1,0,3,2][index]]];
		if (e.shiftKey) position = this.keep_direction(position,{x:start.x+anchor.x,y:start.y+anchor.y});
		const {data} = super.move_point(start,key,position,e);
		if (index === 0 || index === 3) {
			for (const [a,b,c,d] of parts) {
				const handle = key === a ? b : key === d ? c : null;
				if (handle) data[handle] = {x:data[handle].x+data[key].x-start.data[key].x,
					y:data[handle].y+data[key].y-start.data[key].y};
			}
		}
		else if (start.params.smooth) {
			const other = index === 1 ? parts[i-1]?.[2] : parts[i+1]?.[1];
			if (other) data[other] = interpolate(data[key],anchor,2);
		}
		return {data};
	}

	render_overlay() {
		super.render_overlay();
		if (this.is_adding()) {
			this.render_control_lines(config.layer);
		}
	}

	render_points(layer) {
		this.render_control_lines(layer);
		super.render_points(layer);
	}

	render_control_lines(layer) {
		var { x, y, data } = layer;
		for (const [key,handle] of segments(data).flatMap(([a,b,c,d]) => [[a,b],[d,c]])) {
			var point = data[key];
			var control = data[handle];
			if (point.x !== null && control.x !== null) {
				this.Helper.draw_special_line(this.ctx, x + point.x, y + point.y, x + control.x, y + control.y);
			}
		}
	}

	demo(ctx, x, y, width, height) {
		this.draw_bezier(ctx, 0, 0, {
			start: {x: x, y: y},
			cp1: {x: x + width, y: y},
			cp2: {x: x, y: y + height},
			end: {x: x + width, y: y + height},
		}, 1.5, '#000');
	}

	render(ctx, layer) {
		if (layer.data.end.x == null || layer.data.cp2.x == null) return;
		const path = pathOf(layer);
		const params = layer.params;
		ctx.save();
		if (params.fill && params.closed) {
			ctx.save();
			ctx.globalAlpha *= params.fill_alpha ?? 1;
			ctx.fillStyle = params.fill_color;
			ctx.fill(path);
			ctx.restore();
		}
		if (params.stroke !== false) {
			ctx.strokeStyle = layer.color;
			ctx.lineWidth = params.size;
			ctx.lineCap = params.cap || 'round';
			ctx.lineJoin = params.join || 'round';
			set_line_style(ctx, params.line_style, params.size);
			ctx.stroke(path);
		}
		ctx.restore();
	}

	draw_bezier(ctx, x, y, data, size, color, line_style) {
		if (data.end.x == null || data.cp2.x == null) {
			return;
		}
		ctx.save();
		ctx.fillStyle = color;
		ctx.strokeStyle = color;
		ctx.lineWidth = size;
		ctx.lineCap = 'round';
		set_line_style(ctx, line_style, size);
		ctx.beginPath();
		ctx.moveTo(x + data.start.x, y + data.start.y);
		ctx.bezierCurveTo(
			x + data.cp1.x, y + data.cp1.y,
			x + data.cp2.x, y + data.cp2.y,
			x + data.end.x, y + data.end.y
		);
		ctx.stroke();
		ctx.restore();
	}

}

export default Bezier_Curve_class;
