export type MaritalStatus = 'SOLTEIRO' | 'CASADO' | 'UNIAO_ESTAVEL' | 'DIVORCIADO' | 'VIUVO';
export type MaritalRegime = 'COMUNHAO_PARCIAL' | 'COMUNHAO_TOTAL' | 'SEPARACAO_TOTAL' | 'OUTRO';

export type PersonSummary = {
  id: string;
  fullName: string;
  cpf: string;
  email?: string | null;
  phone?: string | null;
};

export type Contract = {
  id: string;
  titulo: string;
  endereco: string;
  tipo: string;
  status: string;
  criadoEm: string;
  startDate?: string;
  endDate?: string;
  rentValue?: number;
  condoValue?: number;
  iptuValue?: number;
  depositValue?: number;
  dueDay?: number;
  city?: string;
  state?: string;
  fullAddress?: string;
  propertyDescription?: string | null;
  generatedText?: string | null;
  landlords?: PersonSummary[];
  tenants?: PersonSummary[];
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
  aiJson?: any;
  contractId?: string | null;
  tenantRecordId?: string | null;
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
