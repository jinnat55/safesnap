/** Chrome's on-device model accepts only JPEG and PNG, so other formats are converted first. */
import { ImageError } from './types';

const MAX_EDGE = 1568;
export const MAX_FILE_BYTES = 25 * 1024 * 1024;

export async function prepareImage(file: File): Promise<{ file: File; data: string; mimeType: string }> {
  if (file.size > MAX_FILE_BYTES) {
    throw new ImageError('This file is larger than 25 MB. Choose a smaller photo, or crop it first.');
  }
  if (!file.type.startsWith('image/')) {
    throw new ImageError('This file is not an image. Choose a photo (JPEG, PNG, WebP, GIF or SVG).');
  }
  try {
    return await prepare(file);
  } catch (error) {
    if (error instanceof ImageError) throw error;
    throw new ImageError('This image could not be read. It may be damaged or in an unsupported format. Try another photo.', error);
  }
}

type Decoded = { source: CanvasImageSource; width: number; height: number; close: () => void };

/** createImageBitmap cannot decode SVG in Chrome, so fall back to an <img> element for those. */
async function decode(blob: Blob): Promise<Decoded> {
  try {
    const bitmap = await createImageBitmap(blob);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  } catch (first) {
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return { source: img, width: img.naturalWidth || 1200, height: img.naturalHeight || 800, close: () => URL.revokeObjectURL(url) };
    } catch {
      URL.revokeObjectURL(url);
      throw first;
    }
  }
}

async function prepare(file: File): Promise<{ file: File; data: string; mimeType: string }> {
  let blob: Blob = file;
  if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
    blob = await reencode(file, 'image/png');
  }
  const bitmap = await decode(blob);
  const longest = Math.max(bitmap.width, bitmap.height);
  if (longest > MAX_EDGE) {
    blob = await reencode(blob, blob.type === 'image/png' ? 'image/png' : 'image/jpeg');
  }
  bitmap.close();
  const mimeType = blob.type === 'image/png' ? 'image/png' : 'image/jpeg';
  const data = await blobToBase64(blob);
  return { file: new File([blob], file.name, { type: mimeType }), data, mimeType };
}

async function reencode(blob: Blob, type: 'image/png' | 'image/jpeg'): Promise<Blob> {
  const bitmap = await decode(blob);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not prepare the image.');
  ctx.drawImage(bitmap.source, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not prepare the image.'))), type, 0.92),
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(new Error('Could not read the image.'));
    reader.readAsDataURL(blob);
  });
}

/** Builds the inline image part the Firebase AI Logic SDK expects (on-device accepts inline data only). */
export function imagePart(image: { data: string; mimeType: string }) {
  return { type: 'inlineData' as const, inlineData: { data: image.data, mimeType: image.mimeType } };
}
