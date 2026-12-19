type FaqProps = {
  items: { q: string; a: React.ReactNode }[];
};

export default function Faq({ items }: FaqProps) {
  return (
    <div className="ums-faq">
      {items.map((item) => (
        <details key={item.q} className="border-b border-black/10 py-5">
          <summary>{item.q}</summary>
          <div className="mt-3 text-base leading-relaxed text-black/70">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
