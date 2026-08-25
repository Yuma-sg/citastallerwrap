"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { computeQuote } from "@/lib/quote";

const appointmentSchema = z.object({
  clientName: z.string().min(2, "El nombre es requerido"),
  clientPhone: z.string().min(7, "Teléfono inválido"),
  clientEmail: z.string().email().optional().or(z.literal("")),
  vehicleBrand: z.string().min(1, "La marca es requerida"),
  vehicleModel: z.string().min(1, "El modelo es requerido"),
  vehicleYear: z.string().optional(),
  vehicleColor: z.string().optional(),
  vehicleSize: z.enum(["COMPACTO", "SEDAN", "SUV_PICKUP", "VAN_GRANDE"]),
  date: z.string().min(1, "La fecha es requerida"),
  notes: z.string().optional(),
  workType: z.string().min(1),
  coverage: z.enum(["FULL", "PARCIAL"]),
  materialKey: z.string().optional(),
  finish: z.string().optional(),
  designNotes: z.string().optional(),
  zoneKeys: z.array(z.string()).optional(),
  extraKeys: z.array(z.string()).optional(),
});

function parseListField(formData: FormData, key: string): string[] {
  return formData.getAll(key).map(String).filter(Boolean);
}

export type AppointmentFormState = { error?: string } | undefined;

export async function createAppointmentWithQuote(
  _prevState: AppointmentFormState,
  formData: FormData,
): Promise<AppointmentFormState> {
  const raw = {
    clientName: String(formData.get("clientName") ?? ""),
    clientPhone: String(formData.get("clientPhone") ?? ""),
    clientEmail: String(formData.get("clientEmail") ?? ""),
    vehicleBrand: String(formData.get("vehicleBrand") ?? ""),
    vehicleModel: String(formData.get("vehicleModel") ?? ""),
    vehicleYear: String(formData.get("vehicleYear") ?? ""),
    vehicleColor: String(formData.get("vehicleColor") ?? ""),
    vehicleSize: String(formData.get("vehicleSize") ?? ""),
    date: String(formData.get("date") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    workType: String(formData.get("workType") ?? ""),
    coverage: String(formData.get("coverage") ?? ""),
    materialKey: String(formData.get("materialKey") ?? ""),
    finish: String(formData.get("finish") ?? ""),
    designNotes: String(formData.get("designNotes") ?? ""),
    zoneKeys: parseListField(formData, "zoneKeys"),
    extraKeys: parseListField(formData, "extraKeys"),
  };

  const parsed = appointmentSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => i.message).join(", ") };
  }
  const data = parsed.data;

  const existingClient = await prisma.client.findFirst({ where: { phone: data.clientPhone } });
  const client = existingClient
    ? await prisma.client.update({
        where: { id: existingClient.id },
        data: { name: data.clientName, email: data.clientEmail || undefined },
      })
    : await prisma.client.create({
        data: { name: data.clientName, phone: data.clientPhone, email: data.clientEmail || undefined },
      });

  const vehicle = await prisma.vehicle.create({
    data: {
      brand: data.vehicleBrand,
      model: data.vehicleModel,
      year: data.vehicleYear ? Number(data.vehicleYear) : undefined,
      color: data.vehicleColor || undefined,
      size: data.vehicleSize,
      clientId: client.id,
    },
  });

  const appointment = await prisma.appointment.create({
    data: {
      date: new Date(data.date),
      notes: data.notes || undefined,
      workType: data.workType,
      coverage: data.coverage,
      material: data.materialKey || undefined,
      finish: data.finish || undefined,
      zones: data.zoneKeys && data.zoneKeys.length ? JSON.stringify(data.zoneKeys) : undefined,
      extras: data.extraKeys && data.extraKeys.length ? JSON.stringify(data.extraKeys) : undefined,
      designNotes: data.designNotes || undefined,
      clientId: client.id,
      vehicleId: vehicle.id,
    },
  });

  const catalog = await prisma.catalogItem.findMany();
  const computed = computeQuote(
    {
      coverage: data.coverage,
      vehicleSize: data.vehicleSize,
      materialKey: data.materialKey || null,
      zoneKeys: data.zoneKeys ?? [],
      extraKeys: data.extraKeys ?? [],
    },
    catalog,
  );

  await prisma.quote.create({
    data: {
      appointmentId: appointment.id,
      subtotal: computed.subtotal,
      taxRate: computed.taxRate,
      total: computed.total,
      items: {
        create: computed.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: item.unitPrice,
          total: item.total,
        })),
      },
    },
  });

  revalidatePath("/citas");
  revalidatePath("/");
  redirect(`/citas/${appointment.id}`);
}

export async function updateAppointmentStatus(appointmentId: string, status: string) {
  await prisma.appointment.update({ where: { id: appointmentId }, data: { status: status as never } });
  revalidatePath(`/citas/${appointmentId}`);
  revalidatePath("/citas");
  revalidatePath("/");
}

export async function updateQuoteStatus(quoteId: string, appointmentId: string, status: string) {
  await prisma.quote.update({ where: { id: quoteId }, data: { status: status as never } });
  revalidatePath(`/citas/${appointmentId}`);
  revalidatePath("/");
}

async function recalcQuoteTotals(quoteId: string) {
  const quote = await prisma.quote.findUniqueOrThrow({ where: { id: quoteId }, include: { items: true } });
  const subtotal = Math.round(quote.items.reduce((sum, i) => sum + i.total, 0) * 100) / 100;
  const taxTotal = Math.round(subtotal * quote.taxRate * 100) / 100;
  const total = Math.round((subtotal + taxTotal) * 100) / 100;
  await prisma.quote.update({ where: { id: quoteId }, data: { subtotal, total } });
}

export async function updateQuoteItem(
  itemId: string,
  quoteId: string,
  appointmentId: string,
  quantity: number,
  unitPrice: number,
) {
  const total = Math.round(quantity * unitPrice * 100) / 100;
  await prisma.quoteItem.update({ where: { id: itemId }, data: { quantity, unitPrice, total } });
  await recalcQuoteTotals(quoteId);
  revalidatePath(`/citas/${appointmentId}`);
}

export async function deleteQuoteItem(itemId: string, quoteId: string, appointmentId: string) {
  await prisma.quoteItem.delete({ where: { id: itemId } });
  await recalcQuoteTotals(quoteId);
  revalidatePath(`/citas/${appointmentId}`);
}

export async function addManualQuoteItem(formData: FormData) {
  const quoteId = String(formData.get("quoteId") ?? "");
  const appointmentId = String(formData.get("appointmentId") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const quantity = Number(formData.get("quantity") ?? 1);
  const unit = String(formData.get("unit") ?? "pieza");
  const unitPrice = Number(formData.get("unitPrice") ?? 0);

  if (!description || !quoteId || quantity <= 0) return;

  const total = Math.round(quantity * unitPrice * 100) / 100;
  await prisma.quoteItem.create({
    data: { quoteId, description, quantity, unit, unitPrice, total },
  });
  await recalcQuoteTotals(quoteId);
  revalidatePath(`/citas/${appointmentId}`);
}

export async function updateCatalogItem(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const label = String(formData.get("label") ?? "").trim();
  const price = Number(formData.get("price") ?? 0);
  const active = formData.get("active") === "on";

  if (!id || !label || Number.isNaN(price)) return;

  await prisma.catalogItem.update({ where: { id }, data: { label, price, active } });
  revalidatePath("/tarifario");
  revalidatePath("/citas/nueva");
}
