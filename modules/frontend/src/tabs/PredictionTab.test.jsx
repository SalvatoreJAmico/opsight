import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import PredictionTab from "./PredictionTab";
import { runRegressionPrediction, runMovingAveragePrediction } from "../api/client";

vi.mock("../api/client", () => ({
  runRegressionPrediction: vi.fn(),
  runMovingAveragePrediction: vi.fn(),
}));

describe("PredictionTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows a blocked message and disables prediction actions before pipeline completion", () => {
    render(<PredictionTab pipelineCompleted={false} />);

    expect(screen.getByText("Run the pipeline before prediction")).toBeInTheDocument();

    const checkboxes = screen.getAllByRole("checkbox");
    checkboxes.forEach((checkbox) => {
      expect(checkbox).toBeDisabled();
    });

    fireEvent.click(screen.getByLabelText("Linear Regression"));
    expect(runRegressionPrediction).not.toHaveBeenCalled();
  });

  it("enables prediction execution after pipeline completion", async () => {
    runRegressionPrediction.mockResolvedValue({
      ok: true,
      data: {
        result: [{ value: 1 }, { value: 2 }, { value: 3 }],
      },
    });

    render(<PredictionTab pipelineCompleted />);

    fireEvent.click(screen.getByLabelText("Linear Regression"));

    await waitFor(() => {
      expect(runRegressionPrediction).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryByText("Run the pipeline before prediction")).not.toBeInTheDocument();
    expect(screen.getByText("Returned 3 rows, including 0 future estimates.")).toBeInTheDocument();
  });
});

it.each([["Linear Regression", runRegressionPrediction], ["Moving Average", runMovingAveragePrediction]])(
  "displays only the five future estimates for %s", async (name, runner) => {
    runner.mockResolvedValue({ ok: true, data: { result: [{ timestamp: "2026-01-01", value: 12345 },
      ...Array.from({ length: 5 }, (_, i) => ({ timestamp: `t+${i+1}`, value: i * 1.25 }))] } });
    render(<PredictionTab pipelineCompleted />);
    fireEvent.click(screen.getByLabelText(name));
    const table = await screen.findByRole("table", { name: `${name} forecast` });
    expect(table).toHaveTextContent("t+1");
    expect(table).toHaveTextContent("t+5");
    expect(table).toHaveTextContent("1.25");
    expect(table).not.toHaveTextContent("12345");
    expect(table.querySelectorAll("tbody tr")).toHaveLength(5);
  },
);
