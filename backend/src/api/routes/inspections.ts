import { Router } from 'express';
import { validateRequiredFields, sendValidationError } from '../../utils';
import {
  addInspectionAddendum,
  createInspection,
  findInspectionById,
  findInspections,
  updateInspectionStatus,
} from '../../infra/repositories/inspectionRepository';
import { InspectionFilters } from '../../domain/types';
import { prisma } from '../../infra/db/client';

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
    const { endereco, tipo, status, data, createdFromAi, aiSummary, aiJson, observacoes, contractId, tenantId } =
      req.body || {};
    const missing = validateRequiredFields(req.body, ['endereco', 'tipo']);
    if (missing.length) {
      return sendValidationError(res, missing, 'Campos obrigatórios: endereco, tipo.');
    }

    if (contractId) {
      const exists = await prisma.contract.findUnique({ where: { id: contractId } });
      if (!exists) {
        return res.status(400).json({ error: { code: 'INVALID_CONTRACT', message: 'Contrato vinculado não encontrado.' } });
      }
    }
    if (tenantId) {
      const tenantExists = await prisma.tenant.findUnique({ where: { id: tenantId, deletedAt: null } });
      if (!tenantExists) {
        return res.status(400).json({ error: { code: 'INVALID_TENANT', message: 'Inquilino vinculado não encontrado.' } });
      }
    }

    const inspection = await createInspection({
      endereco,
      tipo,
      status,
      data,
      createdFromAi,
      aiSummary,
      aiJson,
      contractId: contractId || undefined,
      tenantRecordId: tenantId || undefined,
      // TODO: considerar persistir observacoes em coluna futura
    });
    res.status(201).json(inspection);
  } catch (err) {
    next(err);
  }
});

router.get('/api/inspections/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: { code: 'INVALID_ID', message: 'ID inválido.' } });
    }
    const inspection = await findInspectionById(id);
    if (!inspection) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Vistoria não encontrada.' } });
    }
    res.json(inspection);
  } catch (err) {
    next(err);
  }
});

router.patch('/api/inspections/:id/status', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: { code: 'INVALID_ID', message: 'ID inválido.' } });
    }
    if (!status || typeof status !== 'string') {
      return res.status(400).json({ error: { code: 'INVALID_STATUS', message: 'Status é obrigatório.' } });
    }

    const updated = await updateInspectionStatus(id, status);
    if (!updated) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Vistoria não encontrada.' } });
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.post('/api/inspections/:id/addendums', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { text } = req.body || {};
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: { code: 'INVALID_ID', message: 'ID inválido.' } });
    }
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: { code: 'INVALID_TEXT', message: 'Texto do aditivo é obrigatório.' } });
    }

    const updated = await addInspectionAddendum(id, text);
    if (!updated) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Vistoria não encontrada.' } });
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
