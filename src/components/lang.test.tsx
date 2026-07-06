import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LangProvider, useLang } from "./LangProvider";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

function Probe() {
  const { lang, t, toggleLang } = useLang();
  return (
    <div>
      <span data-testid="lang">{lang}</span>
      <span data-testid="tab-log-label">{t.tab_log}</span>
      <button onClick={toggleLang}>toggle</button>
    </div>
  );
}

describe("LangProvider", () => {
  it("cycles ru -> en -> de -> ru and returns the matching dictionary", () => {
    render(
      <LangProvider initialLang="ru">
        <Probe />
      </LangProvider>,
    );

    expect(screen.getByTestId("lang").textContent).toBe("ru");
    expect(screen.getByTestId("tab-log-label").textContent).toBe("Журнал");

    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByTestId("lang").textContent).toBe("en");
    expect(screen.getByTestId("tab-log-label").textContent).toBe("Journal");

    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByTestId("lang").textContent).toBe("de");
    expect(screen.getByTestId("tab-log-label").textContent).toBe("Journal");

    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByTestId("lang").textContent).toBe("ru");
  });
});
