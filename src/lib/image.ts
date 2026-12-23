/**
 * Compresses and resizes an uploaded image file client-side via <canvas>
 * to at most `maxDim` pixels (default 240px per RULES.md §4).
 */
export function compressLogoFile(file: File, maxDim = 240): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Invalid image file type'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Invalid FileReader result'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxDim) {
          height = Math.max(1, Math.round((height * maxDim) / width));
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.max(1, Math.round((width * maxDim) / height));
          height = maxDim;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }

        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png', 0.9));
      };
      img.src = dataUrl;
    };

    reader.readAsDataURL(file);
  });
}
