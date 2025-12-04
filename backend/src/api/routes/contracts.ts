import { Router } from 'express';
import { validateRequiredFields, sendValidationError } from '../../utils';
import { createContract, findContracts } from '../../infra/repositories/contractRepository';
import { ContractFilters } from '../../domain/types';

const router = Router();

router.get('/api/contracts', async (req, res, next) => {
  try {
    const filters: ContractFilters = {
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      tipo: typeof req.query.tipo === 'string' ? req.query.tipo : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
    };

    const result = await findContracts(filters);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/api/contracts', async (req, res, next) => {
  try {
    const { titulo, endereco, tipo, status } = req.body || {};
    const missing = validateRequiredFields(req.body, ['titulo', 'endereco', 'tipo']);
    if (missing.length) {
      return sendValidationError(res, missing, 'Campos obrigatórios: titulo, endereco, tipo.');
    }

    const contract = await createContract({ titulo, endereco, tipo, status });
    res.status(201).json(contract);
  } catch (err) {
    next(err);
  }
});

export default router;
