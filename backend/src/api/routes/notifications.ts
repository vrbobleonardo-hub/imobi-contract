import { Router } from 'express';
import { validateRequiredFields, sendValidationError } from '../../utils';
import { createNotification, findNotifications } from '../../infra/repositories/notificationRepository';
import { NotificationFilters } from '../../domain/types';

const router = Router();

router.get('/api/notifications', async (req, res, next) => {
  try {
    const filters: NotificationFilters = {
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      tipo: typeof req.query.tipo === 'string' ? req.query.tipo : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
    };

    const result = await findNotifications(filters);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/api/notifications', async (req, res, next) => {
  try {
    const { destinatario, assunto, tipo, status } = req.body || {};
    const missing = validateRequiredFields(req.body, ['destinatario', 'assunto', 'tipo']);
    if (missing.length) {
      return sendValidationError(res, missing, 'Campos obrigatórios: destinatario, assunto, tipo.');
    }

    const notification = await createNotification({ destinatario, assunto, tipo, status });
    res.status(201).json(notification);
  } catch (err) {
    next(err);
  }
});

export default router;
