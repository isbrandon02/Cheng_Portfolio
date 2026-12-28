export function Heading({ children }: { children: string }) {
  return (
    <h2 tabIndex={-1} className="font-display text-4xl leading-none md:text-6xl">
      {children}
    </h2>
  );
}
