"use client";

import { updateAppointmentStatus, updateQuoteStatus } from "@/lib/actions";
import StatusSelect from "@/components/StatusSelect";
import { APPOINTMENT_STATUS_LABELS, QUOTE_STATUS_LABELS } from "@/lib/format";

const appointmentOptions = Object.entries(APPOINTMENT_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const quoteOptions = Object.entries(QUOTE_STATUS_LABELS).map(([value, label]) => ({ value, label }));

export function AppointmentStatus({ appointmentId, status }: { appointmentId: string; status: string }) {
  return (
    <StatusSelect
      value={status}
      options={appointmentOptions}
      onChange={(value) => updateAppointmentStatus(appointmentId, value)}
    />
  );
}

export function QuoteStatus({
  quoteId,
  appointmentId,
  status,
}: {
  quoteId: string;
  appointmentId: string;
  status: string;
}) {
  return (
    <StatusSelect
      value={status}
      options={quoteOptions}
      onChange={(value) => updateQuoteStatus(quoteId, appointmentId, value)}
    />
  );
}
