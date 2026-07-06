import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { VariantChips } from "./VariantChips";
import type { LoggingSet } from "./logging-reducer";

function makeSet(overrides: Partial<LoggingSet> = {}): LoggingSet {
  return {
    setNo: 1,
    target: 12,
    lastWeight: null,
    lastReps: null,
    weight: null,
    reps: null,
    done: false,
    ...overrides,
  };
}

describe("VariantChips", () => {
  it("renders 5 distinct chips for a normal base weight", () => {
    render(
      <VariantChips
        set={makeSet({ weight: 40 })}
        weightLabel="Weight"
        repsLabel="Reps"
        onWeightInput={vi.fn()}
        onIncReps={vi.fn()}
        onDecReps={vi.fn()}
      />,
    );
    // 40 +/- [-5,-2.5,0,2.5,5] = 35, 37.5, 40, 42.5, 45 - all distinct.
    expect(screen.getAllByRole("button")).toHaveLength(5 + 2); // chips + rep steppers
  });

  it("de-duplicates chips that clamp to the same value for a light weight", () => {
    render(
      <VariantChips
        set={makeSet({ weight: 2 })}
        weightLabel="Weight"
        repsLabel="Reps"
        onWeightInput={vi.fn()}
        onIncReps={vi.fn()}
        onDecReps={vi.fn()}
      />,
    );
    // base=2: offsets give -3, -0.5, 2, 4.5, 7 -> clamped [0, 0, 2, 4.5, 7]
    // -> 4 distinct chips, not 5 - and no duplicate "0" buttons.
    const zeroButtons = screen.getAllByText("0");
    expect(zeroButtons).toHaveLength(1);
  });
});
