import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import DatasetTab from "./DatasetTab";
import { startSqlServer, triggerPipeline } from "../api/client";

const expectedDefaultBaseUrl = import.meta.env.DEV ? "/api-local" : "/api-cloud";

vi.mock("../api/client", () => ({
  startSqlServer: vi.fn(),
  triggerPipeline: vi.fn(),
}));

describe("DatasetTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each(["sales_csv", "transactions_json", "userdata_parquet", "employee_xlsx"])(
    "waits for API readiness and preserves %s selection",
    async (datasetId) => {
      triggerPipeline.mockResolvedValue({ ok: true, data: { status: "processed", dataset_id: datasetId } });
      const { rerender } = render(<DatasetTab apiReady={false} />);
      fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: datasetId } });
      expect(screen.getByRole("button", { name: "Run" })).toBeDisabled();
      expect(triggerPipeline).not.toHaveBeenCalled();
      rerender(<DatasetTab apiReady={true} />);
      expect(screen.getByLabelText("Dataset")).toHaveValue(datasetId);
      fireEvent.click(screen.getByRole("button", { name: "Run" }));
      expect(await screen.findByText(/Dataset run triggered successfully/)).toBeInTheDocument();
      expect(triggerPipeline).toHaveBeenCalledTimes(1);
      expect(triggerPipeline).toHaveBeenCalledWith(
        expect.objectContaining({ dataset_id: datasetId }),
        expect.objectContaining({ baseUrl: expectedDefaultBaseUrl }),
      );
      expect(startSqlServer).not.toHaveBeenCalled();
    },
  );

  it("preserves SQL selection while waiting for API readiness and uses SQL after startup", async () => {
    startSqlServer.mockResolvedValue({ ok: true, data: { status: "ready", ready: true } });
    triggerPipeline.mockResolvedValue({ ok: true, data: { status: "processed", dataset_id: "sales_sql", dataset_source_type: "sql", dataset_source_location: "sql://Northwind/dbo/Orders" } });
    const { rerender } = render(<DatasetTab apiReady={false} />);
    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });
    expect(screen.getByRole("button", { name: "Start SQL Server" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Run" })).toBeDisabled();
    rerender(<DatasetTab apiReady={true} />);
    expect(screen.getByLabelText("Dataset")).toHaveValue("sales_sql");
    expect(screen.getByRole("button", { name: "Run" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Start SQL Server" }));
    await screen.findByText("SQL Server is ready");
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(/Dataset run triggered successfully/);
    expect(triggerPipeline).toHaveBeenCalledWith(
      expect.objectContaining({ dataset_id: "sales_sql" }),
      expect.objectContaining({ baseUrl: expectedDefaultBaseUrl }),
    );
  });

  it("reuses landing-screen SQL readiness without starting the database again", async () => {
    triggerPipeline.mockResolvedValue({ ok: true, data: { status: "processed", dataset_id: "sales_sql" } });
    render(<DatasetTab initialSqlReadiness="ready" />);
    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    await screen.findByText(/Dataset run triggered successfully/);
    expect(startSqlServer).not.toHaveBeenCalled();
    expect(triggerPipeline).toHaveBeenCalledWith(
      expect.objectContaining({ dataset_id: "sales_sql" }),
      expect.objectContaining({ baseUrl: expectedDefaultBaseUrl }),
    );
  });

  it("shows loading state while request is in progress", async () => {
    triggerPipeline.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ ok: true, data: { status: "processed" } }), 20)),
    );

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_csv" } });

    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(screen.getByRole("button", { name: "Running..." })).toBeDisabled();

    await waitFor(() => {
      expect(screen.getByText(/Dataset run triggered successfully/)).toBeInTheDocument();
    });
  });

  it("handles API error response", async () => {
    triggerPipeline.mockResolvedValue({
      ok: false,
      status: 500,
      error: "Internal server error",
      data: null,
    });

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_csv" } });

    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(await screen.findByText("Internal server error")).toBeInTheDocument();
  });

  it("renders success and response payload when trigger succeeds", async () => {
    triggerPipeline.mockResolvedValue({
      ok: true,
      status: 200,
      error: null,
      data: {
        status: "processed",
        dataset_id: "sales_csv",
        dataset_source_type: "blob",
        dataset_source_name: "Superstore Sales Dataset",
        dataset_source_url: "https://www.kaggle.com/datasets/vivek468/superstore-dataset-final",
        dataset_source_location: "opsight-raw/csv/Sample - Superstore.csv",
        dataset_path: "opsight-raw/csv/Sample - Superstore.csv",
        records_ingested: 3,
      },
    });

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_csv" } });

    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(await screen.findByText(/Dataset run triggered successfully/)).toBeInTheDocument();
    expect(screen.getByText(/Response/)).toBeInTheDocument();
    expect(screen.getByText("Dataset Execution")).toBeInTheDocument();
    expect(screen.getByText(/Dataset:/)).toBeInTheDocument();
    expect(screen.getByText(/Source:/)).toBeInTheDocument();
    expect(screen.getAllByText(/Source Name:/)).toHaveLength(2);
    expect(screen.getAllByText(/Source Location:/)).toHaveLength(2);
    expect(
      screen.getAllByText("https://www.kaggle.com/datasets/vivek468/superstore-dataset-final"),
    ).toHaveLength(2);
    expect(screen.getByText(/File:/)).toBeInTheDocument();
    expect(screen.getByText(/records_ingested/)).toBeInTheDocument();
    expect(triggerPipeline).toHaveBeenCalledWith(
      expect.objectContaining({
        target: expectedDefaultBaseUrl === "/api-local" ? "local" : "cloud",
        dataset_id: "sales_csv",
      }),
      expect.objectContaining({ baseUrl: expectedDefaultBaseUrl }),
    );
  });

  it("switches to local target when Local button is clicked", async () => {
    triggerPipeline.mockResolvedValue({
      ok: false,
      status: 0,
      error: "Network error",
      data: null,
    });

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_csv" } });

    fireEvent.click(screen.getByRole("button", { name: "Local" }));
    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(await screen.findByText(/Local API is unavailable/)).toBeInTheDocument();
    expect(triggerPipeline).toHaveBeenCalledWith(
      expect.objectContaining({ target: "local", dataset_id: "sales_csv" }),
      expect.objectContaining({ baseUrl: "/api-local" }),
    );
  });

  it("switches to cloud target when Cloud button is clicked", async () => {
    triggerPipeline.mockResolvedValue({
      ok: true,
      status: 200,
      error: null,
      data: { status: "processed" },
    });

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_csv" } });

    fireEvent.click(screen.getByRole("button", { name: "Cloud" }));
    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(await screen.findByText(/Dataset run triggered successfully on deployed API/)).toBeInTheDocument();
    expect(triggerPipeline).toHaveBeenCalledWith(
      expect.objectContaining({ target: "cloud", dataset_id: "sales_csv" }),
      expect.objectContaining({ baseUrl: "/api-cloud" }),
    );
  });

  it("triggers pipeline for SQL dataset", async () => {
    startSqlServer.mockResolvedValue({
      ok: true,
      status: 200,
      error: null,
      data: { status: "ready", message: "SQL Server is ready" },
    });
    triggerPipeline.mockResolvedValue({
      ok: true,
      status: 200,
      error: null,
      data: {
        status: "processed",
        dataset_id: "sales_sql",
        dataset_source_type: "sql",
        dataset_schema: "dbo",
        dataset_table: "Orders",
        records_ingested: 10,
      },
    });

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });
    expect(screen.getByRole("button", { name: "Run" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Start SQL Server" }));

    expect(await screen.findByText("SQL Server is ready")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(await screen.findByText(/Dataset run triggered successfully/)).toBeInTheDocument();
    expect(startSqlServer).toHaveBeenCalledWith(
      expect.objectContaining({ baseUrl: expectedDefaultBaseUrl }),
    );
    expect(triggerPipeline).toHaveBeenCalledWith(
      expect.objectContaining({
        target: expectedDefaultBaseUrl === "/api-local" ? "local" : "cloud",
        dataset_id: "sales_sql",
      }),
      expect.objectContaining({ baseUrl: expectedDefaultBaseUrl }),
    );
  });

  it("keeps SQL Run disabled when SQL startup fails and shows backend error", async () => {
    startSqlServer.mockResolvedValue({
      ok: false,
      status: 500,
      error: "SQL warm-up failed",
      data: null,
    });

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });
    expect(screen.getByRole("button", { name: "Run" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Start SQL Server" }));

    expect(await screen.findByText("SQL warm-up failed")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run" })).toBeDisabled();
    expect(triggerPipeline).not.toHaveBeenCalled();
  });

  it("recovers from rejected SQL startup request without requiring dataset switch", async () => {
    startSqlServer.mockRejectedValue(new Error("Request timed out"));

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });
    fireEvent.click(screen.getByRole("button", { name: "Start SQL Server" }));

    expect(await screen.findByText("Request timed out")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start SQL Server" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Run" })).toBeDisabled();
  });

  it("shows SQL startup progress while waiting", async () => {
    let resolveStart;
    startSqlServer.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveStart = resolve;
        }),
    );

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });
    fireEvent.click(screen.getByRole("button", { name: "Start SQL Server" }));

    expect(screen.getByRole("button", { name: "Starting SQL Server..." })).toBeDisabled();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.getByText(/SQL startup in progress/)).toBeInTheDocument();

    resolveStart({
      ok: true,
      status: 200,
      error: null,
      data: { ready: true, message: "SQL Server is ready" },
    });

    expect(await screen.findByText("SQL Server is ready")).toBeInTheDocument();
  });

  it("does not show SQL start button for non-SQL datasets and allows Run as before", async () => {
    triggerPipeline.mockResolvedValue({
      ok: true,
      status: 200,
      error: null,
      data: { status: "processed" },
    });

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_csv" } });

    expect(screen.queryByRole("button", { name: "Start SQL Server" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    expect(await screen.findByText(/Dataset run triggered successfully/)).toBeInTheDocument();
  });

  it("resets SQL readiness state when switching away from SQL dataset", async () => {
    startSqlServer.mockResolvedValue({
      ok: true,
      status: 200,
      error: null,
      data: { status: "ready", message: "SQL Server is ready" },
    });

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });
    fireEvent.click(screen.getByRole("button", { name: "Start SQL Server" }));
    expect(await screen.findByText("SQL Server is ready")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_csv" } });
    expect(screen.queryByRole("button", { name: "Start SQL Server" })).not.toBeInTheDocument();
    expect(screen.queryByText("SQL Server is ready")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });
    expect(screen.getByRole("button", { name: "Run" })).toBeDisabled();
  });

  it("does not reset SQL readiness when the same dataset value is reselected", async () => {
    startSqlServer.mockResolvedValue({
      ok: true,
      status: 200,
      error: null,
      data: { status: "ready", message: "SQL Server is ready" },
    });

    render(<DatasetTab />);

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });
    fireEvent.click(screen.getByRole("button", { name: "Start SQL Server" }));

    expect(await screen.findByText("SQL Server is ready")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();

    fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_sql" } });

    expect(screen.getByText("SQL Server is ready")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();
  });
});


