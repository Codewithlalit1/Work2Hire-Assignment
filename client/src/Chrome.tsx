import { BookOpen, Github, ArrowUpRight } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-[var(--line)]">
      <div className="shell flex min-h-16 items-center justify-between gap-3">
        <a className="flex min-h-11 items-center gap-2 text-xl font-semibold tracking-tight text-[var(--green)]" href="./">
          <span className="grid size-8 place-items-center rounded-[7px] bg-[var(--green)] text-white">
            <BookOpen size={17} aria-hidden="true" />
          </span>
          Folio
        </a>
        <nav aria-label="Folio" className="flex items-center gap-4 text-sm sm:gap-7">
          <a className="flex min-h-11 items-center hover:underline" href="#how-it-works">How it works</a>
          <a className="flex min-h-11 items-center gap-1.5 hover:underline" href="https://github.com/Codewithlalit1/Work2Hire-Assignment">
            <Github size={16} aria-hidden="true" /> GitHub <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="shell flex flex-col gap-2 border-t border-[var(--line)] py-6 text-sm text-[var(--muted)] sm:flex-row sm:justify-between">
      <p className="font-semibold text-[var(--green)]">Folio · Work2Hire assessment</p>
      <p className="max-w-lg">Folio processes PDFs in memory and sends extracted text to Google Gemini. Folio does not save uploads or profiles.</p>
    </footer>
  );
}
