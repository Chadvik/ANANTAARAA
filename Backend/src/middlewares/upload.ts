import multer from 'multer';
import path from 'path';
import { Request } from 'express';
import fs from 'fs';

// Helper to ensure directory exists
const ensureDir = (dirPath: string) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Configure storage with dynamic destination
const storage = multer.diskStorage({
  destination: (req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    // Default folder
    let folder = 'community';
    
    // Check the request URL to determine the correct folder
    // If the request is for the library API, save to 'uploads/library'
    if (req.originalUrl && req.originalUrl.includes('/library')) {
      folder = 'library';
    }

    const uploadPath = path.join(process.cwd(), 'uploads', folder);
    ensureDir(uploadPath);
    
    cb(null, uploadPath);
  },
  filename: (_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    // Clean the original name to remove special chars
    const cleanName = file.originalname.replace(/[^a-zA-Z0-9.]/g, '-');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Determine prefix based on field name or type
    const prefix = file.fieldname === 'file' ? 'doc' : file.fieldname;
    
    cb(null, `${prefix}-${uniqueSuffix}-${cleanName}`);
  }
});

// File filter for allowed file types
const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Define allowed MIME types
  const allowedMimeTypes = [
    // Images
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    // Videos
    'video/mp4',
    'video/mpeg',
    'video/quicktime',
    'video/x-msvideo',
    'video/webm',
    // Audio
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/ogg',
    'audio/aac',
    // Documents
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'text/plain',
    'text/csv'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not allowed. Allowed types: images, videos, audio, PDF, documents, and text files.`));
  }
};

// Configure multer
export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  }
});

// Middleware for multiple file types
export const uploadMultiple = upload.fields([
  { name: 'photo', maxCount: 10 }, // Multiple photos allowed
  { name: 'video', maxCount: 5 },  // Multiple videos allowed
  { name: 'audio', maxCount: 5 }, // Multiple audio files allowed
  { name: 'document', maxCount: 10 }, // Multiple documents allowed (PDF, DOC, etc.)
  { name: 'pdf', maxCount: 10 }, // PDFs specifically
  { name: 'file', maxCount: 1 } // Generic single file (used in Library)
]);

// Helper to determine file type from MIME type
export const getFileType = (mimetype: string): 'photo' | 'video' | 'audio' | 'document' | 'pdf' | 'text' => {
  if (mimetype.startsWith('image/')) return 'photo';
  if (mimetype.startsWith('video/')) return 'video';
  if (mimetype.startsWith('audio/')) return 'audio';
  if (mimetype === 'application/pdf') return 'pdf';
  if (mimetype.startsWith('text/')) return 'text';
  return 'document';
};

// Helper to get file URL
export const getFileUrl = (filename: string): string => {
  // This helper is generic, but the specific controller usually constructs the full path.
  // Ideally, this should detect the file's location, but for simple use cases:
  return `/uploads/community/${filename}`;
};