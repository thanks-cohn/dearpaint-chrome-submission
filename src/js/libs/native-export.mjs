// Browsers may silently encode PNG for an unsupported requested format.
export async function encodeNative(canvas, format, quality) {
	const mime='image/'+format.toLowerCase();
	const blob=await new Promise(resolve=>canvas.toBlob(resolve,mime,quality));
	if (!blob || blob.type!==mime) throw Error('Native '+format+' encoding unavailable.');
	const head=new Uint8Array(await blob.slice(0,40).arrayBuffer());
	const signature=String.fromCharCode(...head);
	if (format==='BMP'? !signature.startsWith('BM')
		: signature.slice(4,8)!=='ftyp' || !signature.slice(8).includes('avif')) throw Error('Incorrect file signature.');
	const decoded=await globalThis.createImageBitmap(blob);
	try {
		if (decoded.width!==canvas.width || decoded.height!==canvas.height) throw Error('Incorrect encoded dimensions.');
	} finally {decoded.close();}
	return blob;
}
