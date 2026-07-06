import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecommendationCard } from "./RecommendationCard";
import { dict } from "@/lib/i18n";
import type { WorkoutRecommendation } from "@/lib/recommendation";

const base: WorkoutRecommendation = {
  enoughData: true,
  focusGroups: [
    {
      group: "Chest",
      name: { ru: "Грудь", en: "Chest", de: "Brust" },
      daysSince: 14,
      reason: "stale",
    },
  ],
  suggestedExercises: [
    {
      name: "Chest Press",
      muscleGroup: "Chest",
      unit: "kg",
      lastWeight: 40,
      suggestedWeight: 42.5,
    },
  ],
  balanceHint: "add-back",
};

describe("RecommendationCard", () => {
  it("shows the need-data state when there isn't enough history", () => {
    render(
      <RecommendationCard
        rec={{ enoughData: false, focusGroups: [], suggestedExercises: [], balanceHint: null }}
        lang="en"
        t={dict("en")}
      />,
    );
    expect(
      screen.getByText("Finish at least one workout to get a recommendation"),
    ).toBeInTheDocument();
  });

  it("renders the focus group's localized name, days-since, and reason", () => {
    render(<RecommendationCard rec={base} lang="en" t={dict("en")} />);
    expect(screen.getByText("Chest")).toBeInTheDocument();
    expect(screen.getByText(/14/)).toBeInTheDocument();
    expect(screen.getByText(/not trained in a while/)).toBeInTheDocument();
  });

  it("renders a suggested exercise with its next-weight target", () => {
    render(<RecommendationCard rec={base} lang="en" t={dict("en")} />);
    expect(screen.getByText("Chest Press")).toBeInTheDocument();
    expect(screen.getByText(/42.5/)).toBeInTheDocument();
  });

  it("renders the balance hint when present", () => {
    render(<RecommendationCard rec={base} lang="en" t={dict("en")} />);
    expect(screen.getByText("Add more back exercises")).toBeInTheDocument();
  });

  it("omits the balance hint when null", () => {
    render(
      <RecommendationCard
        rec={{ ...base, balanceHint: null }}
        lang="en"
        t={dict("en")}
      />,
    );
    expect(
      screen.queryByText("Add more back exercises"),
    ).not.toBeInTheDocument();
  });

  it("links to the manual-logging route", () => {
    render(<RecommendationCard rec={base} lang="en" t={dict("en")} />);
    expect(screen.getByRole("link", { name: /freestyle workout/i })).toHaveAttribute(
      "href",
      "/log/manual",
    );
  });
});
