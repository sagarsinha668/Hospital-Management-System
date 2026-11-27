import express from 'express';
import { createLead, getLead, updateLeadStatus, getUnconvertedLeads } from '../controllers/leadController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requireRole } from '../middlewares/roleMiddleware';

const router = express.Router();

// Public: external lead forms and the patient booking flow
router.post('/', createLead);
// Lists every missed lead with contact details, so admin only (viewers get read-only access)
router.get('/analysis/unconverted', authMiddleware, requireRole(['admin']), getUnconvertedLeads);
router.get('/:id', getLead);
router.patch('/:id/status', updateLeadStatus);

export default router;
