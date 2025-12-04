import { prisma } from '../db/client';
import { Contract, ContractFilters } from '../../domain/types';

function mapContract(db: any): Contract {
  return {
    id: db.id,
    titulo: db.titulo,
    endereco: db.endereco,
    tipo: db.tipo,
    status: db.status,
    criadoEm: (db.criadoEm ?? db.createdAt)?.toISOString?.() ?? db.criadoEm ?? db.createdAt,
  };
}

export async function findContracts(filters: ContractFilters): Promise<Contract[]> {
  const where: any = {};

  if (filters.status && filters.status !== 'todos') {
    where.status = filters.status;
  }
  if (filters.tipo && filters.tipo !== 'todos') {
    where.tipo = filters.tipo;
  }
  if (filters.q) {
    const term = filters.q.toLowerCase();
    where.OR = [
      { titulo: { contains: term, mode: 'insensitive' } },
      { endereco: { contains: term, mode: 'insensitive' } },
    ];
  }

  const result = await prisma.contract.findMany({
    where,
    orderBy: { criadoEm: 'desc' },
  });

  return result.map(mapContract);
}

export async function createContract(data: {
  titulo: string;
  endereco: string;
  tipo: string;
  status?: string;
}): Promise<Contract> {
  const created = await prisma.contract.create({
    data: {
      titulo: data.titulo,
      endereco: data.endereco,
      tipo: data.tipo,
      status: data.status || 'ativo',
      criadoEm: new Date(),
    },
  });

  return mapContract(created);
}
