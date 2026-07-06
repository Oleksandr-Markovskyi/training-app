import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SessionCard } from "./SessionCard";

describe("SessionCard", () => {
  it("renders letter, focus, date, set count, and tonnage", () => {
    render(
      <SessionCard
        id="session-1"
        letter="B"
        focus="Chest · Shoulders · Calves"
        date="2026-06-30"
        setCount={16}
        tonnage={5479}
        weightLabel="92.8 kg"
        lang="en"
        setsLabel="sets"
        volUnitLabel="tonnage"
      />,
    );

    expect(screen.getByText("B")).toBeInTheDocument();
    expect(
      screen.getByText("Chest · Shoulders · Calves"),
    ).toBeInTheDocument();
    expect(screen.getByText("2026-06-30")).toBeInTheDocument();
    expect(screen.getByText(/16 sets/)).toBeInTheDocument();
    expect(screen.getByText(/5,479 tonnage/)).toBeInTheDocument();
    expect(screen.getByText("92.8 kg")).toBeInTheDocument();
  });

  it("links to the session detail route by id", () => {
    render(
      <SessionCard
        id="session-42"
        letter="A"
        focus="Back · Legs · Triceps"
        date="2026-06-28"
        setCount={24}
        tonnage={1000}
        weightLabel="-"
        lang="en"
        setsLabel="sets"
        volUnitLabel="tonnage"
      />,
    );

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/session/session-42",
    );
  });
});
