import { Router } from 'express';
import { authenticate, upload } from '../middlewares/index.js';
import { uploadSingleImage, uploadMultiple } from '../controllers/uploadController.js';

const router = Router();

/**
 * @route   POST /api/v1/upload/image
 * @desc    Upload single image
 * @access  Private (requires authentication)
 */
router.post('/image', authenticate, upload.single('file'), uploadSingleImage);

/**
 * @route   POST /api/v1/upload/images
 * @desc    Upload multiple images (max 10)
 * @access  Private (requires authentication)
 */
router.post('/images', authenticate, upload.array('files', 10), uploadMultiple);

export default router;
