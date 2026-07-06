import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BodyweightCard } from "./BodyweightCard";
import { VolumeByMuscle } from "./VolumeByMuscle";
import { OverloadCard } from "./OverloadCard";
import { NutritionGrid } from "./NutritionGrid";
import { RecoveryCard } from "./RecoveryCard";

describe("BodyweightCard", () => {
  it("renders now/goal/to-go and does not crash on a whole-number delta", () => {
    render(
      <BodyweightCard
        progress={{ start: 92.8, now: 92, goal: 86, pct: 12 }}
        label="Body weight"
        goalLabel="goal"
        togoLabel="to go"
      />,
    );
    expect(screen.getByText("92")).toBeInTheDocument();
    expect(screen.getByText(/goal 86/)).toBeInTheDocument();
    expect(screen.getByText(/6.0 to go/)).toBeInTheDocument();
  });

  it("renders nothing when no bodyweight has been recorded yet", () => {
    const { container } = render(
      <BodyweightCard
        progress={{ start: null, now: null, goal: 86, pct: 0 }}
        label="Body weight"
        goalLabel="goal"
        togoLabel="to go"
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe("VolumeByMuscle", () => {
  it("renders nothing when there is no volume data", () => {
    const { container } = render(
      <VolumeByMuscle items={[]} lang="en" label="Volume" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders each group's localized name and its high/gap tag", () => {
    render(
      <VolumeByMuscle
        items={[
          {
            group: "Chest",
            name: { ru: "Грудь", en: "Chest", de: "Brust" },
            volume: 3592,
            pct: 100,
            tag: "high",
          },
        ]}
        lang="en"
        label="Volume"
      />,
    );
    expect(screen.getByText("Chest")).toBeInTheDocument();
    expect(screen.getByText("high")).toBeInTheDocument();
  });

  it("gives the high and gap tags visually distinct classes (regression: dead ternary)", () => {
    render(
      <VolumeByMuscle
        items={[
          {
            group: "Chest",
            name: { ru: "Грудь", en: "Chest", de: "Brust" },
            volume: 3592,
            pct: 100,
            tag: "high",
          },
          {
            group: "Calves",
            name: { ru: "Икры", en: "Calves", de: "Waden" },
            volume: 10,
            pct: 5,
            tag: "gap",
          },
        ]}
        lang="en"
        label="Volume"
      />,
    );
    const highTag = screen.getByText("high");
    const gapTag = screen.getByText("gap");
    expect(highTag.className).not.toBe(gapTag.className);
  });
});

describe("OverloadCard", () => {
  it("shows the need-data label for a lift with fewer than 2 points", () => {
    render(
      <OverloadCard
        items={[{ exerciseName: "Leg Press", points: [{ letter: "A", date: "2026-06-28", weight: 82 }], delta: null }]}
        label="Overload"
        hint="hint"
        needDataLabel="need data"
      />,
    );
    expect(screen.getByText("need data")).toBeInTheDocument();
  });

  it("shows a positive delta for a lift trained across 2+ sessions", () => {
    render(
      <OverloadCard
        items={[
          {
            exerciseName: "Chest Press",
            points: [
              { letter: "A", date: "2026-06-28", weight: 43 },
              { letter: "B", date: "2026-06-30", weight: 45 },
            ],
            delta: 2,
          },
        ]}
        label="Overload"
        hint="hint"
        needDataLabel="need data"
      />,
    );
    expect(screen.getByText("+2 kg")).toBeInTheDocument();
  });
});

describe("NutritionGrid", () => {
  it("renders nothing when nutrition is null", () => {
    const { container } = render(
      <NutritionGrid nutrition={null} label="Nutrition" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("humanizes camelCase keys and skips null fields", () => {
    render(
      <NutritionGrid
        nutrition={{ calories: 2149, proteinG: null, waterL: 3.0 }}
        label="Nutrition"
      />,
    );
    expect(screen.getByText("2149")).toBeInTheDocument();
    expect(screen.getByText("Water l")).toBeInTheDocument();
    expect(screen.queryByText("Protein g")).not.toBeInTheDocument();
  });
});

describe("RecoveryCard", () => {
  it("renders a checkmark for a true boolean field", () => {
    render(
      <RecoveryCard
        recovery={{ saunaMinutes: 15, coldShower: true }}
        label="Recovery"
      />,
    );
    expect(screen.getByText("✓")).toBeInTheDocument();
    expect(screen.getByText("15")).toBeInTheDocument();
  });

  it("renders nothing when every field is null", () => {
    const { container } = render(
      <RecoveryCard
        recovery={{ saunaMinutes: null, coldShower: null }}
        label="Recovery"
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
