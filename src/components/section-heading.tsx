export function SectionHeading({ title }: { title: string }) {
  return (
    <div className="mb-12 text-center">
      <h2 className="font-serif text-4xl font-normal tracking-tight sm:text-5xl">
        {title}
      </h2>
    </div>
  );
}
