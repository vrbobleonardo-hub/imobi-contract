import { prisma } from '../db/client';
import { Inspection, InspectionFilters } from '../../domain/types';

function mapInspection(db: any): Inspection {
  return {
    id: db.id,
    endereco: db.endereco,
    tipo: db.tipo,
    status: db.status,
    data: db.data?.toISOString?.() ?? db.data,
    createdFromAi: db.createdFromAi ?? false,
    aiSummary: db.aiSummary ?? null,
    aiJson: db.aiJson ?? null,
  };
}

export async function findInspections(filters: InspectionFilters): Promise<Inspection[]> {
  const where: any = {};

  if (filters.status && filters.status !== 'todos') {
    where.status = filters.status;
  }
  if (filters.tipo && filters.tipo !== 'todos') {
    where.tipo = filters.tipo;
  }
  if (filters.q) {
    const term = filters.q.toLowerCase();
    where.OR = [{ endereco: { contains: term, mode: 'insensitive' } }];
  }

  const result = await prisma.inspection.findMany({
    where,
    orderBy: { data: 'desc' },
  });

  return result.map(mapInspection);
}

export async function createInspection(data: {
  endereco: string;
  tipo: string;
  status?: string;
  data?: string;
  createdFromAi?: boolean;
  aiSummary?: string | null;
  aiJson?: string | null;
}): Promise<Inspection> {
  const created = await prisma.inspection.create({
    data: {
      endereco: data.endereco,
      tipo: data.tipo,
      status: data.status || 'pendente',
      data: data?.data ? new Date(data.data) : new Date(),
      createdFromAi: data.createdFromAi ?? false,
      aiSummary: data.aiSummary ?? null,
      aiJson: data.aiJson ? JSON.stringify(data.aiJson) : null,
    },
  });

  return mapInspection(created);
}
