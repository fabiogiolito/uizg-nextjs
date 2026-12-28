import { Text } from "@/components";
import { TokenExplorer } from "@/components/TokenExplorer";
import { getDarkTokens, getTokens, getTokenUsage } from "@/docs/css";
import { registry } from "@/docs/registry";

export default function TokensPage() {
  return (
    <>
      <header className="docs__header">
        <Text size="display">Design tokens</Text>
        <Text size="lg" tone="muted" relaxed>
          Every variable in tokens.css. Base tokens hold literal values; derived tokens reference others.
          &ldquo;Used by&rdquo; lists the components and tokens that read each one.
          Edit any value and the whole page updates live. Changes are kept while you browse and cleared on reload.
        </Text>
      </header>
      <TokenExplorer tokens={getTokens()} dark={getDarkTokens()} usage={getTokenUsage(registry)} />
    </>
  );
}
