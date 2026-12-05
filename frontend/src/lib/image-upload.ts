const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_DIMENSION = 2200;

const loadImage = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to read image"));
    };

    image.src = objectUrl;
  });

const canvasToBlob = (canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Failed to compress image"));
        return;
      }
      resolve(blob);
    }, type, quality);
  });

const isRasterImage = (file: File) => file.type.startsWith("image/") && file.type !== "image/svg+xml";

export const prepareImageUpload = async (file: File): Promise<File> => {
  if (file.size <= MAX_UPLOAD_BYTES || !isRasterImage(file)) {
    return file;
  }

  const image = await loadImage(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Failed to prepare image canvas");
  }

  context.drawImage(image, 0, 0, width, height);

  const outputType = file.type === "image/png" ? "image/jpeg" : file.type;
  const qualities = outputType === "image/jpeg" || outputType === "image/webp"
    ? [0.86, 0.76, 0.66, 0.56, 0.46]
    : [undefined];

  for (const quality of qualities) {
    const blob = await canvasToBlob(canvas, outputType, quality);
    if (blob.size <= MAX_UPLOAD_BYTES) {
      const extension = outputType === "image/png"
        ? "png"
        : outputType === "image/webp"
          ? "webp"
          : "jpg";
      const baseName = file.name.replace(/\.[^.]+$/, "");
      return new File([blob], `${baseName}.${extension}`, { type: outputType });
    }
  }

  throw new Error("Image is still too large after compression. Please use a smaller image.");
};
