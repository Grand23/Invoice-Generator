import React from "react";
import { ClientDetails } from "../../types/invoice";
import { InputField } from "../common/InputField";

/** Edits the customer information printed in the invoice's bill-to section. */
interface Props {
  client: ClientDetails;
  onChange: (updated: ClientDetails) => void;
}

export const ClientDetailsForm: React.FC<Props> = ({ client, onChange }) => {
  const handleField = (field: keyof ClientDetails, value: string) => {
    onChange({ ...client, [field]: value });
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-800">
        2. Bill To (Client Details)
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InputField
          label="Client Company"
          value={client.company}
          onChange={(e) => handleField("company", e.target.value)}
        />
        <InputField
          label="Contact Person"
          value={client.name}
          onChange={(e) => handleField("name", e.target.value)}
        />
        <InputField
          label="Client Email"
          type="email"
          value={client.email}
          onChange={(e) => handleField("email", e.target.value)}
        />
        <InputField
          label="Client VAT Number"
          value={client.vatNumber}
          onChange={(e) => handleField("vatNumber", e.target.value)}
        />
        <div className="sm:col-span-2">
          <InputField
            label="Billing Address"
            value={client.address}
            onChange={(e) => handleField("address", e.target.value)}
          />
        </div>
      </div>
    </section>
  );
};
