type SectionProps = {
  children: React.ReactNode;
  className?: string;
  tone?: "white" | "tint" | "dark";
  id?: string;
};

const TONES = {
  white: "bg-white",
  tint: "bg-[var(--tint)]",
  dark: "ums-dark",
};

export default function Section({ children, className = "", tone = "white", id }: SectionProps) {
  return (
    <section id={id} className={`${TONES[tone]} py-16 md:py-22 ${className}`}>
      <div className="ums-wrap ums-fade">{children}</div>
    </section>
  );
}
