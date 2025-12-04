export type Contract = {
  id: string;
  titulo: string;
  endereco: string;
  tipo: string;
  status: string;
  criadoEm: string;
};

export type Notification = {
  id: string;
  destinatario: string;
  assunto: string;
  tipo: string;
  status: string;
  data: string;
};

export type Inspection = {
  id: number;
  endereco: string;
  tipo: string;
  status: string;
  data: string;
  createdFromAi?: boolean;
  aiSummary?: string;
  aiJson?: any;
};

export type DashboardSummary = {
  totalContracts: number;
  activeContracts: number;
  reviewingContracts: number;
  pendingNotifications: number;
  totalInspections: number;
  pendingInspections: number;
};

export type PlanId = 'basic_monthly' | 'pro_monthly';

const API_BASE = 'http://localhost:4000';

export type ChatResponse = {
  reply: string;
  mode: string;
  source?: 'gemini' | 'fallback';
};

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Erro na requisição');
  }
  return response.json() as Promise<T>;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const res = await fetch(`${API_BASE}/api/dashboard/summary`);
  return handleResponse<DashboardSummary>(res);
}

export async function getContracts(params?: {
  status?: string;
  tipo?: string;
  q?: string;
}): Promise<Contract[]> {
  const url = new URL(`${API_BASE}/api/contracts`);
  if (params?.status) url.searchParams.set('status', params.status);
  if (params?.tipo) url.searchParams.set('tipo', params.tipo);
  if (params?.q) url.searchParams.set('q', params.q);
  const res = await fetch(url);
  return handleResponse<Contract[]>(res);
}

export async function createContract(data: {
  titulo: string;
  endereco: string;
  tipo: string;
  status?: string;
}): Promise<Contract> {
  const res = await fetch(`${API_BASE}/api/contracts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Contract>(res);
}

export async function generateContractDraft(description: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: description, mode: 'contract' }),
  });
  const data = await handleResponse<{ reply: string }>(res);
  return data.reply;
}

export async function getNotifications(params?: {
  status?: string;
  tipo?: string;
  q?: string;
}): Promise<Notification[]> {
  const url = new URL(`${API_BASE}/api/notifications`);
  if (params?.status) url.searchParams.set('status', params.status);
  if (params?.tipo) url.searchParams.set('tipo', params.tipo);
  if (params?.q) url.searchParams.set('q', params.q);
  const res = await fetch(url);
  return handleResponse<Notification[]>(res);
}

export async function createNotification(data: {
  destinatario: string;
  assunto: string;
  tipo: string;
  status?: string;
}): Promise<Notification> {
  const res = await fetch(`${API_BASE}/api/notifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Notification>(res);
}

export async function generateNotificationDraft(description: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: description, mode: 'notification' }),
  });
  const data = await handleResponse<{ reply: string }>(res);
  return data.reply;
}

export async function getInspections(params?: {
  status?: string;
  tipo?: string;
  q?: string;
}): Promise<Inspection[]> {
  const url = new URL(`${API_BASE}/api/inspections`);
  if (params?.status) url.searchParams.set('status', params.status);
  if (params?.tipo) url.searchParams.set('tipo', params.tipo);
  if (params?.q) url.searchParams.set('q', params.q);
  const res = await fetch(url);
  return handleResponse<Inspection[]>(res);
}

export async function createInspection(data: {
  endereco: string;
  tipo: string;
  status?: string;
  data?: string;
  createdFromAi?: boolean;
  aiSummary?: string;
  aiJson?: any;
}): Promise<Inspection> {
  const res = await fetch(`${API_BASE}/api/inspections`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Inspection>(res);
}

export async function generateInspectionDraft(description: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: description, mode: 'inspection' }),
  });
  const data = await handleResponse<{ reply: string }>(res);
  return data.reply;
}

export async function sendChatMessage(
  message: string,
  mode: 'mentor' | 'contract' | 'notification' | 'inspection' = 'mentor'
): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, mode }),
  });
  return handleResponse<ChatResponse>(res);
}

export type InspectionDamage = {
  tipo: string;
  severidade: 'leve' | 'moderado' | 'grave';
  descricao: string;
  acaoRecomendada: string;
};

export type InspectionPhotoAnalysis = {
  fotoId: string;
  ambiente: string;
  descricao: string;
  danos: InspectionDamage[];
};

export type InspectionVisionResponse = {
  source: 'gemini' | 'fallback';
  laudoGeral: string;
  fotos: InspectionPhotoAnalysis[];
  debugReason?: string;
};

export async function analyzeInspectionWithImages(params: {
  endereco: string;
  tipo: string;
  observacoes?: string;
  fotos: {
    file: File;
    ambiente?: string;
    nota?: string;
  }[];
}): Promise<InspectionVisionResponse> {
  const form = new FormData();
  form.append('endereco', params.endereco);
  form.append('tipo', params.tipo);
  if (params.observacoes) form.append('observacoes', params.observacoes);

  params.fotos.forEach((foto) => {
    form.append('files', foto.file);
    form.append('ambientes', foto.ambiente || '');
    form.append('notas', foto.nota || '');
  });

  const res = await fetch(`${API_BASE}/api/inspections/analyze`, {
    method: 'POST',
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Erro ao analisar fotos com IA');
  }

  return res.json() as Promise<InspectionVisionResponse>;
}

export async function createCheckoutSession(planId: PlanId, email: string): Promise<{
  checkoutUrl: string;
  preferenceId: string;
  subscriptionId: number;
}> {
  const res = await fetch(`${API_BASE}/api/billing/create-checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ planId, email }),
  });
  return handleResponse<{
    checkoutUrl: string;
    preferenceId: string;
    subscriptionId: number;
  }>(res);
}

export async function getSubscriptionStatus(email: string): Promise<{
  hasActiveSubscription: boolean;
  planId?: PlanId;
  validUntil?: string;
  status?: string;
}> {
  const url = new URL(`${API_BASE}/api/billing/subscription-status`);
  url.searchParams.set('email', email);
  const res = await fetch(url.toString());
  return handleResponse<{
    hasActiveSubscription: boolean;
    planId?: PlanId;
    validUntil?: string;
    status?: string;
  }>(res);
}
