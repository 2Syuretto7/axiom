import { Burn } from "@/components/Burn";
import { HeroAction } from "@/components/HeroAction";
import { Eyebrow, Frame } from "@/components/ui/Frame";
import { allCourses, programmes } from "@/lib/curriculum";
import { writtenLessons } from "@/lib/lessons";

export default function Home() {
  const written = allCourses.reduce((sum, course) => sum + writtenLessons(course.code).length, 0);
  return (
    <>
      <Frame className="flex flex-1 flex-col justify-center pt-8 short:pt-4">
        <Eyebrow>A personal university</Eyebrow>
        <Burn
          text="Mathematics, from zero to research."
          className="mt-4 max-w-[480px] text-h3-lg text-balance sm:max-w-[12em] sm:text-h2-sm lg:max-w-[768px] lg:text-display"
        />
        <p
          className="follow-in mt-6 max-w-measure text-lead text-ink-secondary short:mt-4 max-[359px]:short:text-body"
          style={{ ["--delay" as string]: "420ms" }}
        >
          A complete course in mathematics, from counting to graduate study, written as one long textbook.
        </p>
        <HeroAction />
      </Frame>
      <footer>
        <Frame>
          <p className="flex h-topbar items-center border-t border-hairline font-mono text-mono-label text-ink-faint uppercase">
            {programmes.length} programmes · {allCourses.length} courses · {written} lessons written
          </p>
        </Frame>
      </footer>
    </>
  );
}
