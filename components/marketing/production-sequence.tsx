export function ProductionSequence() {
  const stages = [
    ["01", "Topic", "A subject and a word count."],
    ["02", "Script", "Sources, then the narration."],
    ["03", "Voice", "The read that sets the clock."],
    ["04", "Picture", "The thing the line names."],
    ["05", "Cut", "A preview you redirect in words."],
  ] as const;
  return (
    <div className="bg-viewer text-viewer-foreground">
      <div className="flex items-center justify-between border-b border-viewer-border px-4 py-3">
        <p className="font-mono text-[12px] text-viewer-muted">Production sequence</p>
        <p className="font-mono text-[12px] text-viewer-accent">Idea to cut</p>
      </div>
      <ol>
        {stages.map(([index, title, body]) => (
          <li key={index} className="grid grid-cols-[3.5rem_1fr] gap-3 border-b border-viewer-border px-4 py-4">
            <span className="font-mono text-[12px] text-viewer-muted">{index}</span>
            <span>
              <span className="block text-[17px] tracking-tight">{title}</span>
              <span className="mt-1 block text-[14px] leading-6 text-viewer-muted">{body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="px-4 py-3 font-mono text-[11px] text-viewer-muted">
        The path of a production. Not a rendered file, and not a customer video.
      </p>
    </div>
  );
}
