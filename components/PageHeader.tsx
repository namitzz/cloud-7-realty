import Link from "next/link";

interface PageHeaderProps {
  title: string;
  description: string;
  crumb: string;
}

export default function PageHeader({ title, description, crumb }: PageHeaderProps) {
  return (
    <header className="border-b border-neutral-200 bg-neutral-50 pt-20 pb-10 sm:pt-24 sm:pb-14">
      <div className="container-custom">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-neutral-500">
          <Link href="/" className="hover:text-luxury-darkGold transition">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-neutral-800">{crumb}</span>
        </nav>
        <h1 className="mb-4 text-3xl font-serif font-bold sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        <div className="mb-4 h-0.5 w-14 bg-luxury-gold" />
        <p className="max-w-2xl text-lg text-neutral-600">{description}</p>
      </div>
    </header>
  );
}
