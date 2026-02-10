// ImageUtils.js

// Helper function to create image from source
export const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

// Calculate radians from degrees
export function getRadianAngle(degreeValue) {
  return (degreeValue * Math.PI) / 180;
}

// Calculate rotated dimensions
export function rotateSize(width, height, rotation) {
  const rotRad = getRadianAngle(rotation);
  
  return {
    width:
      Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height:
      Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  };
}

// Main cropping function that returns a blob
export async function getCroppedImg(
  imageSrc,
  pixelCrop,
  rotation = 0,
  flip = { horizontal: false, vertical: false },
  backgroundColor = null
) {
  try {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Could not get canvas context');
    }

    // Set canvas dimensions
    const rotRad = getRadianAngle(rotation);
    const { width: bBoxWidth, height: bBoxHeight } = rotateSize(
      image.width,
      image.height,
      rotation
    );

    canvas.width = bBoxWidth;
    canvas.height = bBoxHeight;

    // Fill with background color if provided
    if (backgroundColor) {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Apply transformations
    ctx.translate(bBoxWidth / 2, bBoxHeight / 2);
    ctx.rotate(rotRad);
    ctx.scale(flip.horizontal ? -1 : 1, flip.vertical ? -1 : 1);
    ctx.translate(-image.width / 2, -image.height / 2);

    // Draw image
    ctx.drawImage(image, 0, 0);

    // Create cropped canvas
    const croppedCanvas = document.createElement('canvas');
    const croppedCtx = croppedCanvas.getContext('2d');

    if (!croppedCtx) {
      throw new Error('Could not get cropped canvas context');
    }

    croppedCanvas.width = pixelCrop.width;
    croppedCanvas.height = pixelCrop.height;

    // Fill cropped canvas with background color if needed
    if (backgroundColor) {
      croppedCtx.fillStyle = backgroundColor;
      croppedCtx.fillRect(0, 0, croppedCanvas.width, croppedCanvas.height);
    }

    // Draw cropped area
    croppedCtx.drawImage(
      canvas,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    // Convert canvas to blob
    return new Promise((resolve, reject) => {
      croppedCanvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob from canvas'));
          }
        },
        'image/jpeg',
        0.95
      );
    });
  } catch (error) {
    console.error('Error in getCroppedImg:', error);
    throw error;
  }
}

// Apply filters to a blob
export async function applyFiltersToBlob(blob, filters) {
  return new Promise(async (resolve, reject) => {
    try {
      // Create image from blob
      const imageUrl = URL.createObjectURL(blob);
      const image = await createImage(imageUrl);
      URL.revokeObjectURL(imageUrl);

      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Apply filters
      ctx.filter = `
        brightness(${filters.brightness}%)
        contrast(${filters.contrast}%)
        saturate(${filters.saturation}%)
        hue-rotate(${filters.hue}deg)
        blur(${filters.blur}px)
      `;
      
      ctx.drawImage(image, 0, 0);
      
      // Apply opacity if needed
      if (filters.opacity < 100) {
        const opacityCanvas = document.createElement('canvas');
        opacityCanvas.width = canvas.width;
        opacityCanvas.height = canvas.height;
        const opacityCtx = opacityCanvas.getContext('2d');
        
        if (opacityCtx) {
          opacityCtx.globalAlpha = filters.opacity / 100;
          opacityCtx.drawImage(canvas, 0, 0);
          
          // Convert back to blob
          opacityCanvas.toBlob(
            (filteredBlob) => {
              if (filteredBlob) {
                resolve(filteredBlob);
              } else {
                reject(new Error('Failed to create filtered blob'));
              }
            },
            'image/jpeg',
            0.95
          );
          return;
        }
      }

      // Convert canvas to blob
      canvas.toBlob(
        (filteredBlob) => {
          if (filteredBlob) {
            resolve(filteredBlob);
          } else {
            reject(new Error('Failed to create filtered blob'));
          }
        },
        'image/jpeg',
        0.95
      );
    } catch (error) {
      reject(error);
    }
  });
}

// Apply circular mask to blob
export async function applyCircularMaskToBlob(blob) {
  return new Promise(async (resolve, reject) => {
    try {
      const imageUrl = URL.createObjectURL(blob);
      const image = await createImage(imageUrl);
      URL.revokeObjectURL(imageUrl);

      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Create circular clipping path
      ctx.beginPath();
      ctx.arc(
        canvas.width / 2,
        canvas.height / 2,
        Math.min(canvas.width, canvas.height) / 2,
        0,
        Math.PI * 2
      );
      ctx.closePath();
      ctx.clip();
      
      // Draw the image
      ctx.drawImage(image, 0, 0);
      
      // Convert to blob
      canvas.toBlob(
        (circularBlob) => {
          if (circularBlob) {
            resolve(circularBlob);
          } else {
            reject(new Error('Failed to create circular blob'));
          }
        },
        'image/png', // Use PNG for transparency
        1.0
      );
    } catch (error) {
      reject(error);
    }
  });
}

// Add background color to blob
export async function addBackgroundToBlob(blob, color = '#ffffff') {
  return new Promise(async (resolve, reject) => {
    try {
      const imageUrl = URL.createObjectURL(blob);
      const image = await createImage(imageUrl);
      URL.revokeObjectURL(imageUrl);

      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Fill with background color
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw original image on top
      ctx.drawImage(image, 0, 0);
      
      // Convert to blob
      canvas.toBlob(
        (bgBlob) => {
          if (bgBlob) {
            resolve(bgBlob);
          } else {
            reject(new Error('Failed to create background blob'));
          }
        },
        'image/jpeg',
        0.95
      );
    } catch (error) {
      reject(error);
    }
  });
}

// Resize blob to specific dimensions
export async function resizeBlob(blob, width, height) {
  return new Promise(async (resolve, reject) => {
    try {
      const imageUrl = URL.createObjectURL(blob);
      const image = await createImage(imageUrl);
      URL.revokeObjectURL(imageUrl);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Use high-quality image scaling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      
      ctx.drawImage(image, 0, 0, width, height);
      
      // Convert to blob
      canvas.toBlob(
        (resizedBlob) => {
          if (resizedBlob) {
            resolve(resizedBlob);
          } else {
            reject(new Error('Failed to create resized blob'));
          }
        },
        'image/jpeg',
        0.95
      );
    } catch (error) {
      reject(error);
    }
  });
}

// Get filter style string for CSS
export function getFilterStyle(filters) {
  return `
    brightness(${filters.brightness}%)
    contrast(${filters.contrast}%)
    saturate(${filters.saturation}%)
    hue-rotate(${filters.hue}deg)
    blur(${filters.blur}px)
    opacity(${filters.opacity}%)
  `.replace(/\s+/g, ' ').trim();
}