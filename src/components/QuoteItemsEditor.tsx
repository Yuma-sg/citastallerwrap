"use client";

import { useState, useTransition } from "react";
import { updateQuoteItem, deleteQuoteItem, addManualQuoteItem } from "@/lib/actions";
import { formatMoney } from "@/lib/format";

type Item = {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
};

export default function QuoteItemsEditor({
  quoteId,
  appointmentId,
  items,
}: {
  quoteId: string;
  appointmentId: string;
  items: Item[];
}) {
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted border-b border-border">
              <th className="py-2 font-medium">Concepto</th>
              <th className="py-2 font-medium w-20">Cant.</th>
              <th className="py-2 font-medium w-28">P. unitario</th>
              <th className="py-2 font-medium w-28 text-right">Total</th>
              <th className="py-2 w-8"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item) => (
              <ItemRow key={item.id} item={item} quoteId={quoteId} appointmentId={appointmentId} />
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="py-4 text-center text-muted text-sm">
                  Sin conceptos todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AddItemForm quoteId={quoteId} appointmentId={appointmentId} />
    </div>
  );
}

function ItemRow({
  item,
  quoteId,
  appointmentId,
}: {
  item: Item;
  quoteId: string;
  appointmentId: string;
}) {
  const [quantity, setQuantity] = useState(item.quantity);
  const [unitPrice, setUnitPrice] = useState(item.unitPrice);
  const [pending, startTransition] = useTransition();

  const dirty = quantity !== item.quantity || unitPrice !== item.unitPrice;
  const total = quantity * unitPrice;

  function save() {
    startTransition(() => {
      updateQuoteItem(item.id, quoteId, appointmentId, quantity, unitPrice);
    });
  }

  function remove() {
    startTransition(() => {
      deleteQuoteItem(item.id, quoteId, appointmentId);
    });
  }

  return (
    <tr className={pending ? "opacity-50" : undefined}>
      <td className="py-2 pr-2">
        <div>{item.description}</div>
        <div className="text-xs text-muted">{item.unit}</div>
      </td>
      <td className="py-2 pr-2">
        <input
          type="number"
          min={0}
          step="0.01"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="w-16 rounded-md border border-border bg-background px-2 py-1 text-sm"
        />
      </td>
      <td className="py-2 pr-2">
        <input
          type="number"
          min={0}
          step="0.01"
          value={unitPrice}
          onChange={(e) => setUnitPrice(Number(e.target.value))}
          className="w-24 rounded-md border border-border bg-background px-2 py-1 text-sm"
        />
      </td>
      <td className="py-2 pr-2 text-right font-medium">{formatMoney(total)}</td>
      <td className="py-2 text-right whitespace-nowrap">
        {dirty && (
          <button
            type="button"
            onClick={save}
            disabled={pending}
            className="text-xs text-brand-dark hover:underline mr-2"
          >
            Guardar
          </button>
        )}
        <button type="button" onClick={remove} disabled={pending} className="text-xs text-red-600 hover:underline">
          Quitar
        </button>
      </td>
    </tr>
  );
}

function AddItemForm({ quoteId, appointmentId }: { quoteId: string; appointmentId: string }) {
  return (
    <form action={addManualQuoteItem} className="grid grid-cols-[1fr_70px_90px_100px_auto] gap-2 items-end text-sm">
      <input type="hidden" name="quoteId" value={quoteId} />
      <input type="hidden" name="appointmentId" value={appointmentId} />
      <label className="block">
        <span className="block mb-1 text-xs text-muted">Concepto adicional</span>
        <input
          name="description"
          required
          className="w-full rounded-md border border-border bg-background px-2 py-1.5"
        />
      </label>
      <label className="block">
        <span className="block mb-1 text-xs text-muted">Cant.</span>
        <input
          name="quantity"
          type="number"
          min={0.01}
          step="0.01"
          defaultValue={1}
          className="w-full rounded-md border border-border bg-background px-2 py-1.5"
        />
      </label>
      <label className="block">
        <span className="block mb-1 text-xs text-muted">Unidad</span>
        <input
          name="unit"
          defaultValue="pieza"
          className="w-full rounded-md border border-border bg-background px-2 py-1.5"
        />
      </label>
      <label className="block">
        <span className="block mb-1 text-xs text-muted">P. unitario</span>
        <input
          name="unitPrice"
          type="number"
          min={0}
          step="0.01"
          defaultValue={0}
          className="w-full rounded-md border border-border bg-background px-2 py-1.5"
        />
      </label>
      <button type="submit" className="rounded-md border border-border px-3 py-1.5 hover:bg-black/5">
        + Agregar
      </button>
    </form>
  );
}
