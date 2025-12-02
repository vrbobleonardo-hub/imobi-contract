import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import crypto from 'crypto';
import { Contract, Notification, Inspection } from './models';
import { sendValidationError, validateRequiredFields } from './utils';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const contracts: Contract[] = [
  {
    id: crypto.randomUUID(),
    titulo: 'Locação apartamento - Centro',
    endereco: 'Rua das Flores, 123 - Centro',
    tipo: 'residencial',
    status: 'ativo',
    criadoEm: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    titulo: 'Loja térrea - Galeria Sol',
    endereco: 'Av. Paulista, 1000 - Loja 5',
    tipo: 'comercial',
    status: 'em revisão',
    criadoEm: new Date().toISOString(),
  },
];

const notifications: Notification[] = [
  {
    id: crypto.randomUUID(),
    destinatario: 'Maria Souza',
    assunto: 'Reajuste anual de aluguel',
    tipo: 'reajuste',
    status: 'pendente',
    data: new Date().toISOString(),
  },
];

const inspections: Inspection[] = [
  {
    id: crypto.randomUUID(),
    endereco: 'Rua das Flores, 123 - Centro',
    tipo: 'entrada',
    status: 'pendente',
    data: new Date().toISOString(),
  },
];

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/contracts', (req, res) => {
  const { status, tipo, q } = req.query;
  let result = [...contracts];
  if (status && typeof status === 'string' && status !== 'todos') {
    result = result.filter((c) => c.status === status);
  }
  if (tipo && typeof tipo === 'string' && tipo !== 'todos') {
    result = result.filter((c) => c.tipo === tipo);
  }
  if (q && typeof q === 'string') {
    const term = q.toLowerCase();
    result = result.filter(
      (c) =>
        c.titulo.toLowerCase().includes(term) ||
        c.endereco.toLowerCase().includes(term)
    );
  }
  result = result.sort(
    (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
  );
  res.json(result);
});

app.post('/api/contracts', (req, res) => {
  const { titulo, endereco, tipo, status } = req.body || {};
  const missing = validateRequiredFields(req.body, ['titulo', 'endereco', 'tipo']);
  if (missing.length) {
    return sendValidationError(res, missing, 'Campos obrigatórios: titulo, endereco, tipo.');
  }

  const contract: Contract = {
    id: crypto.randomUUID(),
    titulo,
    endereco,
    tipo,
    status: status || 'ativo',
    criadoEm: new Date().toISOString(),
  };

  contracts.push(contract);
  res.status(201).json(contract);
});

app.get('/api/notifications', (req, res) => {
  const { status, tipo, q } = req.query;
  let result = [...notifications];
  if (status && typeof status === 'string' && status !== 'todos') {
    result = result.filter((n) => n.status === status);
  }
  if (tipo && typeof tipo === 'string' && tipo !== 'todos') {
    result = result.filter((n) => n.tipo === tipo);
  }
  if (q && typeof q === 'string') {
    const term = q.toLowerCase();
    result = result.filter(
      (n) =>
        n.destinatario.toLowerCase().includes(term) ||
        n.assunto.toLowerCase().includes(term)
    );
  }
  result = result.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  res.json(result);
});

app.post('/api/notifications', (req, res) => {
  const { destinatario, assunto, tipo, status } = req.body || {};
  const missing = validateRequiredFields(req.body, ['destinatario', 'assunto', 'tipo']);
  if (missing.length) {
    return sendValidationError(res, missing, 'Campos obrigatórios: destinatario, assunto, tipo.');
  }

  const notification: Notification = {
    id: crypto.randomUUID(),
    destinatario,
    assunto,
    tipo,
    status: status || 'pendente',
    data: new Date().toISOString(),
  };

  notifications.push(notification);
  res.status(201).json(notification);
});

app.get('/api/inspections', (req, res) => {
  const { status, tipo, q } = req.query;
  let result = [...inspections];
  if (status && typeof status === 'string' && status !== 'todos') {
    result = result.filter((i) => i.status === status);
  }
  if (tipo && typeof tipo === 'string' && tipo !== 'todos') {
    result = result.filter((i) => i.tipo === tipo);
  }
  if (q && typeof q === 'string') {
    const term = q.toLowerCase();
    result = result.filter((i) => i.endereco.toLowerCase().includes(term));
  }
  result = result.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  res.json(result);
});

app.post('/api/inspections', (req, res) => {
  const { endereco, tipo, status, data } = req.body || {};
  const missing = validateRequiredFields(req.body, ['endereco', 'tipo']);
  if (missing.length) {
    return sendValidationError(res, missing, 'Campos obrigatórios: endereco, tipo.');
  }

  const inspection: Inspection = {
    id: crypto.randomUUID(),
    endereco,
    tipo,
    status: status || 'pendente',
    data: data || new Date().toISOString(),
  };

  inspections.push(inspection);
  res.status(201).json(inspection);
});

app.get('/api/dashboard/summary', (_req, res) => {
  const totalContracts = contracts.length;
  const activeContracts = contracts.filter((c) => c.status === 'ativo').length;
  const reviewingContracts = contracts.filter((c) => c.status === 'em revisão').length;

  const pendingNotifications = notifications.filter((n) => n.status === 'pendente').length;

  const totalInspections = inspections.length;
  const pendingInspections = inspections.filter((i) => i.status === 'pendente').length;

  res.json({
    totalContracts,
    activeContracts,
    reviewingContracts,
    pendingNotifications,
    totalInspections,
    pendingInspections,
  });
});

app.post('/api/chat', (req, res) => {
  const { message, mode } = req.body || {};
  let reply =
    'Sou o Mentor Jurídico. Em breve vou responder com base na Lei do Inquilinato, Código Civil e CPC.';

  if (mode === 'contract') {
    reply =
      'Aqui vou te ajudar a gerar um rascunho de contrato. Informe tipo, partes e endereço que sugiro cláusulas.';
  } else if (mode === 'notification') {
    reply =
      'Aqui vou te ajudar a gerar uma notificação. Diga destinatário, assunto e contexto que monto um texto base.';
  } else if (mode === 'inspection') {
    reply =
      'Aqui vou te ajudar a montar uma vistoria. Diga endereço, tipo (entrada/saída) e pontos principais.';
  } else if (mode === 'mentor') {
    reply =
      'Sou o Mentor Jurídico. Posso orientar sobre Lei do Inquilinato, Código Civil e CPC.';
  }

  res.json({ reply, echo: message ?? '', mode: mode ?? 'mentor' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Erro interno no servidor.',
    },
  });
});
