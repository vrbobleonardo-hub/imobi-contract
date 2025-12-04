import { Router } from 'express';
import { validateRequiredFields, sendValidationError } from '../../utils';
import { createInspection, findInspections } from '../../infra/repositories/inspectionRepository';
import { InspectionFilters } from '../../domain/types';

const router = Router();

router.get('/api/inspections', async (req, res, next) => {
  try {
    const filters: InspectionFilters = {
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      tipo: typeof req.query.tipo === 'string' ? req.query.tipo : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
    };

    const result = await findInspections(filters);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/api/inspections', async (req, res, next) => {
  try {
    const { endereco, tipo, status, data, createdFromAi, aiSummary, aiJson, observacoes } = req.body || {};
    const missing = validateRequiredFields(req.body, ['endereco', 'tipo']);
    if (missing.length) {
      return sendValidationError(res, missing, 'Campos obrigatórios: endereco, tipo.');
    }

    const inspection = await createInspection({
      endereco,
      tipo,
      status,
      data,
      createdFromAi,
      aiSummary,
      aiJson,
      // TODO: considerar persistir observacoes em coluna futura
    });
    res.status(201).json(inspection);
  } catch (err) {
    next(err);
  }
});

export default router;
