import { PromptMarquee } from './PromptMarquee';

interface ShowcaseSectionProps {
  onPromptClick: (prompt: string) => void;
}

export function ShowcaseSection({ onPromptClick }: ShowcaseSectionProps) {
  return (
    <section className="relative bg-transparent py-16 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/4 w-[800px] h-[800px] bg-[#00C2FF] opacity-[0.02] blur-[150px] rounded-full"></div>
        <div className="absolute top-1/2 right-1/4 w-[800px] h-[800px] bg-[#007DBE] opacity-[0.02] blur-[150px] rounded-full"></div>
      </div>

      <div className="relative z-10">
        <div className="text-center mb-12 max-w-7xl mx-auto px-6">
          <p className="text-[#00C2FF] text-sm tracking-wider uppercase mb-4 font-['Montserrat',sans-serif] font-semibold">
            Endless Possibilities
          </p>
          <h2 className="text-[#FFFFFF] text-5xl tracking-tight font-['Montserrat',sans-serif] font-bold">
            See What Infinall Can Build
          </h2>
        </div>

        <PromptMarquee onPromptClick={onPromptClick} />
      </div>
    </section>
  );
}