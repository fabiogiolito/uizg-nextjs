"use client";

import { useMemo } from "react";
import { Swatch, Table, Text } from "@/components";
import { resolveToken, useMounted, useTokenVersion } from "./tokens";

export type VarRow = { name: string; value: string };

/** Docs site: CSS variables a component uses, with the declared value and what the browser resolves it to. Updates live. */
export function VarsTable({ rows }: { rows: VarRow[] }) {
  const version = useTokenVersion();
  const mounted = useMounted();
  // Resolved on the client only (reads computed styles), recomputed when tokens change.
  const resolved = useMemo<Record<string, { value: string; hex: string | null }>>(
    () => (mounted ? Object.fromEntries(rows.map((r) => [r.name, resolveToken(r.name)])) : {}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, version, mounted],
  );
  if (!rows.length) return <Text size="sm" tone="subtle">This component does not read any design tokens directly.</Text>;
  return (
    <Table
      columns={[
        { key: "name", header: "Variable", width: 240, mono: true },
        { key: "value", header: "Value", flex: true, mono: true, render: (r) => r.value ? <span className="vars-table__value">{r.value}</span> : <Text as="span" size="sm" tone="subtle">set by the component</Text> },
        {
          key: "resolved",
          header: "Resolves to",
          width: 220,
          render: (r) => {
            const res = resolved[r.name];
            return res?.hex ? (
              <span className="row">
                <Swatch color={res.hex} size="sm" label="" />
                <code className="code">{res.hex}</code>
              </span>
            ) : (
              <code className="code">{res?.value || "—"}</code>
            );
          },
        },
      ]}
      rows={rows}
      rowKey={(r) => r.name}
      editable={false}
      fill
      className="docs-table vars-table"
    />
  );
}
