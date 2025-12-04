import { Router } from 'express';
import { prisma } from '../../infra/db/client';

const router = Router();

router.get('/api/dashboard/summary', async (_req, res, next) => {
  try {
    const [totalContracts, activeContracts, reviewingContracts, pendingNotifications, totalInspections, pendingInspections] =
      await Promise.all([
        prisma.contract.count(),
        prisma.contract.count({ where: { status: 'ativo' } }),
        prisma.contract.count({ where: { status: 'em revisão' } }),
        prisma.notification.count({ where: { status: 'pendente' } }),
        prisma.inspection.count(),
        prisma.inspection.count({ where: { status: 'pendente' } }),
      ]);

    res.json({
      totalContracts,
      activeContracts,
      reviewingContracts,
      pendingNotifications,
      totalInspections,
      pendingInspections,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
