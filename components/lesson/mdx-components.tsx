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
import { AmbiguitySorter } from "@/components/viz/ambiguity-sorter";
import { AnalogySorter } from "@/components/viz/analogy-sorter";
import { AnalysisTester } from "@/components/viz/analysis-tester";
import { AreaModel } from "@/components/viz/area-model";
import { AreaSplitter } from "@/components/viz/area-splitter";
import { ArgumentMapper } from "@/components/viz/argument-mapper";
import { ArrayBuilder } from "@/components/viz/array-builder";
import { BaseExplorer } from "@/components/viz/base-explorer";
import { BellTimeline } from "@/components/viz/bell-timeline";
import { BelowZero } from "@/components/viz/below-zero";
import { BranchSorter } from "@/components/viz/branch-sorter";
import { CharitySorter } from "@/components/viz/charity-sorter";
import { ConditionalTable } from "@/components/viz/conditional-table";
import { ConverseFinder } from "@/components/viz/converse-finder";
import { CounterexampleHunter } from "@/components/viz/counterexample-hunter";
import { DefinitionTester } from "@/components/viz/definition-tester";
import { DensityZoom } from "@/components/viz/density-zoom";
import { DigitSplitter } from "@/components/viz/digit-splitter";
import { DilemmaTester } from "@/components/viz/dilemma-tester";
import { DistanceLine } from "@/components/viz/distance-line";
import { DividedLineSorter } from "@/components/viz/divided-line-sorter";
import { DoubleEffectSorter } from "@/components/viz/double-effect-sorter";
import { DoubtSorter } from "@/components/viz/doubt-sorter";
import { ElenchusSorter } from "@/components/viz/elenchus-sorter";
import { EquilibriumBoard } from "@/components/viz/equilibrium-board";
import { EquivalenceChecker } from "@/components/viz/equivalence-checker";
import { EquivalentBars } from "@/components/viz/equivalent-bars";
import { EssaySorter } from "@/components/viz/essay-sorter";
import { EuclidRectangles } from "@/components/viz/euclid-rectangles";
import { EuthyphroSorter } from "@/components/viz/euthyphro-sorter";
import { ExplanationBoard } from "@/components/viz/explanation-board";
import { FactorRectangles } from "@/components/viz/factor-rectangles";
import { FactorTree } from "@/components/viz/factor-tree";
import { FractionAdder } from "@/components/viz/fraction-adder";
import { FractionBar } from "@/components/viz/fraction-bar";
import { FractionCompare } from "@/components/viz/fraction-compare";
import { GapFiller } from "@/components/viz/gap-filler";
import { GnomonSquares } from "@/components/viz/gnomon-squares";
import { HalvingRun } from "@/components/viz/halving-run";
import { HiddenCause } from "@/components/viz/hidden-cause";
import { IdentitySorter } from "@/components/viz/identity-sorter";
import { InequalityMover } from "@/components/viz/inequality-mover";
import { IntegerHops } from "@/components/viz/integer-hops";
import { IntegerOrder } from "@/components/viz/integer-order";
import { IntuitionSorter } from "@/components/viz/intuition-sorter";
import { LawTester } from "@/components/viz/law-tester";
import { LongDivision } from "@/components/viz/long-division";
import { MagnitudeLadder } from "@/components/viz/magnitude-ladder";
import { MatchingExplorer } from "@/components/viz/matching-explorer";
import { MeaningPinner } from "@/components/viz/meaning-pinner";
import { NegationPusher } from "@/components/viz/negation-pusher";
import { IffGrid, PromiseGrid } from "@/components/viz/number-conditions";
import { NumberLineJumps } from "@/components/viz/number-line-jumps";
import { NumberLineReverse } from "@/components/viz/number-line-reverse";
import { OrderStepper } from "@/components/viz/order-stepper";
import { PairingTiles } from "@/components/viz/pairing-tiles";
import { PercentChain } from "@/components/viz/percent-chain";
import { PlaceValueChart } from "@/components/viz/place-value-chart";
import { PowerLadder } from "@/components/viz/power-ladder";
import { ProportionTester } from "@/components/viz/proportion-tester";
import { ReasonChain } from "@/components/viz/reason-chain";
import { ReconstructionSorter } from "@/components/viz/reconstruction-sorter";
import { RootSqueeze } from "@/components/viz/root-squeeze";
import { RoundingBounds } from "@/components/viz/rounding-bounds";
import { SampleDrawer } from "@/components/viz/sample-drawer";
import { SharingTool } from "@/components/viz/sharing-tool";
import { Sieve } from "@/components/viz/sieve";
import { SignPattern } from "@/components/viz/sign-pattern";
import { SlopeWalker } from "@/components/viz/slope-walker";
import { SortingTray } from "@/components/viz/sorting-tray";
import { SoundnessSorter } from "@/components/viz/soundness-sorter";
import { SourceSorter } from "@/components/viz/source-sorter";
import { SourceTracer } from "@/components/viz/source-tracer";
import { SquareTiler } from "@/components/viz/square-tiler";
import { StrawManSorter } from "@/components/viz/straw-man-sorter";
import { StrengthSorter } from "@/components/viz/strength-sorter";
import { SupportMap } from "@/components/viz/support-map";
import { Switchboard } from "@/components/viz/switchboard";
import { SymbolSorter } from "@/components/viz/symbol-sorter";
import { TableBuilder } from "@/components/viz/table-builder";
import { TautologySorter } from "@/components/viz/tautology-sorter";
import { TextRoleSorter } from "@/components/viz/text-role-sorter";
import { ThoughtExperimentSorter } from "@/components/viz/thought-experiment-sorter";
import { UndoMachine } from "@/components/viz/undo-machine";
import { UseMentionSorter } from "@/components/viz/use-mention-sorter";
import { VaguenessSorter } from "@/components/viz/vagueness-sorter";
import { ValidityTable } from "@/components/viz/validity-table";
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
  // Foundations 2, in lesson order.
  LawTester,
  AreaSplitter,
  SoundnessSorter,
  UndoMachine,
  ConditionalTable,
  OrderStepper,
  PowerLadder,
  SampleDrawer,
  GnomonSquares,
  StrengthSorter,
  ExplanationBoard,
  AnalogySorter,
  // Foundations 3, in lesson order.
  FactorRectangles,
  ConverseFinder,
  DigitSplitter,
  Sieve,
  MeaningPinner,
  DilemmaTester,
  FactorTree,
  SquareTiler,
  BellTimeline,
  ReasonChain,
  EuclidRectangles,
  SlopeWalker,
  HiddenCause,
  SourceSorter,
  StrawManSorter,
  // Foundations 4, in lesson order.
  BelowZero,
  AmbiguitySorter,
  UseMentionSorter,
  IntegerOrder,
  IntegerHops,
  CharitySorter,
  SignPattern,
  GapFiller,
  DistanceLine,
  SupportMap,
  ReconstructionSorter,
  SourceTracer,
  // Foundations 5, in lesson order.
  FractionBar,
  BranchSorter,
  EquivalentBars,
  AnalysisTester,
  FractionCompare,
  FractionAdder,
  ThoughtExperimentSorter,
  AreaModel,
  DensityZoom,
  IntuitionSorter,
  PlaceValueChart,
  LongDivision,
  EquilibriumBoard,
  PercentChain,
  ProportionTester,
  TextRoleSorter,
  EssaySorter,
  // Foundations 6, in lesson order.
  InequalityMover,
  DoubleEffectSorter,
  ElenchusSorter,
  EuthyphroSorter,
  RoundingBounds,
  VaguenessSorter,
  IdentitySorter,
  MagnitudeLadder,
  HalvingRun,
  RootSqueeze,
  DividedLineSorter,
  DoubtSorter,
  // Foundations 7, in lesson order.
  TableBuilder,
  PromiseGrid,
  IffGrid,
  SymbolSorter,
  TautologySorter,
  ValidityTable,
  EquivalenceChecker,
  NegationPusher,
};
