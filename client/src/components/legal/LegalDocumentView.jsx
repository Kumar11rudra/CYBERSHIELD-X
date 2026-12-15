import React from 'react';
import { Link } from 'react-router-dom';
import PublicPageShell from '../common/PublicPageShell';

function renderRichText(text) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-medium text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

/**
 * Shared normal-website readable legal/policy document view.
 * Renders plain, legible sections without collapsed accordions or heavy monospace uppercase walls.
 */
export default function LegalDocumentView({
  title,
  lastUpdated,
  summary,
  relatedLinks = [],
  sections = [],
  footerNote,
}) {
  return (
    <PublicPageShell>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-12 font-sans text-slate-300">
        {/* Document header */}
        <header className="pb-6 mb-8 border-b border-slate-800/80">
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-normal mb-2">
            {title}
          </h1>
          <p className="text-sm text-slate-400 mb-4">{lastUpdated}</p>
          <p className="text-sm sm:text-[15px] text-slate-300 leading-7">{summary}</p>

          {relatedLinks.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              {relatedLinks.map((item) =>
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    className="text-cyan-400 hover:text-cyan-300 hover:underline"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="text-cyan-400 hover:text-cyan-300 hover:underline"
                  >
                    {item.label}
                  </Link>
                )
              )}
            </div>
          )}
        </header>

        {/* Table of contents */}
        {sections.length > 3 && (
          <nav
            aria-label="Document sections"
            className="mb-8 p-4 rounded-xl bg-slate-900/50 border border-slate-800/80"
          >
            <p className="text-sm font-medium text-white mb-2">Contents</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
              {sections.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} className="text-slate-300 hover:text-cyan-400 hover:underline">
                    {sec.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Directly readable document sections */}
        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-20 space-y-3">
              <h2 className="text-lg font-medium text-white border-b border-slate-800/60 pb-2">
                {section.title}
              </h2>

              {section.content && (
                <div className="space-y-3 text-sm sm:text-[15px] leading-7 font-normal text-slate-300">
                  {section.content.map((line, i) => (
                    <p key={i}>{renderRichText(line)}</p>
                  ))}
                </div>
              )}

              {section.subsections && (
                <div className="space-y-4 pt-1">
                  {section.subsections.map((sub, si) => (
                    <div key={si}>
                      <h3 className="text-sm font-medium text-slate-100 mb-1.5">{sub.heading}</h3>
                      <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-7 text-slate-300">
                        {sub.items.map((item, ii) => (
                          <li key={ii}>{renderRichText(item)}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {section.items && (
                <ul className="space-y-2.5 pt-1 text-sm sm:text-[15px] leading-7 text-slate-300">
                  {section.items.map((item, ii) => (
                    <li key={ii} className="flex flex-col sm:flex-row sm:gap-3">
                      <span className="font-medium text-slate-100 sm:min-w-[180px] shrink-0">
                        {item.label}:
                      </span>
                      <span>{item.value}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.note && (
                <div className="mt-2 px-4 py-3 rounded-lg bg-slate-900/70 border-l-2 border-cyan-500/70 text-sm text-slate-300 leading-6">
                  {section.note}
                </div>
              )}
            </section>
          ))}
        </div>

        {footerNote && (
          <div className="mt-10 pt-6 border-t border-slate-800/80 text-sm text-slate-400">
            {footerNote}
          </div>
        )}
      </article>
    </PublicPageShell>
  );
}
