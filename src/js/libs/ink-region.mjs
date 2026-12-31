// Bridge short breaks in the boundary, never expand the sampled foreground itself.
// Read the unchanged classification for both axes so bridges cannot grow recursively.
export function bridgeGaps(pixels, width, height, color, tolerance, gap) {
	const limit = Math.min(3, Math.max(0, Math.floor(gap)));
	const ink = new Uint8Array(width * height);
	for (let i = 0; i < ink.length; i++) {
		for (let k = 0; k < 4; k++) {
			if (Math.abs(pixels[i * 4 + k] - color[k]) > tolerance) {
				ink[i] = 1;
				break;
			}
		}
	}
	for (const step of [1, width]) {
		for (let i = 0; i < ink.length; i++) {
			if (!ink[i] || ink[i + step]) continue;
			for (let d = 2; d <= limit + 1; d++) {
				if (step === 1 && i % width + d >= width) break;
				if (!ink[i + step * d]) continue;
				for (let j = 1; j < d; j++) {
					pixels[(i + step * j) * 4 + 3] = color[3] < 128 ? 255 : 0;
				}
				break;
			}
		}
	}
}
