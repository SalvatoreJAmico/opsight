"""Offline regressions for real schemas, format parity and unsuitable data."""
import os
os.environ.setdefault("APP_ENV", "dev")
os.environ.setdefault("CORS_ALLOWED_ORIGINS", "http://localhost:5173")
os.environ.setdefault("APP_VERSION", "test")
os.environ.setdefault("PORT", "8000")
os.environ.setdefault("UPLOAD_ACCESS_CODE", "test-access-code")
os.environ.setdefault("PERSISTENCE_MODE", "json")
os.environ.setdefault("STORAGE_PATH", "data/test-records.json")
os.environ.setdefault("LOG_LEVEL", "INFO")
os.environ.setdefault("ALLOW_LOCAL_FALLBACK", "true")
os.environ.setdefault("API_BASE_URL", "http://api-test.local:8000")
os.environ.setdefault("INPUT_SOURCE_PATH", "data/opsight_sample_sales.csv")
os.environ.setdefault("PIPELINE_SUMMARY_PATH", "reports/pipeline_run_summary.json")
import json
from unittest.mock import patch
import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from modules.adapter.adapter import adapt_records
import modules.api.app as api
from modules.api import session_state
from modules.api.chart_schema import schema_for

@pytest.fixture
def chart_client(tmp_path, monkeypatch):
    from types import SimpleNamespace
    path = tmp_path / 'records.json'
    monkeypatch.setattr(api, 'StorageConfig', lambda: SimpleNamespace(storage_path=str(path)))
    import modules.visualization.plots as plots
    monkeypatch.setattr(plots, 'PLOT_DIR', str(tmp_path / "data" / "static" / 'plots'))
    session_state.reset_session_state()
    def seed(frame, dataset='sales_sql'):
        records = adapt_records(frame)
        path.write_text(json.dumps(records, default=str))
        session_state.set_active_dataset(dataset)
        session_state.set_pipeline_status("completed")
    yield TestClient(api.app), seed
    session_state.reset_session_state()

def orders():
    return pd.DataFrame({'OrderID':[1,2,3], 'OrderDate':['2026-01-01','2026-01-02','2026-01-03'],
                         'Freight':[12.0,31.0,7.5], 'ShipCity':['Plano','York','Plano'],
                         'ShipRegion':[None,'IL',None]})

def test_northwind_all_chart_routes(chart_client):
    client, seed = chart_client
    seed(orders())
    overview = client.get('/charts/overview').json()
    assert overview['assignment_analysis']['target_variable'] == 'freight'
    assert overview['assignment_analysis']['target_options'] == ['freight']
    assert overview['missing_by_column']['shipregion'] == 2
    assert 'Sales' not in overview['fields']
    for chart in ['histogram','boxplot','bar-category','scatter','grouped-comparison','grouped-boxplot','time-line']:
        compare = 'Timestamp' if chart == 'time-line' else 'shipcity'
        result = client.get(f'/charts/{chart}', params={'target_variable':'freight','compare_variable':compare})
        assert result.status_code == 200, result.text
        assert result.json()['image'].endswith('.png')
    assert client.get('/charts/histogram',params={'target_variable':'Sales'}).status_code == 422

@pytest.mark.parametrize('fmt',['csv','json','parquet','xlsx','sql'])
def test_equivalent_supported_format_schemas(chart_client,tmp_path,fmt):
    client, seed = chart_client
    frame = orders()
    path = tmp_path / ('source.'+fmt)
    if fmt=='csv': frame.to_csv(path,index=False); loaded=pd.read_csv(path)
    elif fmt=='json': frame.to_json(path,orient='records'); loaded=pd.read_json(path)
    elif fmt=='parquet': frame.to_parquet(path,index=False); loaded=pd.read_parquet(path)
    elif fmt=='xlsx': frame.to_excel(path,index=False); loaded=pd.read_excel(path)
    else:
        # SQL transport remains mocked: no database or credentials required.
        from modules.ingestion.ingestion import _load_from_sql
        with patch('sqlalchemy.create_engine') as engine, patch('pandas.read_sql_query',return_value=frame):
            loaded=_load_from_sql('Northwind','dbo','Orders','sqlite://')
    seed(loaded)
    summary=client.get('/charts/overview')
    assert summary.status_code==200
    assert summary.json()['assignment_analysis']['target_options']==['freight']
    assert client.get('/charts/histogram',params={'target_variable':'freight'}).status_code==200

