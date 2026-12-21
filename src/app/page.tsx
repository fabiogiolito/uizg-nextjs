import { Text } from "@/components";
import { Bento } from "@/docs/Bento";

export default function Overview() {
  return (
    <>
      <header className="docs__header">
        <Text size="display">Components</Text>
        <Text size="lg" tone="muted" relaxed>
          Every component, live. Pick a theme or start your own in the editor on the right: changes apply everywhere, are saved in this browser,
          and export as a drop-in tokens.css. Open any tile for its props, states and CSS.
        </Text>
      </header>
      <Bento />
    </>
  );
}
