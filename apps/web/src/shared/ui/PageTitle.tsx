interface PageTitleProps {
  children: string;
}

export function PageTitle({ children }: PageTitleProps) {
  return (
    <h1 className="font-display text-[28px] leading-tight font-semibold tabular-nums">
      {children}
    </h1>
  );
}
