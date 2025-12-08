import { prisma } from '../db/client';
import { Contract } from '../../domain/types';
import { PersonInput } from './tenantRepository';

function mapLandlord(landlord: any) {
  const contracts =
    landlord.contracts?.map((c: { contract: Contract }) => ({
      id: c.contract.id,
      titulo: c.contract.titulo,
      endereco: c.contract.endereco,
      status: c.contract.status,
      tipo: c.contract.tipo,
      criadoEm: c.contract.criadoEm,
    })) || [];

  return {
    ...landlord,
    name: landlord.fullName, // compat
    contracts,
  };
}

export async function createLandlord(data: PersonInput) {
  return prisma.landlord.create({ data });
}

export async function updateLandlord(id: string, data: PersonInput) {
  return prisma.landlord.update({
    where: { id },
    data,
  });
}

export async function deleteLandlord(id: string) {
  const hasContracts = await prisma.contractLandlord.count({ where: { landlordId: id } });
  if (hasContracts > 0) {
    return prisma.landlord.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
  return prisma.landlord.delete({ where: { id } });
}

export async function findLandlordById(id: string) {
  const landlord = await prisma.landlord.findUnique({
    where: { id },
    include: { contracts: { include: { contract: true } } },
  });
  if (!landlord || landlord.deletedAt) return null;
  return mapLandlord(landlord);
}

export async function listLandlords(q?: string) {
  const contains = q ? ({ contains: q, mode: 'insensitive' as const }) : undefined;
  const list = await prisma.landlord.findMany({
    where: {
      deletedAt: null,
      ...(contains
        ? {
            OR: [{ fullName: contains }, { email: contains }, { cpf: contains }],
          }
        : {}),
    },
    include: { contracts: { include: { contract: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return list.map(mapLandlord);
}
