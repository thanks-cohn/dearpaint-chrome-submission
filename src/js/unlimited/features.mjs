import {hasVerifiedLease} from './licensing/access.mjs';

// Stable operation IDs are also the menu dispatch targets.
export const freeTools = 'select text brush crop erase pick_color shape fill selection pencil magic_erase gradient transform blur sharpen smudge dodge_burn desaturate clone lasso magic_wand line arrow rectangle ellipse triangle right_triangle romb parallelogram trapezoid plus pentagon hexagon star heart cylinder human tear cog bezier_curve moon callout pie polygon'.split(' ');
export const freeCommands = {
	Cutout: 'edit/selection.color_range edit/selection.invert edit/selection.feather edit/selection.expand edit/selection.contract tools/color_to_alpha.color_to_alpha tools/replace_color.replace_color',
	Selection: 'edit/selection.reselect edit/selection.smooth edit/selection.border edit/paste.paste layer/duplicate.via_copy layer/duplicate.via_cut',
	Color: 'image/auto_adjust.auto_adjust image/auto_adjust.auto_contrast effects/common/saturate.saturate effects/common/hue-rotate.hue_rotate effects/common/grayscale.grayscale effects/common/invert.invert effects/black_and_white.black_and_white effects/common/blur.blur effects/sharpen.sharpen effects/common/sepia.sepia',
	Mask: 'layer/mask.add layer/mask.add_hidden layer/mask.edit layer/mask.toggle_enabled layer/mask.invert layer/mask.apply layer/mask.delete',
	Group: 'layer/group.new layer/group.group layer/group.ungroup',
	Outline: 'layer/style.stroke layer/style.drop_shadow',
	Layers: 'layer/raster.raster layer/lock.toggle layer/merge.merge layer/flatten.flatten layer/composition.composition layer/visibility.toggle',
	Document: 'image/transform.transform file/print.print file/quicksave.quicksave file/quickload.quickload image/trim.trim image/skew.skew',
	Workspace: 'view/grid.grid view/grid.settings view/guides.toggle view/guides.insert view/guides.update view/guides.remove view/ruler.ruler view/full_screen.fs view/panels.toggle_all tools/search.search help/shortcuts.shortcuts',
	Layout: 'layer/align.left layer/align.center layer/align.right layer/align.top layer/align.middle layer/align.bottom layer/align.distribute_horizontal layer/align.distribute_vertical',
};
export const families = {
	Adjustment: 'layer/adjustment.levels layer/adjustment.curves layer/adjustment.hue_saturation layer/adjustment.exposure layer/adjustment.color_balance layer/adjustment.edit layer/adjustment.clip',
	Retouch: 'tool/heal tool/remove tool/bulge_pinch tools/content_fill.content_fill',
	Color: 'image/adjust.levels image/adjust.curves image/vibrance.vibrance image/histogram.histogram image/palette.palette image/decrease_colors.decrease_colors',
	Style: 'layer/style.inner_shadow layer/style.inner_glow layer/style.bevel layer/style.outer_glow layer/style.color_overlay layer/style.gradient_overlay layer/style.copy layer/style.paste layer/style.clear',
	Gallery: 'effects/browser.browser',
	Finish: 'blueprint denoise dot_screen edge emboss gradient_map grains heatmap hexagonal_pixelate lens_blur mosaic motion_blur oil pencil solarize swirl tilt_shift unsharp_mask vignette zoom_blur'.split(' ').map(name => 'effects/' + name + '.' + name).join(' '),
	Production: 'layer/differences.differences tools/sprites.sprites',
};
export const registry = new Map();
function register(id, family, tier) {
	if (registry.has(id)) throw Error('Duplicate operation ' + id);
	const tool = id.startsWith('tool/');
	registry.set(id, {id, family, tier, owner: tool ? 'tools/' + id.slice(5) : 'modules/' + id.split('.')[0],
		entries: tool ? ['toolbar','shortcut','Activate_tool_action'] : ['menu','shortcut','select_target','module'],
		tests: ['entitlements', 'extension'], dependencies: ['history','layers'], status: tier === 'free' ? 'foundation' : 'QA'});
}
for (const name of freeTools) register('tool/' + name, 'Tools', 'free');
for (const [family, ids] of Object.entries(freeCommands)) {
	for (const id of ids.split(' ')) register(id, family, 'free');
}
for (const [family, ids] of Object.entries(families)) {
	for (const id of ids.split(' ')) register(id, family, 'unlimited');
}

