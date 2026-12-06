import { StoreShell } from "./store-shell";
export function InformationPage({
  eyebrow,
  title,
  paragraphs,
}: {
  eyebrow: string;
  title: string;
  paragraphs: string[];
}) {
  return (
    <StoreShell>
      <div className="page-width section-space">
        <div className="max-w-3xl">
          <p className="eyebrow text-muted-foreground">{eyebrow}</p>
          <h1 className="page-title mt-3">{title}</h1>
          <div className="mt-10 space-y-6">
            {paragraphs.map((p) => (
              <p key={p} className="text-sm leading-8 text-muted-foreground">
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
