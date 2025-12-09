import { Router } from 'express';
import { LibraryController } from '../controllers/library.controller';
import { protect, authorize } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();
const libraryController = new LibraryController();

router.get('/', libraryController.getAllItems);

router.post(
  '/', 
  protect, 
  authorize('Admin', 'Staff'), 
  upload.single('file'), 
  libraryController.addItem
);

// NEW: Update Route
router.put(
  '/:id', 
  protect, 
  authorize('Admin', 'Staff'), 
  upload.single('file'), 
  libraryController.updateItem
);

router.delete(
  '/:id', 
  protect, 
  authorize('Admin'), 
  libraryController.deleteItem
);

export { router as libraryRoutes };