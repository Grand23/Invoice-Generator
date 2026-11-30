import React from "react";
import { Upload, X } from "lucide-react";
import { BusinessDetails } from "../../types/invoice";
import { InputField } from "../common/InputField";

/** Edits the seller's contact, tax, address, and optional logo details. */
interface Props {
  business: BusinessDetails;
  onChange: (updated: BusinessDetails) => void;
}

export const BusinessDetailsForm: React.FC<Props> = ({
  business,
  onChange,
}) => {
  const handleField = (field: keyof BusinessDetails, value: string | null) => {
    onChange({ ...business, [field]: value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => handleField("logoUrl", reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-800">
        1. Your Business Details
      </h2>

      <div className="mb-4 flex items-center gap-4">
        {business.logoUrl ? (
          <div className="relative h-16 w-28 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1">
            <img
              src={business.logoUrl}
              alt="Company logo"
              className="h-full w-full object-contain"
            />
            <button
              type="button"
              onClick={() => handleField("logoUrl", null)}
              className="absolute top-1 right-1 rounded-full bg-slate-800/80 p-0.5 text-white hover:bg-red-600"
              title="Remove logo"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <label className="flex h-16 w-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 hover:border-blue-500 hover:text-blue-600">
            <Upload className="mb-1 h-4 w-4" />
            <span>Upload Logo</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </label>
        )}
        <p className="text-xs text-slate-500">PNG or SVG recommended.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <InputField
          label="Company / Sender Name"
          value={business.name}
          onChange={(e) => handleField("name", e.target.value)}
        />
        <InputField
          label="VAT / Tax Reg. No."
          value={business.vatNumber}
          onChange={(e) => handleField("vatNumber", e.target.value)}
        />
        <InputField
          label="Email Address"
          type="email"
          value={business.email}
          onChange={(e) => handleField("email", e.target.value)}
        />
        <InputField
          label="Phone Number"
          value={business.phone}
          onChange={(e) => handleField("phone", e.target.value)}
        />
        <div className="sm:col-span-2">
          <InputField
            label="Street Address"
            value={business.address}
            onChange={(e) => handleField("address", e.target.value)}
          />
        </div>
      </div>
    </section>
  );
};
