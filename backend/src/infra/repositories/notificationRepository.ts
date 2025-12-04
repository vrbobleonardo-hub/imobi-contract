import { prisma } from '../db/client';
import { Notification, NotificationFilters } from '../../domain/types';

function mapNotification(db: any): Notification {
  return {
    id: db.id,
    destinatario: db.destinatario,
    assunto: db.assunto,
    tipo: db.tipo,
    status: db.status,
    data: db.data?.toISOString?.() ?? db.data,
  };
}

export async function findNotifications(filters: NotificationFilters): Promise<Notification[]> {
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
      { destinatario: { contains: term, mode: 'insensitive' } },
      { assunto: { contains: term, mode: 'insensitive' } },
    ];
  }

  const result = await prisma.notification.findMany({
    where,
    orderBy: { data: 'desc' },
  });

  return result.map(mapNotification);
}

export async function createNotification(data: {
  destinatario: string;
  assunto: string;
  tipo: string;
  status?: string;
}): Promise<Notification> {
  const created = await prisma.notification.create({
    data: {
      destinatario: data.destinatario,
      assunto: data.assunto,
      tipo: data.tipo,
      status: data.status || 'pendente',
      data: new Date(),
    },
  });

  return mapNotification(created);
}