def test_categorical_only_has_counts_not_numeric_charts(chart_client):
    client,seed=chart_client
    seed(orders().drop(columns='Freight'))
    body=client.get('/charts/overview').json()
    assert body['assignment_analysis']['target_options']==[]
    assert body['assignment_analysis']['target_variable'] is None
    assert client.get('/charts/bar-category',params={'compare_variable':'shipcity'}).status_code==200
    assert client.get('/charts/histogram',params={'target_variable':'shipcity'}).status_code==422

def test_dataset_switch_resets_variables():
    session_state.set_active_dataset('sales_csv')
    session_state.set_selected_variables('Sales',['Profit'])
    session_state.set_active_dataset('sales_sql')
    assert session_state.get_session_state()['selected_variables']=={'target':None,'compare':[]}

def test_unusable_numeric_and_no_overlap_fail_clearly(monkeypatch):
    client=TestClient(api.app)
    df=pd.DataFrame({'sales':[np.inf,np.nan],'profit':[1,2]})
    monkeypatch.setattr(api,'get_chart_dataframe',lambda:df.copy())
    response=client.get('/charts/histogram',params={'target_variable':'Sales'})
    assert response.status_code==422
    assert 'finite' in response.json()['detail']
    df=pd.DataFrame({'sales':[1,np.nan],'profit':[np.nan,2]})
    assert client.get('/charts/scatter').status_code==422

def test_empty_dataset(chart_client):
    client,seed=chart_client
    seed(orders().iloc[:0])
    assert client.get('/charts/overview').status_code==422
    assert client.get('/charts/histogram').status_code==422

def test_numeric_id_and_bool_not_suggested_as_measurement():
    fields,kinds=schema_for(pd.DataFrame({'entity_id':[1,2],'flag':[True,False],'value':[2.,4.]}))
    assert 'entity_id' not in fields
    assert kinds['flag']=='categorical'
    assert kinds['value']=='numeric'


def test_dirty_dates_remain_date_and_plot_valid_rows(chart_client):
    client, seed = chart_client
    frame = orders()
    frame.loc[1, 'OrderDate'] = 'not a date'
    seed(frame)
    overview = client.get('/charts/overview').json()
    assert overview['field_types']['Timestamp'] == 'date'
    assert overview['date_summary'][0]['count'] == 2
    assert overview['date_summary'][0]['missing'] == 0
    assert overview['date_summary'][0]['invalid'] == 1
    assert overview['invalid_dates_by_column']['Timestamp'] == 1
    assert overview['missing_by_column']['Timestamp'] == 0
    response = client.get('/charts/time-line', params={'target_variable':'freight','compare_variable':'Timestamp'})
    assert response.status_code == 200, response.text


def test_categorical_sales_is_not_a_numeric_target(chart_client):
    client, seed = chart_client
    frame = orders().rename(columns={'ShipCity':'Sales'})
    seed(frame)
    response = client.get('/charts/overview')
    assert response.status_code == 200, response.text
    body = response.json()
    assert body['assignment_analysis']['target_variable'] == 'freight'
    assert 'Sales' not in body['assignment_analysis']['target_options']
    assert body['field_types']['Sales'] == 'categorical'
    assert 'mean' not in body


@pytest.mark.parametrize('status', ['not_run', 'running', 'failed'])
def test_unprocessed_dataset_cannot_display_previous_records(chart_client, status):
    client, seed = chart_client
    seed(orders(), 'sales_sql')
    session_state.set_active_dataset('sales_csv')
    session_state.set_pipeline_status(status)
    for route in ['overview','histogram','boxplot','scatter','bar-category','grouped-comparison','grouped-boxplot','time-line']:
        result = client.get('/charts/' + route, params={'target_variable':'freight','compare_variable':'shipcity'})
        assert result.status_code == 422, (route,result.text)
        assert 'completed processing' in result.json()['detail']


