import { Github, BookOpen, Info } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/5 bg-black/20">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <p className="text-sm text-muted-foreground text-center md:text-left">
          AI-powered predictions for <span className="text-foreground font-medium">FIFA World Cup 2026</span>
        </p>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#" className="flex items-center gap-2 hover:text-[var(--neon)] transition"><Github className="h-4 w-4" /> GitHub</a>
          <a href="#" className="flex items-center gap-2 hover:text-[var(--neon)] transition"><BookOpen className="h-4 w-4" /> Docs</a>
          <a href="#" className="flex items-center gap-2 hover:text-[var(--neon)] transition"><Info className="h-4 w-4" /> About</a>
        </div>
      </div>
    </footer>
  );
}
