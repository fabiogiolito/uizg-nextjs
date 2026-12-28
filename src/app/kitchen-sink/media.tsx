"use client";

import { useState } from "react";
import {
  Card, CodeBlock, Collapsible, Text, TokenEditor, Waveform, formatTime,
} from "@/components";
import { Example, Grid, States, type Examples } from "./lib";

const snippets = {
  tsx: `import { Button, toast } from "uizg";\n\nexport function Save() {\n  return <Button variant="fill" onClick={() => toast("Saved")}>Save</Button>;\n}`,
  css: `:root {\n  --radius: 6px;\n  --space-unit: 4px;\n}`,
  bash: "npm install uizg\nnpm run dev",
  html: `<button class="button button--fill">Save</button>`,
} as const;

function CustomPlayer() {
  const [at, setAt] = useState(12);
  return (
    <Card size="sm">
      <div className="row" style={{ flexWrap: "nowrap" }}>
        <Text size="sm" numeric tone="muted">{formatTime(at)}</Text>
        <div className="grow"><Waveform src="/media/sample-audio.mp3" bars={48} max={30} value={at} onChange={setAt} formatValue={(v) => `${formatTime(v)} of 0:30`} aria-label="Position" /></div>
        <Text size="sm" numeric tone="muted">0:30</Text>
      </div>
    </Card>
  );
}

export const media: Examples = {
  "audio-player": () => <States slug="audio-player" min={340} more={{ "Small, no speed": { size: "sm", speed: false }, Large: { size: "lg", download: true }, "Peaks known in advance": { peaks: true } }} />,
  // The registry's autoplay state stays on the docs page: nothing here plays until asked.
  "video-player": () => <States slug="video-player" min={420} skip={["Muted autoplay"]} more={{ "Muted, without a poster": { muted: true, poster: false, captions: false }, "Fewer controls": { hideSpeed: true, hidePip: true } }} />,
  waveform: () => (
    <>
      <States slug="waveform" min={300} />
      <Grid min={300}><Example title="Controlled, in seconds"><CustomPlayer /></Example></Grid>
    </>
  ),
  "code-block": () => (
    <>
      <Grid min={360}>
        {(Object.keys(snippets) as (keyof typeof snippets)[]).map((language) => <Example key={language} title={language}><CodeBlock language={language} code={snippets[language]} /></Example>)}
      </Grid>
      <Collapsible variant="panel" title="TokenEditor" description="Edits this page's design tokens live. Reset puts them back.">
        <div style={{ maxHeight: 420, overflow: "auto" }}><TokenEditor /></div>
      </Collapsible>
    </>
  ),
};
