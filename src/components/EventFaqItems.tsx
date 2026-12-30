export function EventFaqItems({
  items,
  name,
}: {
  items: ReadonlyArray<{ q: string; a: string }>;
  name: string;
}) {
  return items.map(({ q, a }) => (
    <details key={q} name={name}>
      <summary>{q}</summary>
      <p>{a}</p>
    </details>
  ));
}
