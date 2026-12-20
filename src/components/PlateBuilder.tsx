import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  UtensilsCrossed,
} from "lucide-react";
import { getDishPlateConfig } from "@/data/plateOptions";
import {
  calculatePlateUnitPrice,
  type CartItem,
  type MenuItem,
  type PlateOption,
  type SelectedPlateOption,
} from "@/types";
import type { PlateInput } from "@/contexts/CartContext";
import { formatNaira } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface PlateBuilderProps {
  item: MenuItem;
  initialPlate?: CartItem | null;
  layout?: "modal" | "page";
  submitLabel?: string;
  secondaryAction?: {
    label: string;
    onClick: (input: PlateInput) => void;
  };
  onSubmit: (input: PlateInput) => void;
}

type WizardStepId = "portion" | "sides" | "proteins" | "confirm";

const MIX_SIDE_IDS = new Set([
  "side-mix-jollof",
  "side-mix-fried-rice",
  "side-mix-coconut-rice",
  "side-mix-native-jollof",
  "side-white-rice",
  "side-ofada",
  "side-beans",
  "side-beans-plain",
  "side-mix-ewedu",
]);

export function PlateBuilder({
  item,
  initialPlate,
  submitLabel,
  secondaryAction,
  onSubmit,
}: PlateBuilderProps) {
  const config = useMemo(() => getDishPlateConfig(item), [item]);

  const steps = useMemo(() => {
    const list: { id: WizardStepId; label: string }[] = [
      { id: "portion", label: config.isDrink ? "Qty" : "Portion" },
    ];
    if (config.sides.length > 0) {
      list.push({
        id: "sides",
        label: config.isDrink ? "Serving" : "Sides",
      });
    }
    if (config.proteins.length > 0) {
      list.push({ id: "proteins", label: "Proteins" });
    }
    list.push({ id: "confirm", label: "Plate" });
    return list;
  }, [config]);

  const hasMixSides = useMemo(
    () => config.sides.some((s) => MIX_SIDE_IDS.has(s.id)),
    [config.sides]
  );

  const [stepIndex, setStepIndex] = useState(0);
  const [sideTab, setSideTab] = useState<"all" | "mix" | "classic">(
    hasMixSides ? "mix" : "all"
  );
  const [portions, setPortions] = useState(initialPlate?.portions ?? 1);
  const [plateCount, setPlateCount] = useState(initialPlate?.plateCount ?? 1);
  const [sideQuantities, setSideQuantities] = useState<Record<string, number>>(
    () => {
      if (initialPlate?.sides) {
        return Object.fromEntries(
          initialPlate.sides.map((s) => [s.id, s.quantity])
        );
      }
      const defaults: Record<string, number> = {};
      if (config.isDrink) {
        const firstIncluded = config.sides.find((s) => s.included);
        if (firstIncluded) defaults[firstIncluded.id] = 1;
      } else {
        config.sides.forEach((s) => {
          if (s.included) defaults[s.id] = 1;
        });
      }
      return defaults;
    }
  );
  const [proteinQuantities, setProteinQuantities] = useState<
    Record<string, number>
  >(() => {
    if (initialPlate?.proteins) {
      return Object.fromEntries(
        initialPlate.proteins.map((p) => [p.id, p.quantity])
      );
    }
    return {};
  });
  const [notes, setNotes] = useState(initialPlate?.specialInstructions ?? "");

  useEffect(() => {
    setStepIndex(0);
    setSideTab(hasMixSides ? "mix" : "all");
    setPortions(initialPlate?.portions ?? 1);
    setPlateCount(initialPlate?.plateCount ?? 1);
    setNotes(initialPlate?.specialInstructions ?? "");

    if (initialPlate?.sides) {
      setSideQuantities(
        Object.fromEntries(initialPlate.sides.map((s) => [s.id, s.quantity]))
      );
    } else {
      const defaults: Record<string, number> = {};
      if (config.isDrink) {
        const firstIncluded = config.sides.find((s) => s.included);
        if (firstIncluded) defaults[firstIncluded.id] = 1;
      } else {
        config.sides.forEach((s) => {
          if (s.included) defaults[s.id] = 1;
        });
      }
      setSideQuantities(defaults);
    }

    if (initialPlate?.proteins) {
      setProteinQuantities(
        Object.fromEntries(initialPlate.proteins.map((p) => [p.id, p.quantity]))
      );
    } else {
      setProteinQuantities({});
    }
  }, [item.id, initialPlate?.id, config]);

  const currentStep = steps[stepIndex] ?? steps[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  const selectedSides: SelectedPlateOption[] = useMemo(
    () =>
      config.sides
        .filter((s) => (sideQuantities[s.id] ?? 0) > 0)
        .map((s) => ({
          id: s.id,
          name: s.name,
          price: s.price,
          emoji: s.emoji,
          quantity: sideQuantities[s.id],
        })),
    [config.sides, sideQuantities]
  );

  const selectedProteins: SelectedPlateOption[] = useMemo(
    () =>
      config.proteins
        .filter((p) => (proteinQuantities[p.id] ?? 0) > 0)
        .map((p) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          emoji: p.emoji,
          quantity: proteinQuantities[p.id],
        })),
    [config.proteins, proteinQuantities]
  );

  const visibleSides = useMemo(() => {
    if (!hasMixSides || sideTab === "all") return config.sides;
    if (sideTab === "mix") {
      return config.sides.filter((s) => MIX_SIDE_IDS.has(s.id));
    }
    return config.sides.filter((s) => !MIX_SIDE_IDS.has(s.id));
  }, [config.sides, hasMixSides, sideTab]);

  const unitPlatePrice = useMemo(
    () =>
      calculatePlateUnitPrice(
        item.price,
        portions,
        selectedSides,
        selectedProteins
      ),
    [item.price, portions, selectedSides, selectedProteins]
  );

  const totalPrice = unitPlatePrice * plateCount;
  const totalPortions = portions * plateCount;

  const setOptionQty = (
    kind: "side" | "protein",
    opt: PlateOption,
    delta: number
  ) => {
    if (kind === "side" && config.isDrink && opt.included) {
      setSideQuantities((prev) => {
        const current = prev[opt.id] ?? 0;
        const next: Record<string, number> = {};
        config.sides.forEach((s) => {
          if (!s.included && prev[s.id]) next[s.id] = prev[s.id];
        });
        if (current === 0 || delta > 0) next[opt.id] = 1;
        return next;
      });
      return;
    }

    const setter = kind === "side" ? setSideQuantities : setProteinQuantities;
    setter((prev) => {
      const nextQty = Math.max(0, Math.min(10, (prev[opt.id] ?? 0) + delta));
      const updated = { ...prev };
      if (nextQty === 0) delete updated[opt.id];
      else updated[opt.id] = nextQty;
      return updated;
    });
  };

  const buildPayload = (): PlateInput => ({
    menuItem: item,
    portions,
    sides: selectedSides,
    proteins: selectedProteins,
    plateCount,
    specialInstructions: notes.trim() || undefined,
  });

  const portionWord =
    portions === 1 ? config.portionSingular : config.portionPlural;
  const plateWord =
    plateCount === 1 ? config.plateUnitSingular : config.plateUnitPlural;

  const renderCompactOption = (
    opt: PlateOption,
    qty: number,
    kind: "side" | "protein"
  ) => {
    const selected = qty > 0;
    const isSingleDrinkPref = kind === "side" && config.isDrink && opt.included;

    return (
      <div
        key={opt.id}
        onClick={() => {
          if (!selected) setOptionQty(kind, opt, 1);
          else if (isSingleDrinkPref || opt.included)
            setOptionQty(kind, opt, -qty);
        }}
        className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 transition-all cursor-pointer select-none ${
          selected
            ? "border-primary bg-primary/8 shadow-sm"
            : "border-border bg-background hover:border-primary/40 hover:bg-secondary/40"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 ${
              selected ? "bg-primary/15" : "bg-secondary"
            }`}
          >
            {opt.emoji}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-foreground leading-tight line-clamp-2">
              {opt.name}
            </p>
            <p className="text-[11px] font-bold text-primary leading-tight mt-0.5">
              {opt.price === 0 ? "Included" : `+${formatNaira(opt.price)}`}
            </p>
          </div>
        </div>

        {isSingleDrinkPref || opt.included ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOptionQty(kind, opt, selected ? -qty : 1);
            }}
            className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-transparent hover:border-primary/50"
            }`}
            aria-label={selected ? `Remove ${opt.name}` : `Select ${opt.name}`}
          >
            <Check className="w-3 h-3" />
          </button>
        ) : selected ? (
          <div
            className="flex items-center rounded-lg border border-primary/40 bg-card shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOptionQty(kind, opt, -1)}
              className="p-1 text-primary hover:bg-primary/10 rounded-l-lg"
              aria-label={`Remove one ${opt.name}`}
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-5 text-center text-[11px] font-display font-bold text-primary">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setOptionQty(kind, opt, 1)}
              className="p-1 text-primary hover:bg-primary/10 rounded-r-lg"
              aria-label={`Add one more ${opt.name}`}
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOptionQty(kind, opt, 1);
            }}
            className="w-7 h-7 rounded-full border border-border bg-card flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary shrink-0"
            aria-label={`Add ${opt.name}`}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  };

  const defaultButtonText = initialPlate
    ? `Update ${config.plateUnitSingular} · ${formatNaira(totalPrice)}`
    : `Serve ${plateCount} ${plateWord} · ${formatNaira(totalPrice)}`;

  return (
    <div className="space-y-4">
      {/* Clickable Wizard Step Bar */}
      <div className="flex items-center gap-1.5">
        {steps.map((step, idx) => {
          const active = idx === stepIndex;
          const done = idx < stepIndex;
          const badgeCount =
            step.id === "sides"
              ? selectedSides.length
              : step.id === "proteins"
              ? selectedProteins.length
              : 0;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setStepIndex(idx)}
              className={`flex-1 flex flex-col items-center gap-1 rounded-xl py-2 px-1 transition-all border ${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : done
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-border bg-background text-muted-foreground hover:bg-secondary/60"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[10px] font-display font-bold flex items-center justify-center ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : done
                    ? "bg-accent text-accent-foreground"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {done ? <Check className="w-3 h-3" /> : idx + 1}
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold truncate max-w-full">
                {step.label}
                {badgeCount > 0 ? ` (${badgeCount})` : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* Focused Single-Step Panel (No Long Page Scrolling) */}
      <div className="min-h-[270px] flex flex-col justify-between gap-4 rounded-2xl border border-border/70 bg-secondary/20 p-4">
        {/* STEP 1: PORTIONS */}
        {currentStep.id === "portion" && (
          <div className="my-auto space-y-5 text-center py-2">
            <div className="space-y-1">
              <p className="font-handwritten text-xl text-primary leading-none">
                Step 1 of {steps.length}
              </p>
              <h3 className="font-display font-bold text-lg sm:text-xl">
                {config.portionPrompt}
              </h3>
              <p className="text-xs text-muted-foreground">
                {config.portionHelper} ·{" "}
                <strong className="text-foreground">
                  {formatNaira(item.price)}
                </strong>{" "}
                each
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {[1, 2, 3, 4].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPortions(preset)}
                  className={`rounded-2xl px-4 py-2.5 text-xs font-display font-bold border transition-all ${
                    portions === preset
                      ? "border-primary bg-primary text-primary-foreground shadow-glow scale-105"
                      : "border-border bg-card text-foreground hover:border-primary/50"
                  }`}
                >
                  {preset}{" "}
                  {preset === 1 ? config.portionSingular : config.portionPlural}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center rounded-2xl border border-border bg-card p-1 shadow-sm mx-auto">
              <button
                type="button"
                disabled={portions <= 1}
                onClick={() => setPortions((p) => Math.max(1, p - 1))}
                className="p-3 hover:text-primary disabled:opacity-40"
                aria-label="Decrease portion"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="min-w-[5.5rem] text-center font-display font-bold text-base">
                {portions} {portionWord}
              </span>
              <button
                type="button"
                disabled={portions >= config.maxPortions}
                onClick={() =>
                  setPortions((p) => Math.min(config.maxPortions, p + 1))
                }
                className="p-3 hover:text-primary disabled:opacity-40"
                aria-label="Increase portion"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: SIDES & MIXABLE FOODS */}
        {currentStep.id === "sides" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base">
                  {config.sidesTitle}
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  {config.sidesSubtitle}
                </p>
              </div>
              {selectedSides.length > 0 && (
                <Badge className="bg-primary/15 text-primary border-primary/25 text-[10px]">
                  {selectedSides.length} selected
                </Badge>
              )}
            </div>

            {hasMixSides && (
              <div className="flex items-center gap-1.5">
                {[
                  { id: "all", label: "All Options" },
                  { id: "mix", label: "Mix Rice & Beans" },
                  { id: "classic", label: "Classic Sides" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      setSideTab(tab.id as "all" | "mix" | "classic")
                    }
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all border ${
                      sideTab === tab.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {visibleSides.map((opt) =>
                renderCompactOption(opt, sideQuantities[opt.id] ?? 0, "side")
              )}
            </div>
          </div>
        )}

        {/* STEP 3: PROTEINS */}
        {currentStep.id === "proteins" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base">
                  {config.proteinsTitle}
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  {config.proteinsSubtitle}
                </p>
              </div>
              {selectedProteins.length > 0 && (
                <Badge className="bg-primary/15 text-primary border-primary/25 text-[10px]">
                  {selectedProteins.reduce((s, p) => s + p.quantity, 0)} picked
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {config.proteins.map((opt) =>
                renderCompactOption(
                  opt,
                  proteinQuantities[opt.id] ?? 0,
                  "protein"
                )
              )}
            </div>
          </div>
        )}

        {/* STEP 4: CONFIRM PLATE & TOTAL PLATES */}
        {currentStep.id === "confirm" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-primary/25 bg-card p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
                    <UtensilsCrossed className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-primary">
                      {config.isDrink ? "Drink Summary" : "Your Plate Receipt"}
                    </p>
                    <p className="font-display font-bold text-xs sm:text-sm truncate">
                      {portions} {portionWord} {item.name}
                    </p>
                  </div>
                </div>
                <span className="font-display font-bold text-sm text-primary whitespace-nowrap">
                  {formatNaira(unitPlatePrice)}
                </span>
              </div>

              {(selectedSides.length > 0 || selectedProteins.length > 0) ? (
                <div className="flex flex-wrap gap-1 pt-2 border-t border-border/60">
                  {selectedSides.map((s) => (
                    <Badge
                      key={s.id}
                      variant="secondary"
                      className="text-[10px] gap-1"
                    >
                      {s.emoji} {s.quantity > 1 ? `${s.quantity}× ` : ""}
                      {s.name}
                    </Badge>
                  ))}
                  {selectedProteins.map((p) => (
                    <Badge
                      key={p.id}
                      className="text-[10px] gap-1 bg-primary/15 text-primary border-primary/30"
                    >
                      {p.emoji} {p.quantity > 1 ? `${p.quantity}× ` : ""}
                      {p.name}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-muted-foreground pt-1 border-t border-border/60">
                  No extras selected — tap a previous step to mix foods, sides,
                  or proteins.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-3.5 py-2.5">
              <div>
                <p className="font-display font-bold text-xs">
                  Total {config.plateUnitPlural} like this
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {totalPortions}{" "}
                  {totalPortions === 1
                    ? config.portionSingular
                    : config.portionPlural}{" "}
                  in total
                </p>
              </div>
              <div className="flex items-center rounded-xl bg-secondary p-1">
                <button
                  type="button"
                  disabled={plateCount <= 1}
                  onClick={() => setPlateCount((c) => Math.max(1, c - 1))}
                  className="p-1.5 hover:text-primary disabled:opacity-40"
                  aria-label={`Decrease total ${config.plateUnitPlural}`}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2.5 font-display font-bold text-xs whitespace-nowrap">
                  {plateCount} {plateWord}
                </span>
                <button
                  type="button"
                  onClick={() => setPlateCount((c) => c + 1)}
                  className="p-1.5 hover:text-primary"
                  aria-label={`Increase total ${config.plateUnitPlural}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`kitchen-note-${item.id}`}>
                Kitchen Note (optional)
              </Label>
              <Textarea
                id={`kitchen-note-${item.id}`}
                rows={2}
                placeholder={
                  config.isDrink
                    ? "e.g. Extra chilled, less ice, no garnish..."
                    : "e.g. Pepper on the side, half & half mixed well..."
                }
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="resize-none min-h-[60px] bg-card"
              />
            </div>
          </div>
        )}
      </div>

      {/* Persistent Wizard Footer Controls (Running Total Always Visible) */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between gap-2 text-xs px-1">
          <span className="text-muted-foreground truncate">
            {portions} {portionWord}
            {selectedSides.length > 0
              ? ` · ${selectedSides.length} ${selectedSides.length === 1 ? "side" : "sides"}`
              : ""}
            {selectedProteins.length > 0
              ? (() => {
                  const totalProt = selectedProteins.reduce(
                    (s, p) => s + p.quantity,
                    0
                  );
                  return ` · ${totalProt} ${totalProt === 1 ? "protein" : "proteins"}`;
                })()
              : ""}
          </span>
          <span className="font-display font-bold text-sm text-primary whitespace-nowrap">
            {formatNaira(totalPrice)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isFirst}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className="px-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          {!isLast ? (
            <Button
              type="button"
              className="flex-1 h-11 shadow-glow"
              onClick={() =>
                setStepIndex((i) => Math.min(steps.length - 1, i + 1))
              }
            >
              Next: {steps[stepIndex + 1].label}
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              type="button"
              className="flex-1 h-11 shadow-glow"
              onClick={() => onSubmit(buildPayload())}
            >
              <UtensilsCrossed className="w-4 h-4" />
              {submitLabel ?? defaultButtonText}
            </Button>
          )}
        </div>

        {isLast && secondaryAction && (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => secondaryAction.onClick(buildPayload())}
          >
            {secondaryAction.label}
          </Button>
        )}
      </div>
    </div>
  );
}
