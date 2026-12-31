import app from './../../app.js';
import alertify from './../../../../node_modules/alertifyjs/build/alertify.min.js';
import config from './../../config.js';
import Base_layers_class from './../../core/base-layers.js';
import File_open_class from './open.js';

/** 
 * manages files / quick-load
 * 
 * @author ViliusL
 */
class File_quickload_class {

	constructor() {
		this.Base_layers = new Base_layers_class();
		this.File_open = new File_open_class();
	}

	async quickload() {
		if (config.PAINTX) {
			try {
				const text = localStorage.getItem('quicksave_data');
				if (!text) return false;
				const data = await this.File_open.parse_project(text);
				if (!app.DocumentFile.confirm_replacement()) return false;
				await this.File_open.load_json(data);
				return true;
			} catch {
				alertify.error('Quick Load failed. Check your saved project file.');
				return false;
			}
		}
		//load image data
		var json = localStorage.getItem('quicksave_data');
		if (json == '' || json == null) {
			//nothing was found
			return false;
		}

		this.File_open.load_json(json);
	}

}

export default File_quickload_class;