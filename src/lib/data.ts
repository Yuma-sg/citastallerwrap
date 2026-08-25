import { prisma } from "@/lib/prisma";

export async function getCatalog() {
  return prisma.catalogItem.findMany({
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });
}

export async function getCatalogByCategory() {
  const items = await getCatalog();
  return {
    materiales: items.filter((i) => i.category === "MATERIAL"),
    superficies: items.filter((i) => i.category === "SUPERFICIE"),
    zonas: items.filter((i) => i.category === "ZONA"),
    extras: items.filter((i) => i.category === "EXTRA"),
  };
}

export async function getAppointments() {
  return prisma.appointment.findMany({
    include: { client: true, vehicle: true, quote: true },
    orderBy: { date: "asc" },
  });
}

export async function getAppointmentById(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
    include: {
      client: true,
      vehicle: true,
      quote: { include: { items: true } },
    },
  });
}

export async function getDashboardStats() {
  const [total, pendientes, hoy, cotizacionesBorrador, cotizacionesAprobadas] = await Promise.all([
    prisma.appointment.count(),
    prisma.appointment.count({ where: { status: "PENDIENTE" } }),
    prisma.appointment.count({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lt: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      },
    }),
    prisma.quote.count({ where: { status: "BORRADOR" } }),
    prisma.quote.findMany({ where: { status: "APROBADA" }, select: { total: true } }),
  ]);

  const ingresoAprobado = cotizacionesAprobadas.reduce((sum, q) => sum + q.total, 0);

  return { total, pendientes, hoy, cotizacionesBorrador, ingresoAprobado };
}
