import { Router } from 'express';
import * as pharmacistController from '../controllers/pharmacistController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requireRole } from '../middlewares/roleMiddleware';

const router = Router();

// Protect all pharmacist routes with auth
router.use(authMiddleware);

// Visit related
router.get('/visit/search', requireRole(['pharmacist', 'admin']), pharmacistController.getVisitByToken);
router.get('/visit/search-optimized', requireRole(['pharmacist', 'admin']), pharmacistController.getOptimizedVisitByToken);
router.post('/give-medicine', requireRole(['pharmacist', 'admin']), pharmacistController.giveMedicines);

// Medicine management
router.get('/medicines', requireRole(['pharmacist', 'admin']), pharmacistController.getMedicines);
router.get('/medicines/names', requireRole(['pharmacist', 'admin']), pharmacistController.getMedicineNames);
router.get('/medicine/:id', requireRole(['pharmacist', 'admin']), pharmacistController.getMedicineById);
router.get('/medicines/detail', requireRole(['pharmacist', 'admin']), pharmacistController.getMedicineByExactName);
router.post('/medicines', requireRole(['pharmacist', 'admin']), pharmacistController.addMedicine);
router.post('/medicines/bulk', requireRole(['pharmacist', 'admin']), pharmacistController.bulkCreateMedicines);
router.put('/medicines/bulk', requireRole(['pharmacist', 'admin']), pharmacistController.bulkUpdateMedicines);
router.put('/medicines/:id', requireRole(['pharmacist', 'admin']), pharmacistController.updateMedicine);

export default router;