for (const [id,owner] of [['pattern/radial','brush-pattern'],['looks/apply','unlimited/looks'],
	['looks/save','unlimited/looks'],['style/advanced','modules/layer/style']]) {
	register(id,'Capability','unlimited');
	Object.assign(registry.get(id),{owner,entries:['panel']});
}

export function createAccess(provider) {
	return id => {
		const feature = registry.get(id);
		return !!feature && (feature.tier === 'free' || provider(id) === true);
	};
}
export const canUse = createAccess(hasVerifiedLease);

export function guardOperations(modules, allowed = canUse) {
	for (const {id, tier} of registry.values()) {
		if (id.startsWith('tool/') || registry.get(id).family === 'Capability') continue;
		const [key, method] = id.split('.');
		const owner = modules[key];
		const run = owner?.[method];
		if (typeof run !== 'function') throw Error('Missing operation ' + id);
		if (tier === 'free') continue;
		if (id.startsWith('effects/')) Object.defineProperty(owner,'checkAccess',{value:()=>allowed(id),configurable:true});
		owner[method] = function (...args) {
			if (allowed(id)) return run.apply(this, args);
		};
	}
}

export const localMenu = [
	{ name: 'File', children: [
		{ name: 'Import Image', target: 'file/open.open_file' },
		{ name: 'New', target: 'file/new.new' },
		{ name: 'Open Project', target: 'file/open.project' },
		{ name: 'Save Project', target: 'file/save.save_file' },
		{ name: 'Export', target: 'file/save.export' },
	] },
	{ name: 'Edit', children: [
		{ name: 'Undo', target: 'edit/undo.undo' },
		{ name: 'Redo', target: 'edit/redo.redo' },
		{ name: 'Select All', target: 'edit/selection.select_all' },
		{ name: 'Copy', target: 'edit/copy.copy_to_clipboard' },
		{ name: 'Cut', target: 'edit/copy.cut' },
		{ name: 'Delete', target: 'edit/selection.delete' },
		{ name: 'Deselect', target: 'edit/selection.deselect' },
	] },
	{ name: 'Image', children: [
		{ name: 'Rotate Document Right 90°', target: 'image/rotate.clockwise' },
		{ name: 'Rotate Document Left 90°', target: 'image/rotate.counterclockwise' },
		{ name: 'Rotate Document 180°', target: 'image/rotate.half_turn' },
		{ name: 'Resize Image', target: 'image/resize.resize' },
		{ name: 'Canvas Size', target: 'image/size.size' },
		{ name: 'Brightness', target: 'effects/common/brightness.brightness' },
		{ name: 'Contrast', target: 'effects/common/contrast.contrast' },
	] },
	{ name: 'Layer', children: [
		{ name: 'New Layer', target: 'layer/new.new' },
		{ name: 'Rename Layer', target: 'layer/rename.rename' },
		{ name: 'Duplicate Layer', target: 'layer/duplicate.duplicate' },
		{ name: 'Resize Layer', target: 'image/resize.layer' },
		{ name: 'Rotate Layer', target: 'image/rotate.rotate' },
		{ name: 'Flip Layer Horizontally', target: 'image/flip.horizontal' },
		{ name: 'Flip Layer Vertically', target: 'image/flip.vertical' },
		{ name: 'Send to Top', target: 'layer/move.top' },
		{ name: 'Move Up', target: 'layer/move.up' },
		{ name: 'Move Down', target: 'layer/move.down' },
		{ name: 'Send to Bottom', target: 'layer/move.bottom' },
		{ name: 'Delete Layer', target: 'layer/delete.delete' },
	] },
	{ name: 'View', children: [
		{ name: 'Zoom In', target: 'view/zoom.in' },
		{ name: 'Zoom Out', target: 'view/zoom.out' },
		{ name: 'Actual Size', target: 'view/zoom.original' },
		{ name: 'Fit Image', target: 'view/zoom.auto' },
	] },
];
for (const group of localMenu) {
	for (const entry of group.children) register(entry.target, group.name, 'free');
}
for (const id of ['image/rotate.left','image/rotate.right','tool/size_down','tool/size_up','tool/hardness_down','tool/hardness_up','tool/default_color']) register(id, 'Shortcut', 'free');
register('file/batch.open','Batch Studio','unlimited');
