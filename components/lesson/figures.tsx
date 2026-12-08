"use client";

/**
 * The lesson figures, each loaded only on a lesson that shows it. Every
 * lesson page shares one map of components, so importing the figures
 * directly would send all of them, for every batch, to every lesson. Each
 * still renders on the server, so the figure is there before its script
 * arrives and the page does not shift.
 */
import dynamic from "next/dynamic";

export const AmbiguitySorter = dynamic(() =>
  import("@/components/viz/ambiguity-sorter").then((m) => m.AmbiguitySorter),
);
export const AnalogySorter = dynamic(() =>
  import("@/components/viz/analogy-sorter").then((m) => m.AnalogySorter),
);
export const AnalysisTester = dynamic(() =>
  import("@/components/viz/analysis-tester").then((m) => m.AnalysisTester),
);
export const AreaModel = dynamic(() =>
  import("@/components/viz/area-model").then((m) => m.AreaModel),
);
export const AreaSplitter = dynamic(() =>
  import("@/components/viz/area-splitter").then((m) => m.AreaSplitter),
);
export const ArgumentMapper = dynamic(() =>
  import("@/components/viz/argument-mapper").then((m) => m.ArgumentMapper),
);
export const ArrayBuilder = dynamic(() =>
  import("@/components/viz/array-builder").then((m) => m.ArrayBuilder),
);
export const ArrowReverser = dynamic(() =>
  import("@/components/viz/arrow-reverser").then((m) => m.ArrowReverser),
);
export const BaseExplorer = dynamic(() =>
  import("@/components/viz/base-explorer").then((m) => m.BaseExplorer),
);
export const BellTimeline = dynamic(() =>
  import("@/components/viz/bell-timeline").then((m) => m.BellTimeline),
);
export const BelowZero = dynamic(() =>
  import("@/components/viz/below-zero").then((m) => m.BelowZero),
);
export const BoundGrid = dynamic(() =>
  import("@/components/viz/bound-grid").then((m) => m.BoundGrid),
);
export const BranchSorter = dynamic(() =>
  import("@/components/viz/branch-sorter").then((m) => m.BranchSorter),
);
export const CaseTable = dynamic(() =>
  import("@/components/viz/case-table").then((m) => m.CaseTable),
);
export const CharitySorter = dynamic(() =>
  import("@/components/viz/charity-sorter").then((m) => m.CharitySorter),
);
export const ClaimRunner = dynamic(() =>
  import("@/components/viz/claim-runner").then((m) => m.ClaimRunner),
);
export const ClassFinder = dynamic(() =>
  import("@/components/viz/class-finder").then((m) => m.ClassFinder),
);
export const CollisionFinder = dynamic(() =>
  import("@/components/viz/collision-finder").then((m) => m.CollisionFinder),
);
export const CompositionChain = dynamic(() =>
  import("@/components/viz/composition-chain").then((m) => m.CompositionChain),
);
export const ConditionSorter = dynamic(() =>
  import("@/components/viz/condition-sorter").then((m) => m.ConditionSorter),
);
export const ConditionalTable = dynamic(() =>
  import("@/components/viz/conditional-table").then((m) => m.ConditionalTable),
);
export const ConverseFinder = dynamic(() =>
  import("@/components/viz/converse-finder").then((m) => m.ConverseFinder),
);
export const CounterexampleHunter = dynamic(() =>
  import("@/components/viz/counterexample-hunter").then((m) => m.CounterexampleHunter),
);
export const DecimalDiagonal = dynamic(() =>
  import("@/components/viz/decimal-diagonal").then((m) => m.DecimalDiagonal),
);
export const DefinitionTester = dynamic(() =>
  import("@/components/viz/definition-tester").then((m) => m.DefinitionTester),
);
export const DensityZoom = dynamic(() =>
  import("@/components/viz/density-zoom").then((m) => m.DensityZoom),
);
export const DiagonalAdder = dynamic(() =>
  import("@/components/viz/diagonal-adder").then((m) => m.DiagonalAdder),
);
export const DiagonalTable = dynamic(() =>
  import("@/components/viz/diagonal-table").then((m) => m.DiagonalTable),
);
export const DigitSplitter = dynamic(() =>
  import("@/components/viz/digit-splitter").then((m) => m.DigitSplitter),
);
export const DilemmaTester = dynamic(() =>
  import("@/components/viz/dilemma-tester").then((m) => m.DilemmaTester),
);
export const DistanceLine = dynamic(() =>
  import("@/components/viz/distance-line").then((m) => m.DistanceLine),
);
export const DividedLineSorter = dynamic(() =>
  import("@/components/viz/divided-line-sorter").then((m) => m.DividedLineSorter),
);
export const DivisorGrid = dynamic(() =>
  import("@/components/viz/divisor-grid").then((m) => m.DivisorGrid),
);
export const DominoChain = dynamic(() =>
  import("@/components/viz/domino-chain").then((m) => m.DominoChain),
);
export const DoubleEffectSorter = dynamic(() =>
  import("@/components/viz/double-effect-sorter").then((m) => m.DoubleEffectSorter),
);
export const DoubtSorter = dynamic(() =>
  import("@/components/viz/doubt-sorter").then((m) => m.DoubtSorter),
);
export const ElenchusSorter = dynamic(() =>
  import("@/components/viz/elenchus-sorter").then((m) => m.ElenchusSorter),
);
export const EquilibriumBoard = dynamic(() =>
  import("@/components/viz/equilibrium-board").then((m) => m.EquilibriumBoard),
);
export const EquivalenceChecker = dynamic(() =>
  import("@/components/viz/equivalence-checker").then((m) => m.EquivalenceChecker),
);
export const EquivalentBars = dynamic(() =>
  import("@/components/viz/equivalent-bars").then((m) => m.EquivalentBars),
);
export const EssaySorter = dynamic(() =>
  import("@/components/viz/essay-sorter").then((m) => m.EssaySorter),
);
export const EuclidMachine = dynamic(() =>
  import("@/components/viz/euclid-machine").then((m) => m.EuclidMachine),
);
export const EuclidRectangles = dynamic(() =>
  import("@/components/viz/euclid-rectangles").then((m) => m.EuclidRectangles),
);
export const EuthyphroSorter = dynamic(() =>
  import("@/components/viz/euthyphro-sorter").then((m) => m.EuthyphroSorter),
);
export const ExplanationBoard = dynamic(() =>
  import("@/components/viz/explanation-board").then((m) => m.ExplanationBoard),
);
export const FactorRectangles = dynamic(() =>
  import("@/components/viz/factor-rectangles").then((m) => m.FactorRectangles),
);
export const FactorSplitter = dynamic(() =>
  import("@/components/viz/factor-splitter").then((m) => m.FactorSplitter),
);
export const FactorTree = dynamic(() =>
  import("@/components/viz/factor-tree").then((m) => m.FactorTree),
);
export const FormSorter = dynamic(() =>
  import("@/components/viz/form-sorter").then((m) => m.FormSorter),
);
export const FourConditionals = dynamic(() =>
  import("@/components/viz/number-conditions").then((m) => m.FourConditionals),
);
export const FractionAdder = dynamic(() =>
  import("@/components/viz/fraction-adder").then((m) => m.FractionAdder),
);
export const FractionBar = dynamic(() =>
  import("@/components/viz/fraction-bar").then((m) => m.FractionBar),
);
export const FractionCompare = dynamic(() =>
  import("@/components/viz/fraction-compare").then((m) => m.FractionCompare),
);
export const FunctionChecker = dynamic(() =>
  import("@/components/viz/function-checker").then((m) => m.FunctionChecker),
);
export const GapFiller = dynamic(() =>
  import("@/components/viz/gap-filler").then((m) => m.GapFiller),
);
export const GnomonSquares = dynamic(() =>
  import("@/components/viz/gnomon-squares").then((m) => m.GnomonSquares),
);
export const HalvingRun = dynamic(() =>
  import("@/components/viz/halving-run").then((m) => m.HalvingRun),
);
export const HasseDiagram = dynamic(() =>
  import("@/components/viz/hasse-diagram").then((m) => m.HasseDiagram),
);
export const HiddenCause = dynamic(() =>
  import("@/components/viz/hidden-cause").then((m) => m.HiddenCause),
);
export const HorseStep = dynamic(() =>
  import("@/components/viz/horse-step").then((m) => m.HorseStep),
);
export const IdentitySorter = dynamic(() =>
  import("@/components/viz/identity-sorter").then((m) => m.IdentitySorter),
);
export const ImageFinder = dynamic(() =>
  import("@/components/viz/image-finder").then((m) => m.ImageFinder),
);
export const InequalityMover = dynamic(() =>
  import("@/components/viz/inequality-mover").then((m) => m.InequalityMover),
);
export const IntegerHops = dynamic(() =>
  import("@/components/viz/integer-hops").then((m) => m.IntegerHops),
);
export const IntegerOrder = dynamic(() =>
  import("@/components/viz/integer-order").then((m) => m.IntegerOrder),
);
export const IntuitionSorter = dynamic(() =>
  import("@/components/viz/intuition-sorter").then((m) => m.IntuitionSorter),
);
export const LawTester = dynamic(() =>
  import("@/components/viz/law-tester").then((m) => m.LawTester),
);
export const LeastMember = dynamic(() =>
  import("@/components/viz/least-member").then((m) => m.LeastMember),
);
export const LongDivision = dynamic(() =>
  import("@/components/viz/long-division").then((m) => m.LongDivision),
);
export const MagnitudeLadder = dynamic(() =>
  import("@/components/viz/magnitude-ladder").then((m) => m.MagnitudeLadder),
);
export const MatchingExplorer = dynamic(() =>
  import("@/components/viz/matching-explorer").then((m) => m.MatchingExplorer),
);
export const MathEnglishSorter = dynamic(() =>
  import("@/components/viz/math-english-sorter").then((m) => m.MathEnglishSorter),
);
export const MeaningPinner = dynamic(() =>
  import("@/components/viz/meaning-pinner").then((m) => m.MeaningPinner),
);
export const ModularShuffle = dynamic(() =>
  import("@/components/viz/modular-shuffle").then((m) => m.ModularShuffle),
);
export const NegationPusher = dynamic(() =>
  import("@/components/viz/negation-pusher").then((m) => m.NegationPusher),
);
export const NestedGrid = dynamic(() =>
  import("@/components/viz/nested-grid").then((m) => m.NestedGrid),
);
export const NumberLineJumps = dynamic(() =>
  import("@/components/viz/number-line-jumps").then((m) => m.NumberLineJumps),
);
export const NumberLineReverse = dynamic(() =>
  import("@/components/viz/number-line-reverse").then((m) => m.NumberLineReverse),
);
export const OppositionSquare = dynamic(() =>
  import("@/components/viz/opposition-square").then((m) => m.OppositionSquare),
);
export const OrderStepper = dynamic(() =>
  import("@/components/viz/order-stepper").then((m) => m.OrderStepper),
);
export const PairGrid = dynamic(() => import("@/components/viz/pair-grid").then((m) => m.PairGrid));
export const PairingTiles = dynamic(() =>
  import("@/components/viz/pairing-tiles").then((m) => m.PairingTiles),
);
export const ParityProver = dynamic(() =>
  import("@/components/viz/parity-prover").then((m) => m.ParityProver),
);
export const PartitionChecker = dynamic(() =>
  import("@/components/viz/partition-checker").then((m) => m.PartitionChecker),
);
export const PercentChain = dynamic(() =>
  import("@/components/viz/percent-chain").then((m) => m.PercentChain),
);
export const Pigeonholes = dynamic(() =>
  import("@/components/viz/pigeonholes").then((m) => m.Pigeonholes),
);
export const PlaceValueChart = dynamic(() =>
  import("@/components/viz/place-value-chart").then((m) => m.PlaceValueChart),
);
export const PowerLadder = dynamic(() =>
  import("@/components/viz/power-ladder").then((m) => m.PowerLadder),
);
export const PropertyChecker = dynamic(() =>
  import("@/components/viz/property-checker").then((m) => m.PropertyChecker),
);
export const ProportionTester = dynamic(() =>
  import("@/components/viz/proportion-tester").then((m) => m.ProportionTester),
);
export const QuantifierChecker = dynamic(() =>
  import("@/components/viz/quantifier-checker").then((m) => m.QuantifierChecker),
);
export const QuantifierPusher = dynamic(() =>
  import("@/components/viz/quantifier-pusher").then((m) => m.QuantifierPusher),
);
export const RangeFinder = dynamic(() =>
  import("@/components/viz/range-finder").then((m) => m.RangeFinder),
);
export const ReasonChain = dynamic(() =>
  import("@/components/viz/reason-chain").then((m) => m.ReasonChain),
);
export const ReconstructionSorter = dynamic(() =>
  import("@/components/viz/reconstruction-sorter").then((m) => m.ReconstructionSorter),
);
export const RecursionTable = dynamic(() =>
  import("@/components/viz/recursion-table").then((m) => m.RecursionTable),
);
export const RelationGrid = dynamic(() =>
  import("@/components/viz/relation-grid").then((m) => m.RelationGrid),
);
export const ResidueRows = dynamic(() =>
  import("@/components/viz/residue-rows").then((m) => m.ResidueRows),
);
export const RootSqueeze = dynamic(() =>
  import("@/components/viz/root-squeeze").then((m) => m.RootSqueeze),
);
export const RoundingBounds = dynamic(() =>
  import("@/components/viz/rounding-bounds").then((m) => m.RoundingBounds),
);
export const SampleDrawer = dynamic(() =>
  import("@/components/viz/sample-drawer").then((m) => m.SampleDrawer),
);
export const SetBuilder = dynamic(() =>
  import("@/components/viz/set-builder").then((m) => m.SetBuilder),
);
export const SetOperations = dynamic(() =>
  import("@/components/viz/set-operations").then((m) => m.SetOperations),
);
export const SharingTool = dynamic(() =>
  import("@/components/viz/sharing-tool").then((m) => m.SharingTool),
);
export const ShortTable = dynamic(() =>
  import("@/components/viz/short-table").then((m) => m.ShortTable),
);
export const Sieve = dynamic(() => import("@/components/viz/sieve").then((m) => m.Sieve));
export const SignPattern = dynamic(() =>
  import("@/components/viz/sign-pattern").then((m) => m.SignPattern),
);
export const SlopeWalker = dynamic(() =>
  import("@/components/viz/slope-walker").then((m) => m.SlopeWalker),
);
export const SolutionFinder = dynamic(() =>
  import("@/components/viz/solution-finder").then((m) => m.SolutionFinder),
);
export const SortingTray = dynamic(() =>
  import("@/components/viz/sorting-tray").then((m) => m.SortingTray),
);
export const SoundnessSorter = dynamic(() =>
  import("@/components/viz/soundness-sorter").then((m) => m.SoundnessSorter),
);
export const SourceSorter = dynamic(() =>
  import("@/components/viz/source-sorter").then((m) => m.SourceSorter),
);
export const SourceTracer = dynamic(() =>
  import("@/components/viz/source-tracer").then((m) => m.SourceTracer),
);
export const SquareTiler = dynamic(() =>
  import("@/components/viz/square-tiler").then((m) => m.SquareTiler),
);
export const StrawManSorter = dynamic(() =>
  import("@/components/viz/straw-man-sorter").then((m) => m.StrawManSorter),
);
export const StrengthSorter = dynamic(() =>
  import("@/components/viz/strength-sorter").then((m) => m.StrengthSorter),
);
export const SubsetChecker = dynamic(() =>
  import("@/components/viz/subset-checker").then((m) => m.SubsetChecker),
);
export const SubsetList = dynamic(() =>
  import("@/components/viz/subset-list").then((m) => m.SubsetList),
);
export const SupportMap = dynamic(() =>
  import("@/components/viz/support-map").then((m) => m.SupportMap),
);
export const Switchboard = dynamic(() =>
  import("@/components/viz/switchboard").then((m) => m.Switchboard),
);
export const SyllogismBuilder = dynamic(() =>
  import("@/components/viz/syllogism-builder").then((m) => m.SyllogismBuilder),
);
export const SymbolSorter = dynamic(() =>
  import("@/components/viz/symbol-sorter").then((m) => m.SymbolSorter),
);
export const TableBuilder = dynamic(() =>
  import("@/components/viz/table-builder").then((m) => m.TableBuilder),
);
export const TargetHitter = dynamic(() =>
  import("@/components/viz/target-hitter").then((m) => m.TargetHitter),
);
export const TautologySorter = dynamic(() =>
  import("@/components/viz/tautology-sorter").then((m) => m.TautologySorter),
);
export const TextRoleSorter = dynamic(() =>
  import("@/components/viz/text-role-sorter").then((m) => m.TextRoleSorter),
);
export const ThoughtExperimentSorter = dynamic(() =>
  import("@/components/viz/thought-experiment-sorter").then((m) => m.ThoughtExperimentSorter),
);
export const TruthSet = dynamic(() =>
  import("@/components/viz/number-conditions").then((m) => m.TruthSet),
);
export const UndoMachine = dynamic(() =>
  import("@/components/viz/undo-machine").then((m) => m.UndoMachine),
);
export const UseMentionSorter = dynamic(() =>
  import("@/components/viz/use-mention-sorter").then((m) => m.UseMentionSorter),
);
export const VaguenessSorter = dynamic(() =>
  import("@/components/viz/vagueness-sorter").then((m) => m.VaguenessSorter),
);
export const ValidityTable = dynamic(() =>
  import("@/components/viz/validity-table").then((m) => m.ValidityTable),
);
export const VennShader = dynamic(() =>
  import("@/components/viz/venn-shader").then((m) => m.VennShader),
);
export const VennTester = dynamic(() =>
  import("@/components/viz/venn-tester").then((m) => m.VennTester),
);
export const WorldGrid = dynamic(() =>
  import("@/components/viz/world-grid").then((m) => m.WorldGrid),
);
export const ZigzagLister = dynamic(() =>
  import("@/components/viz/zigzag-lister").then((m) => m.ZigzagLister),
);
