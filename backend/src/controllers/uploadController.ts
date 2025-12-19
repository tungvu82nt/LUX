import { Request, Response } from 'express';
import { uploadImage, uploadMultipleImages } from '../config/cloudinary.js';
import fs from 'fs/promises';

/**
 * Upload single image
 */
export const uploadSingleImage = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    // Upload to Cloudinary
    const imageUrl = await uploadImage(req.file.path);

    // Delete temporary file
    await fs.unlink(req.file.path);

    return res.status(200).json({
      success: true,
      data: {
        url: imageUrl,
      },
      message: 'Image uploaded successfully',
    });
  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up temporary file if exists
    if (req.file?.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to delete temporary file:', unlinkError);
      }
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to upload image',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

/**
 * Upload multiple images
 */
export const uploadMultiple = async (req: Request, res: Response) => {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded',
      });
    }

    const filePaths = req.files.map((file) => file.path);

    // Upload to Cloudinary
    const imageUrls = await uploadMultipleImages(filePaths);

    // Delete temporary files
    await Promise.all(filePaths.map((path) => fs.unlink(path)));

    return res.status(200).json({
      success: true,
      data: {
        urls: imageUrls,
      },
      message: `${imageUrls.length} images uploaded successfully`,
    });
  } catch (error) {
    console.error('Upload error:', error);

    // Clean up temporary files if exist
    if (req.files && Array.isArray(req.files)) {
      const cleanupPromises = req.files.map((file) =>
        fs.unlink(file.path).catch((err) => console.error('Cleanup error:', err))
      );
      await Promise.all(cleanupPromises);
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to upload images',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};
