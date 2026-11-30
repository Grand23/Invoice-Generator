import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { CurrencyCode, LineItem } from "../../types/invoice";
import { formatCurrency } from "../../utils/formatCurrency";
import { Button } from "../common/Button";

/** Adds, edits, and removes invoice lines while displaying each line amount. */
interface Props {
  items: LineItem[];
  currency: CurrencyCode;
  onChange: (items: LineItem[]) => void;
}

export const LineItemsTable: React.FC<Props> = ({
  items,
  currency,
  onChange,
}) => {
  const addItem = () => {
    onChange([
      ...items,
      { id: `item-${Date.now()}`, description: "", quantity: 1, unitPrice: 0 },
    ]);
  };

  const updateItem = (
    id: string,
    field: keyof LineItem,
    value: string | number,
  ) => {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-800">
          4. Line Items
        </h2>
        <Button type="button" variant="secondary" size="sm" onClick={addItem}>
          <Plus className="h-3.5 w-3.5" />
          Add Item
        </Button>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const lineTotal =
            (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
          return (
            <div
              key={item.id}
              className="grid grid-cols-12 items-end gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-3"
            >
              <div className="col-span-12 sm:col-span-5">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Description #{idx + 1}
                </label>
                <input
                  type="text"
                  placeholder="Service or product description"
                  value={item.description}
                  onChange={(e) =>
                    updateItem(item.id, "description", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="col-span-4 sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Qty
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(
                      item.id,
                      "quantity",
                      parseFloat(e.target.value) || 0,
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="col-span-5 sm:col-span-3">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Unit Price
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) =>
                    updateItem(
                      item.id,
                      "unitPrice",
                      parseFloat(e.target.value) || 0,
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="col-span-3 flex items-center justify-end gap-1 sm:col-span-2">
                <span className="truncate text-xs font-semibold text-slate-700">
                  {formatCurrency(lineTotal, currency)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  disabled={items.length <= 1}
                  className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                  title="Remove row"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