it("invalidates analysis at run start and tags completion with the same run version", async () => {
  let finish;
  triggerPipeline.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  const onPipelineStart = vi.fn(() => 42);
  const onPipelineComplete = vi.fn();
  const onAction = vi.fn();
  render(<DatasetTab onPipelineStart={onPipelineStart} onPipelineComplete={onPipelineComplete} onAction={onAction} />);
  fireEvent.change(screen.getByLabelText("Dataset"), { target: { value: "sales_csv" } });
  fireEvent.click(screen.getByRole("button", { name: "Run" }));
  expect(onPipelineStart).toHaveBeenCalledWith("sales_csv");
  expect(screen.getByLabelText("Dataset")).toBeDisabled();
  finish({ ok: true, data: { records_ingested: 3 } });
  await screen.findByText(/Dataset run triggered successfully/);
  expect(onPipelineComplete).toHaveBeenCalledWith({ records_ingested: 3 }, 42);
  expect(onAction).toHaveBeenCalledWith(42);
});


it("restores the session's active dataset on remount without resetting state", () => {
  const onDatasetChange = vi.fn();
  const { unmount } = render(<DatasetTab activeDatasetId="sales_csv" onDatasetChange={onDatasetChange} />);
  expect(screen.getByLabelText("Dataset")).toHaveValue("sales_csv");
  expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();
  unmount();
  render(<DatasetTab activeDatasetId="sales_csv" onDatasetChange={onDatasetChange} />);
  expect(screen.getByLabelText("Dataset")).toHaveValue("sales_csv");
  expect(onDatasetChange).not.toHaveBeenCalled();
});
