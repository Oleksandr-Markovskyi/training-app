import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PlanView } from "./PlanView";
import { dict } from "@/lib/i18n";
import type { Session } from "@/lib/types";

const session: Session = {
  id: "plan-1",
  date: "2026-07-02",
  letter: "C",
  week: 2,
  status: "planned",
  focus: { ru: "-", en: "Posture, rear delts, core", de: "-" },
  bodyWeightKg: null,
  summary: {
    missingFromPreviousTrainings: ["Abs", "Core", "Rear delts"],
  },
  rules: ["First set is diagnostic.", "No forced reps."],
  exercises: [
    {
      name: "Reverse Pec Deck",
      muscleGroup: "Rear Delts / Upper Back",
      unit: "kg",
      note: "Do not chase weight.",
      sets: [
        { setNo: 1, weight: null, reps: null, repsTarget: 20 },
        { setNo: 2, weight: null, reps: null, repsTarget: 15 },
      ],
    },
  ],
};

describe("PlanView", () => {
  it("renders the rep scheme joined from each set's target", () => {
    render(<PlanView session={session} lang="en" t={dict("en")} />);
    expect(screen.getByText("20 · 15")).toBeInTheDocument();
  });

  it("renders gap chips from summary.missingFromPreviousTrainings", () => {
    render(<PlanView session={session} lang="en" t={dict("en")} />);
    expect(screen.getByText("Abs")).toBeInTheDocument();
    expect(screen.getByText("Rear delts")).toBeInTheDocument();
  });

  it("omits the gaps section when summary has no gap list", () => {
    const noGaps = { ...session, summary: {} };
    render(<PlanView session={noGaps} lang="en" t={dict("en")} />);
    expect(screen.queryByText("Abs")).not.toBeInTheDocument();
  });

  it("omits the rules section when there are no rules", () => {
    const noRules = { ...session, rules: [] };
    render(<PlanView session={noRules} lang="en" t={dict("en")} />);
    expect(
      screen.queryByText("First set is diagnostic."),
    ).not.toBeInTheDocument();
  });
});
