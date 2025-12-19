/**
 * Document scanning and cropping utilities
 * Automatically detects and crops documents from photos
 */

/**
 * Detects document edges in an image using edge detection
 * Returns the bounding box coordinates
 */
export async function detectDocument(
  imageFile: File
): Promise<{ x: number; y: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(imageFile);

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        // Get image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const edges = detectEdges(imageData);

        // Find document corners using edge detection
        const corners = findDocumentCorners(edges, canvas.width, canvas.height);

        // Calculate bounding box
        const minX = Math.min(corners.topLeft.x, corners.bottomLeft.x);
        const minY = Math.min(corners.topLeft.y, corners.topRight.y);
        const maxX = Math.max(corners.topRight.x, corners.bottomRight.x);
        const maxY = Math.max(corners.bottomLeft.y, corners.bottomRight.y);

        const boundingBox = {
          x: Math.max(0, minX - 10), // Add small padding
          y: Math.max(0, minY - 10),
          width: Math.min(canvas.width - minX, maxX - minX + 20),
          height: Math.min(canvas.height - minY, maxY - minY + 20),
        };

        URL.revokeObjectURL(url);
        resolve(boundingBox);
      } catch (error) {
        URL.revokeObjectURL(url);
        reject(error);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Simple edge detection using Sobel operator
 */
function detectEdges(imageData: ImageData): number[][] {
  const width = imageData.width;
  const height = imageData.height;
  const data = imageData.data;
  const edges: number[][] = [];

  // Convert to grayscale and detect edges
  for (let y = 0; y < height; y++) {
    edges[y] = [];
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
      edges[y][x] = gray;
    }
  }

  // Apply Sobel operator
  const sobelX = [
    [-1, 0, 1],
    [-2, 0, 2],
    [-1, 0, 1],
  ];
  const sobelY = [
    [-1, -2, -1],
    [0, 0, 0],
    [1, 2, 1],
  ];

  const gradient: number[][] = [];
  for (let y = 1; y < height - 1; y++) {
    gradient[y] = [];
    for (let x = 1; x < width - 1; x++) {
      let gx = 0;
      let gy = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const pixel = edges[y + ky][x + kx];
          gx += pixel * sobelX[ky + 1][kx + 1];
          gy += pixel * sobelY[ky + 1][kx + 1];
        }
      }

      gradient[y][x] = Math.sqrt(gx * gx + gy * gy);
    }
  }

  return gradient;
}

/**
 * Finds document corners using edge detection
 * Falls back to image boundaries if detection fails
 */
function findDocumentCorners(
  edges: number[][],
  width: number,
  height: number
): {
  topLeft: { x: number; y: number };
  topRight: { x: number; y: number };
  bottomLeft: { x: number; y: number };
  bottomRight: { x: number; y: number };
} {
  // Threshold for edge detection
  const threshold = 50;
  const margin = Math.min(width, height) * 0.1;

  // Find corners by looking for strong edges near image boundaries
  const findCorner = (
    startX: number,
    startY: number,
    dirX: number,
    dirY: number
  ): { x: number; y: number } => {
    for (let i = 0; i < Math.min(width, height) / 2; i++) {
      const x = Math.round(startX + dirX * i);
      const y = Math.round(startY + dirY * i);

      if (x >= 0 && x < width && y >= 0 && y < height && edges[y]?.[x] > threshold) {
        return { x, y };
      }
    }
    return { x: startX, y: startY };
  };

  const topLeft = findCorner(margin, margin, 1, 1);
  const topRight = findCorner(width - margin, margin, -1, 1);
  const bottomLeft = findCorner(margin, height - margin, 1, -1);
  const bottomRight = findCorner(width - margin, height - margin, -1, -1);

  return { topLeft, topRight, bottomLeft, bottomRight };
}

/**
 * Crops an image to the specified bounding box
 */
export async function cropImage(
  imageFile: File,
  boundingBox: { x: number; y: number; width: number; height: number }
): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(imageFile);

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        // Set canvas size to crop dimensions
        canvas.width = boundingBox.width;
        canvas.height = boundingBox.height;

        // Draw the cropped portion
        ctx.drawImage(
          img,
          boundingBox.x,
          boundingBox.y,
          boundingBox.width,
          boundingBox.height,
          0,
          0,
          boundingBox.width,
          boundingBox.height
        );

        // Convert to blob
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            if (blob) {
              const croppedFile = new File([blob], imageFile.name, {
                type: imageFile.type,
                lastModified: Date.now(),
              });
              resolve(croppedFile);
            } else {
              reject(new Error('Failed to create cropped image'));
            }
          },
          imageFile.type || 'image/png',
          0.95
        );
      } catch (error) {
        URL.revokeObjectURL(url);
        reject(error);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Extracts text from an image using OCR (Tesseract.js)
 */
export async function extractTextFromImage(imageFile: File): Promise<string> {
  try {
    // Dynamically import Tesseract to avoid loading it if not needed
    const Tesseract = await import('tesseract.js');
    
    const { data } = await Tesseract.recognize(imageFile, 'eng', {
      logger: (m) => {
        // Progress logging can be handled here if needed
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    return data.text.trim();
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`OCR failed: ${error.message}`);
    }
    throw new Error('OCR failed: Unknown error');
  }
}

/**
 * Complete workflow: detect document, crop, and extract text
 */
export async function processDocumentImage(
  imageFile: File,
  onProgress?: (progress: number, message: string) => void
): Promise<string> {
  try {
    onProgress?.(10, 'Detecting document edges...');
    
    // Detect document
    const boundingBox = await detectDocument(imageFile);
    
    onProgress?.(30, 'Cropping document...');
    
    // Crop document
    const croppedImage = await cropImage(imageFile, boundingBox);
    
    onProgress?.(50, 'Extracting text from document...');
    
    // Extract text using OCR
    const text = await extractTextFromImage(croppedImage);
    
    onProgress?.(100, 'Complete!');
    
    return text;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to process document image');
  }
}
