type CardProps = {
  children: React.ReactNode;
  /** Kept for older call sites; cards no longer animate in one by one. */
  index?: number;
  className?: string;
};

export default function Card({ children, className = "" }: CardProps) {
  return <div className={`ums-card ${className}`}>{children}</div>;
}
