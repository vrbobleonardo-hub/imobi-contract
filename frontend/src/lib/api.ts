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
  id: string;
  endereco: string;
  tipo: string;
  status: string;
  data: string;
};

export type DashboardSummary = {
  totalContracts: number;
  activeContracts: number;
  reviewingContracts: number;
  pendingNotifications: number;
  totalInspections: number;
  pendingInspections: number;
};

const API_BASE = 'http://localhost:4000';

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
): Promise<{ reply: string }> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, mode }),
  });
  return handleResponse<{ reply: string }>(res);
}
