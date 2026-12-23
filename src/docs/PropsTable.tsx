"use client";

import type { ReactNode } from "react";
import { Table, type Column } from "@/components";

export type PropRow = { name: string; type: string; default?: string; description?: ReactNode };

const columns: Column<PropRow>[] = [
  { key: "name", header: "Prop", width: 150, mono: true },
  { key: "type", header: "Type", width: 340, mono: true, render: (r) => <span className="props-table__type">{r.type}</span> },
  { key: "default", header: "Default", width: 140, mono: true, render: (r) => r.default ?? "—" },
  { key: "description", header: "Description", flex: true, render: (r) => <span className="props-table__desc">{r.description}</span> },
];

/** Docs site: a component's props, as a read-only Table. */
export function PropsTable({ rows }: { rows: PropRow[] }) {
  return <Table columns={columns} rows={rows} rowKey={(r) => r.name} editable={false} fill className="docs-table props-table" />;
}
