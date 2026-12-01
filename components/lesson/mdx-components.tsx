import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Next,
  Picture,
  Principle,
  Proof,
  Theorem,
} from "./blocks";
import { ArgumentMapper } from "@/components/viz/argument-mapper";
import { ArrayBuilder } from "@/components/viz/array-builder";
import { BaseExplorer } from "@/components/viz/base-explorer";
import { CounterexampleHunter } from "@/components/viz/counterexample-hunter";
import { DefinitionTester } from "@/components/viz/definition-tester";
import { MatchingExplorer } from "@/components/viz/matching-explorer";
import { NumberLineJumps } from "@/components/viz/number-line-jumps";
import { NumberLineReverse } from "@/components/viz/number-line-reverse";
import { PairingTiles } from "@/components/viz/pairing-tiles";
import { SharingTool } from "@/components/viz/sharing-tool";
import { SortingTray } from "@/components/viz/sorting-tray";
import { Switchboard } from "@/components/viz/switchboard";
import { WorldGrid } from "@/components/viz/world-grid";

/** Plain markdown elements, styled for long-form reading. */
export const lessonComponents: MDXComponents = {
  h2: (p: ComponentProps<"h2">) => <h2 className="mt-14 mb-5 text-h4" {...p} />,
  h3: (p: ComponentProps<"h3">) => <h3 className="mt-10 mb-5 text-h5" {...p} />,
  p: (p: ComponentProps<"p">) => <p className="my-5" {...p} />,
  ul: (p: ComponentProps<"ul">) => (
    <ul className="my-5 list-disc space-y-2 pl-6 marker:text-fg-faint" {...p} />
  ),
  ol: (p: ComponentProps<"ol">) => (
    <ol className="my-5 list-decimal space-y-2 pl-6 marker:text-fg-faint" {...p} />
  ),
  blockquote: (p: ComponentProps<"blockquote">) => (
    <blockquote className="my-5 border-l border-line pl-5 text-fg-secondary" {...p} />
  ),
  hr: () => <hr className="my-10 border-line" />,
  a: (p: ComponentProps<"a">) => (
    <a className="text-link underline-offset-4 hover:underline" {...p} />
  ),
  strong: (p: ComponentProps<"strong">) => <strong className="font-medium text-fg" {...p} />,
  code: (p: ComponentProps<"code">) => (
    <code
      className="border border-code-line bg-code-fill px-1 font-mono text-[0.9em] text-code"
      {...p}
    />
  ),
  table: (p: ComponentProps<"table">) => (
    <div className="my-5 overflow-x-auto">
      <table className="w-full border-collapse text-small" {...p} />
    </div>
  ),
  th: (p: ComponentProps<"th">) => (
    <th
      className="border-b border-line px-3 py-2 text-left font-mono text-mono-label uppercase text-fg-faint"
      {...p}
    />
  ),
  td: (p: ComponentProps<"td">) => (
    <td className="border-b border-line px-3 py-2 align-top" {...p} />
  ),
  Definition,
  Principle,
  Theorem,
  Proof,
  Example,
  Picture,
  Gap,
  Check,
  Answer,
  Next,
  MatchingExplorer,
  NumberLineJumps,
  BaseExplorer,
  NumberLineReverse,
  ArrayBuilder,
  SharingTool,
  PairingTiles,
  SortingTray,
  Switchboard,
  ArgumentMapper,
  WorldGrid,
  CounterexampleHunter,
  DefinitionTester,
};
