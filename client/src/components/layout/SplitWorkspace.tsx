import React from "react";

/** Places the editable invoice form beside its live printable preview. */
interface Props {
  editor: React.ReactNode;
  preview: React.ReactNode;
}

export const SplitWorkspace: React.FC<Props> = ({ editor, preview }) => {
  return (
    <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="no-print space-y-5 lg:col-span-5">{editor}</div>
        <div className="print-container lg:col-span-7">{preview}</div>
      </div>
    </main>
  );
};
