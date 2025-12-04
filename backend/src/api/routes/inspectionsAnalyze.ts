import { Router } from 'express';
import multer from 'multer';
import { analyzeInspectionImagesWithGemini } from '../../ai/geminiClient';
import { validateRequiredFields } from '../../utils';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/api/inspections/analyze', upload.array('files'), async (req: any, res) => {
  try {
    const { endereco, tipo, observacoes } = req.body || {};

    const missing = validateRequiredFields(req.body, ['endereco', 'tipo']);
    if (missing.length) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Campos obrigatórios: endereco, tipo.',
          fields: missing,
        },
      });
    }

    if (!req.files || !(req.files instanceof Array) || req.files.length === 0) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Envie ao menos uma imagem em "files".',
        },
      });
    }

    const ambientes = Array.isArray(req.body.ambientes)
      ? req.body.ambientes
      : typeof req.body.ambientes === 'string'
      ? [req.body.ambientes]
      : [];

    const notas = Array.isArray(req.body.notas)
      ? req.body.notas
      : typeof req.body.notas === 'string'
      ? [req.body.notas]
      : [];

    const images = req.files.map((file: Express.Multer.File, idx: number) => {
      const base64 = file.buffer.toString('base64'); // sem prefixo data:
      return {
        fotoId: file.originalname || `foto-${idx + 1}`,
        mimeType: file.mimetype,
        base64,
        ambiente: ambientes[idx] || '',
        nota: notas[idx] || '',
      };
    });

    console.log(`[inspections/analyze] endereco=${endereco} tipo=${tipo} imagens=${images.length}`);

    const result = await analyzeInspectionImagesWithGemini({
      tipo,
      endereco,
      observacoes,
      images,
    });

    return res.json(result);
  } catch (err) {
    console.error('[Inspections Analyze] Erro inesperado:', err);
    return res.status(500).json({
      error: {
        code: 'INSPECTION_ANALYZE_ERROR',
        message: 'Não foi possível analisar as fotos agora.',
        debugReason: (err as Error)?.message,
      },
    });
  }
});

export default router;