def test_invalid_chart_color_is_validation_error(chart_client):
    client, seed = chart_client
    seed(orders())
    response = client.get('/charts/histogram', params={'color_theme': 'definitely-not-a-color'})
    assert response.status_code == 422
    assert 'valid chart color' in response.json()['detail']


def test_no_numeric_column_explains_unsupported_distribution(chart_client):
    client, seed = chart_client
    seed(orders().drop(columns='Freight'))
    response = client.get('/charts/histogram')
    assert response.status_code == 422
    assert 'No usable numeric column' in response.json()['detail']


@pytest.mark.parametrize("comparison", ["Profit", "Order Date"])
def test_superstore_size_high_cardinality_grouped_boxplot_is_bounded(chart_client, comparison):
    client, seed = chart_client
    n = 9994
    frame = pd.DataFrame({"id": range(n), "order_date": pd.date_range("2000-01-01", periods=n).astype(str),
                          "sales": np.arange(n, dtype=float), "profit": np.arange(n, dtype=float) / 10,
                          "category": np.resize(["Furniture", "Technology", "Office Supplies"], n)})
    seed(frame, "sales_csv")
    with patch("modules.visualization.plots.plt.subplots") as render:
        response = client.get("/charts/grouped-boxplot", params={"target_variable":"Sales", "compare_variable":comparison})
        assert response.status_code == 422, response.text
        assert "distinct groups" in response.json()["detail"]
        render.assert_not_called()
    assert client.get("/health").status_code == 200
    assert client.get("/session/state").json()["pipeline_status"] == "completed"
    assert client.get("/charts/grouped-boxplot", params={"target_variable":"Sales", "compare_variable":"Category"}).status_code == 200


def test_busy_renderer_returns_retryable_error_and_recovers(chart_client):
    from modules.visualization.plots import _RENDER_LOCK
    client, seed = chart_client
    seed(orders())
    with _RENDER_LOCK:
        response = client.get("/charts/histogram", params={"target_variable":"freight"})
        assert response.status_code == 503
        assert response.headers["retry-after"] == "1"
        assert "rendering" in response.json()["detail"]
        assert client.get("/health").status_code == 200
    assert client.get("/charts/histogram", params={"target_variable":"freight"}).status_code == 200


def test_guided_scatter_outputs_do_not_overwrite_each_other(chart_client):
    client, seed = chart_client
    seed(orders().assign(Tax=[1.,2.,3.]))
    a = client.get("/charts/scatter", params={"target_variable":"freight", "compare_variable":"tax"}).json()["image"]
    b = client.get("/charts/scatter", params={"target_variable":"freight", "compare_variable":"shipcity"}).json()["image"]
    assert a != b


def test_chart_title_subtitle_do_not_overlap():
    from modules.visualization.plots import plt, _apply_common_enhancements, _finish_layout
    fig, ax = plt.subplots(figsize=(5,3))
    try:
        settings = _apply_common_enhancements(fig, ax, default_title="Title", default_x_label="X", default_y_label="Y", enhancements={"subtitle":"Subtitle"})
        _finish_layout(fig, settings)
        fig.canvas.draw()
        title, subtitle = fig.texts[:2]
        assert title.get_window_extent().y0 > subtitle.get_window_extent().y1
        assert subtitle.get_window_extent().y0 > ax.get_window_extent().y1
    finally:
        plt.close(fig)


def test_audit_distinguishes_invalid_non_null_dates(chart_client, monkeypatch):
    client, seed = chart_client
    frame = orders()
    frame.loc[1, 'OrderDate'] = 'not a date'
    seed(frame)
    session_state.set_dataset_source_metadata({"dataset_id":"sales_sql", "source_type":"sql", "source_location":"sql://Northwind/dbo/Orders"})
    monkeypatch.setattr(api, "ingest_data", lambda **kwargs: frame)
    result = client.get("/cleaning/audit")
    assert result.status_code == 200, result.text
    body = result.json()
    assert body["invalid_dates_by_column"]["after"]["timestamp"] == 1
    assert body["missing_by_column"]["after"]["timestamp"] == 0
    assert body["invalid_rows_removed"]["count"] == 0
