import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;

/**
 * Upload image to Cloudinary với tối ưu hóa
 * @param filePath - Path của file cần upload
 * @param folder - Folder trong Cloudinary (default: 'dior-products')
 * @returns Secure URL của ảnh đã upload
 */
export const uploadImage = async (
  filePath: string,
  folder: string = 'dior-products'
): Promise<string> => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      transformation: [
        { width: 1200, height: 1200, crop: 'limit' },
        { quality: 'auto' },
        { fetch_format: 'auto' },
      ],
    });
    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload image to Cloudinary');
  }
};

/**
 * Upload multiple images
 * @param filePaths - Array of file paths
 * @param folder - Folder trong Cloudinary
 * @returns Array of secure URLs
 */
export const uploadMultipleImages = async (
  filePaths: string[],
  folder: string = 'dior-products'
): Promise<string[]> => {
  const uploadPromises = filePaths.map((path) => uploadImage(path, folder));
  return Promise.all(uploadPromises);
};

/**
 * Delete image from Cloudinary
 * @param publicId - Public ID của ảnh
 */
export const deleteImage = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error('Failed to delete image from Cloudinary');
  }
};
