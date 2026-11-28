import type { ReactNode } from "react";

export function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: ReactNode;
}) {
  return (
    <div className="mb-12 text-center">
      <h2 className="font-serif text-4xl font-normal tracking-tight sm:text-5xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="mx-auto mt-5 max-w-lg text-muted-foreground">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
