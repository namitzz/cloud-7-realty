interface LegalPageProps {
  title: string;
  intro: string;
  sections: { heading: string; body: string }[];
}

export default function LegalPage({ title, intro, sections }: LegalPageProps) {
  return (
    <div className="container-custom pt-24 pb-16 sm:pb-20">
      <div className="max-w-3xl">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold mb-6">
          {title}
        </h1>
        <p className="text-lg text-neutral-600 leading-relaxed mb-10">{intro}</p>

        <div className="space-y-8">
          {sections.map(({ heading, body }) => (
            <section key={heading}>
              <h2 className="text-xl font-serif font-semibold mb-2">{heading}</h2>
              <p className="text-neutral-700 leading-relaxed">{body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
