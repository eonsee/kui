import { site } from "@/data/site";

export type LegalSection = {
  heading: string;
  paragraphs: string[];
};

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="px-6 py-12 md:px-8 md:py-16">
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">{updated}</p>
        <div className="mt-8 space-y-4 text-[15px] leading-7 text-foreground/90">
          <p>{intro}</p>
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mt-6 text-lg font-semibold">{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={`${section.heading}-${index}`} className="mt-2">
                  {renderParagraph(paragraph)}
                </p>
              ))}
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}

function renderParagraph(text: string) {
  const parts = text.split("{email}");
  if (parts.length === 1) return text;

  return (
    <>
      {parts[0]}
      <a
        href={`mailto:${site.email}`}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {site.email}
      </a>
      {parts[1]}
    </>
  );
}
