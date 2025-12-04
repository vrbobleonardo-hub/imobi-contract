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
  aiSummary?: string | null;
  aiJson?: string | null;
};

export type Subscription = {
  id: number;
  email: string;
  planId: string;
  status: string;
  priceCents: number;
  currency: string;
  mpPrefId?: string | null;
  mpPaymentId?: string | null;
  validUntil?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ContractFilters = {
  status?: string;
  tipo?: string;
  q?: string;
};

export type NotificationFilters = {
  status?: string;
  tipo?: string;
  q?: string;
};

export type InspectionFilters = {
  status?: string;
  tipo?: string;
  q?: string;
};
