import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import type { SiteContent } from '../types.ts';

interface AboutPageProps {
  site: SiteContent;
  onNavigate: (path: string) => void;
}

export function AboutPage({ site, onNavigate }: AboutPageProps) {
  const { about, appearance } = site;

  const sections = [
    { num: '01.', title: about.storyTitle, body: about.storyBody },
    { num: '02.', title: about.passionTitle, body: about.passionBody },
    { num: '03.', title: about.ingredientsTitle, body: about.ingredientsBody },
    { num: '04.', title: about.hygieneTitle, body: about.hygieneBody },
  ].filter((s) => s.title || s.body);

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      {/* Intro split */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-sm font-medium text-[var(--rm-primary)]">
            About {appearance.brandName}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[var(--rm-text)]">
            {about.title}
          </h1>
          <p className="text-base sm:text-[17px] leading-relaxed text-[var(--rm-muted)]">
            {about.subtitle}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/menu')}
              className="inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition-opacity hover:opacity-95"
              style={{ backgroundColor: 'var(--rm-primary)' }}
            >
              <span>Explore Our Menu</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl h-full min-h-[300px] sm:min-h-[380px] border border-[var(--rm-border)]">
            <SafeImage
              src={about.heroImage}
              alt={`${appearance.brandName} kitchen craftsmanship`}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Story chapters */}
      <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
        {sections.map((sec) => (
          <div
            key={sec.num}
            className="pt-6 border-t"
            style={{ borderColor: 'var(--rm-border)' }}
          >
            <span
              className="font-mono-num text-xs font-semibold"
              style={{ color: 'var(--rm-primary)' }}
            >
              {sec.num}
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-[var(--rm-text)]">
              {sec.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--rm-muted)]">
              {sec.body}
            </p>
          </div>
        ))}
      </div>

      {/* Values band */}
      {about.values.length > 0 && (
        <div
          className="rounded-3xl px-6 py-10 sm:px-10 sm:py-12 text-white"
          style={{ backgroundColor: 'var(--rm-charcoal)' }}
        >
          <h2 className="font-display text-2xl sm:text-3xl font-bold mb-8">
            {about.commitmentTitle || 'Our Commitment to Customers'}
          </h2>
          {about.commitmentBody && (
            <p className="text-[15px] leading-relaxed text-[#CFC4BA] max-w-3xl mb-10">
              {about.commitmentBody}
            </p>
          )}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 pt-8 border-t border-white/10">
            {about.values.map((val) => (
              <div key={val.id} className="space-y-2">
                <h3 className="font-display text-lg font-bold text-white">{val.title}</h3>
                <p className="text-sm leading-relaxed text-[#C6BBB1]">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
