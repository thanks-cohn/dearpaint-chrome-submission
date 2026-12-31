import {pathOf} from '../libs/curve-path.js';
import {bridgeGaps} from '../libs/ink-region.mjs';
import app from './../app.js';
import config from './../config.js';
import Base_tools_class from './../core/base-tools.js';
import Base_layers_class from './../core/base-layers.js';
import Base_selection_mask_class from './../core/base-selection-mask.js';
import Helper_class from './../libs/helpers.js';
import * as Mask from './../libs/selection-mask.js';
import alertify from './../../../node_modules/alertifyjs/build/alertify.min.js';

/**
 * Fills area with color similar to clicked pixel. Same color matching as magic wand and magic eraser, done in layer
 * pixel space, so it works on moved, scaled and rotated layers, also outside of document. If something is selected,
 * only selected part changes.
 */
class Fill_class extends Base_tools_class {

	constructor(ctx) {
		super();
		this.Base_layers = new Base_layers_class();
		this.Selection = new Base_selection_mask_class();
		this.Helper = new Helper_class();
		this.ctx = ctx;
		this.name = 'fill';
		this.busy = false;
		this.last_touch = 0;
	}

	load() {
		document.addEventListener('mousedown', (event) => {
			//touch screens also send mousedown after touchstart: fill once
			if (Date.now() - this.last_touch < 1000)
				return;
			this.dragStart(event);
		});
		document.addEventListener('touchstart', (event) => {
			this.last_touch = Date.now();
			this.dragStart(event);
		});
	}

	dragStart(event) {
		if (config.TOOL.name != this.name)
			return;
		this.mousedown(event);
	}

	mousedown(e) {
		var mouse = this.get_mouse_info(e);
		if (mouse.click_valid == false) {
			return;
		}
		this.fill(mouse);
	}

	/**
	 * @param {object} point {x, y} document coordinates
	 */
	async fill(point) {
		var layer = app.Layers.get_pixel_layer();

		if (this.busy) {
			return;
		}
		if (!app.Layers.is_layer_visible(layer)) return alertify.error('Show the target layer first.');
		if (app.Layers.warn_if_locked(layer)) return;
		if (config.ALPHA == 0) {
			alertify.error('Color alpha value can not be zero.');
			return;
		}

		this.busy = true;
		try {
			await this.paint(layer, point);
		}
		catch (error) {
			alertify.error('Unable to fill this area. Check the reference and available memory.');
		}
		finally {
			this.busy = false;
		}
	}

	async paint(layer, point) {
		const params = this.getParams();
		const sample = params.sample.value || params.sample;
		const raster = app.Layers.has_pixels(layer) && (!layer.is_vector || app.Layers.is_mask_edit(layer));
		const active = sample === 'Active' || (sample === 'Auto' && raster && !layer.params?.underpaint);
		const local = raster && active;
		const width = local ? layer.width_original : config.WIDTH;
		const height = local ? layer.height_original : config.HEIGHT;
		if (width * height > 32000000) return alertify.error('Not enough room for a fill mask this large.');
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext('2d', {willReadFrequently:true});
		if (sample === 'Auto' && layer.type === 'bezier_curve' && layer.params.closed
			&& !app.Selection.has_selection() && !app.Layers.is_mask_edit(layer)
			&& ctx.isPointInPath(pathOf(layer),point.x,point.y)) {
			return app.State.do_action(new app.Actions.Update_layer_action(layer.id,{
				params:{...layer.params,fill:true,fill_color:config.COLOR,fill_alpha:config.ALPHA/255},
			}));
		}
		const matrix = raster ? this.Selection.get_layer_matrix(layer).inverse() : null;
		const seed = local ? matrix.transformPoint(new DOMPoint(point.x, point.y)) : point;
		const x = Math.floor(seed.x), y = Math.floor(seed.y);
		if (!(x >= 0 && y >= 0 && x < width && y < height)) return;
		let reference = null;
		if (sample.startsWith('#')) {
			reference = config.layers.find(item => item.id === parseInt(sample.slice(1)));
			if (!reference || !app.Layers.is_layer_visible(reference)) return alertify.error('Choose a visible reference layer.');
		}
		if (local) ctx.drawImage(app.Layers.get_pixel_source(layer), 0, 0);
		else if (!active || layer.type) app.Layers.convert_layers_to_canvas(ctx, reference?.id ?? (active ? layer.id : null), false);
		const pixels = ctx.getImageData(0, 0, width, height).data;
		const index = 4 * (y * width + x);
		const color = pixels.slice(index, index + 4);
		if (!active && !pixels.some((value, i) => i % 4 === 3 && value)
			&& (sample !== 'Auto' || config.layers.some(item => item.type))) {
			return alertify.error('The reference is empty. Choose Active to fill a blank layer.');
		}
		const tolerance = params.power * 255 / 100;
		if (params.gap && params.contiguous) bridgeGaps(pixels, width, height, color, tolerance, params.gap);
		let shape = Mask.from_color(pixels, width, height, color, tolerance, params.contiguous ? {x,y} : null);
		if (!shape) return;
		if (params.expand) shape = Mask.expand(shape, Math.min(3, params.expand), width, height);
		if (params.anti_aliasing) shape = Mask.soften(shape, width, height);
		ctx.clearRect(0,0,width,height);
		ctx.drawImage(Mask.to_canvas(shape), shape.x, shape.y);
		ctx.globalCompositeOperation = 'source-in';
		this.fill_with_color(ctx);
		ctx.globalCompositeOperation = 'source-over';
		let action;
		if (raster) {
			const output = document.createElement('canvas');
			output.width = layer.width_original;
			output.height = layer.height_original;
			const dest = output.getContext('2d');
			dest.drawImage(app.Layers.get_pixel_source(layer), 0, 0);
			if (!local) dest.setTransform(matrix);
			if (!color[3]) dest.globalCompositeOperation = 'destination-over';
			dest.drawImage(canvas,0,0);
			action = new app.Actions.Update_layer_image_action(output,layer.id);
		}
		else {
			app.Selection.clip_canvas(canvas);
			const settings = {type:'image',params:{underpaint:!active},link:canvas, width,height, width_original:width,height_original:height,x:0,y:0};
			action = layer.type === null ? new app.Actions.Update_layer_action(layer.id,settings)
				: new app.Actions.Insert_layer_action({...settings, name:'Color', ...app.Layers.get_position_beside(layer,false)},false);
		}
		return app.State.do_action(new app.Actions.Bundle_action('fill_tool','Fill Tool',[action]));
	}

	fill_with_color(ctx) {
		app.GUI.GUI_colors.add_recent();
		var color = this.Helper.hexToRgb(config.COLOR);
		ctx.fillStyle = 'rgba(' + color.r + ', ' + color.g + ', ' + color.b + ', ' + (config.ALPHA / 255) + ')';
		ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
	}

}

export default Fill_class;
