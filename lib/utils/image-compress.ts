/**
 * Compress and convert an image file to WebP format.
 *
 * - Resize to max 1920px on the longest side
 * - Convert to WebP with quality 0.82 (good balance size vs quality)
 * - Falls back to original file if browser doesn't support WebP encoding
 *   (very rare — all modern browsers support it)
 */
export async function compressToWebP(
  file: File,
  options: {
    maxDimension?: number;
    quality?: number;
  } = {},
): Promise<File> {
  const { maxDimension = 1920, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new window.Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        let { width, height } = img;

        // Resize if larger than maxDimension
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context not available"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              // Fallback: return original file if WebP encoding fails
              resolve(file);
              return;
            }

            // Strip extension and replace with .webp
            const baseName = file.name.replace(/\.[^.]+$/, "");
            const webpFile = new File([blob], `${baseName}.webp`, {
              type: "image/webp",
              lastModified: Date.now(),
            });

            resolve(webpFile);
          },
          "image/webp",
          quality,
        );
      };

      img.onerror = () => reject(new Error("Gagal memuat gambar"));
    };

    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}
