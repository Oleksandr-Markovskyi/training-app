import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { JsonPeripheralBlock } from "./JsonPeripheralBlock";

describe("JsonPeripheralBlock", () => {
  it("flattens a nested object instead of rendering [object Object]", () => {
    render(
      <JsonPeripheralBlock
        title="Activity"
        data={{
          bikeBefore: { distanceKm: 3.41, calories: 107 },
        }}
        className=""
      />,
    );
    expect(screen.queryByText("[object Object]")).not.toBeInTheDocument();
    expect(screen.getByText("3.41")).toBeInTheDocument();
    expect(screen.getByText("107")).toBeInTheDocument();
  });

  it("renders nothing when data is null", () => {
    const { container } = render(
      <JsonPeripheralBlock title="Activity" data={null} className="" />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
