import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { Request } from 'express';

/**
 * Upload Middleware - File upload configuration
 * Handles temporary file storage before encryption
 */

// Upload directory
const UPLOAD_DIR = path.join(__dirname, '../../uploads/sensitive-assets');

// Allowed file types (can be expanded)
const ALLOWED_MIME_TYPES = [
  // Documents
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
  'text/markdown',
  'text/x-markdown',
  
  // Images
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  
  // Archives
  'application/zip',
  'application/x-rar-compressed',
  'application/x-7z-compressed',
  
  // Other
  'application/json',
  'application/xml'
];

// Max file size (100MB)
const MAX_FILE_SIZE = 100 * 1024 * 1024;

/**
 * Multer storage configuration
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueId = crypto.randomUUID();
    const ext = path.extname(file.originalname);
    const filename = `${uniqueId}${ext}`;
    cb(null, filename);
  }
});

/**
 * File filter for validation
 */
const fileFilter = (
  req: Request,
  file: any,
  cb: multer.FileFilterCallback
) => {
  // Check file type
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed: ${file.mimetype}`));
  }
};

/**
 * Multer upload configuration
 */
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1 // Single file upload
  }
});

/**
 * Multiple files upload configuration
 */
export const uploadMultiple = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 10 // Maximum 10 files
  }
});

/**
 * Get upload configuration info
 */
export const getUploadConfig = () => {
  return {
    uploadDir: UPLOAD_DIR,
    allowedMimeTypes: ALLOWED_MIME_TYPES,
    maxFileSize: MAX_FILE_SIZE,
    maxFileSizeMB: MAX_FILE_SIZE / (1024 * 1024)
  };
};

