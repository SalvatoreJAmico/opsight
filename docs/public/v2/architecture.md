# V2 architecture

## Package boundaries

The initial granularity is one installable library per major capability, with registered readers/models/drivers inside each. Names below are planning names, not claims that these distributions are already published.

| Package | Responsibility | Installation role |
|---|---|---|
| opsight-contracts | Dataset/record/result schemas, errors, provenance and plug-in interfaces | Foundation |
| opsight-core | Discovery, compatibility, dependency handling, orchestration, configuration and status | Foundation |
| opsight-ingestion | Existing file, URL, SQL and Azure source readers | Bundled in base |
| opsight-normalization | Configurable mapping into canonical records | Bundled in base |
| opsight-validation | Generic validation framework, configurable rules and quality findings | Bundled in base |
| opsight-storage | JSON/Parquet persistence and retrieval interfaces/drivers | Bundled in base |
| opsight-anomaly | Existing IQR, threshold, Z-score, Isolation Forest, K-Means, scoring and evaluation | Optional |
| opsight-prediction | Existing regression, moving average and prediction evaluation | Optional |
| opsight-visualization | Existing chart definitions and generation | Optional |
| opsight-search | Index lifecycle, relevant-context retrieval and exact-query integration | Future optional |
| opsight-llm | Provider adapter and grounded question/answer workflows | Future optional |

FastAPI and React are host applications. They consume registered capabilities and contracts. They must not require every optional algorithm or provider to import/start.

## Dependency direction

The contracts library has no dependency on the host framework or capability implementations. Capability libraries depend on shared contracts and declare their own implementation dependencies. The core discovers adapters through public interfaces; capability-to-capability requirements are expressed as declared inputs/capabilities rather than private imports.

Connector-specific dependencies should remain optional where practical. Installing a source/model library must not silently make unrelated charting, ML or LLM dependencies part of the data-only base.

## Contracts to define

[Issue #295](https://github.com/SalvatoreJAmico/opsight/issues/295) defines versioned contracts for datasets, records, requirements, validation findings, results and errors. Preserve compatibility for existing canonical records while reviewing which identifier/time fields are genuinely required for varied datasets. Algorithms declare minimum rows, value types, field roles and ordering/time requirements explicitly.

Results carry the capability/version, source dataset/version, actual fields used, status, findings and supporting provenance. Missing prerequisites are represented as unavailable states, not fabricated data or empty successful predictions.

## Discovery and lifecycle

Use Python package metadata/entry points for discovery; the entry-point group and interface version are specified in the runtime issues. See the [Python Packaging User Guide](https://packaging.python.org/en/latest/guides/creating-and-discovering-plugins/).

1. Install the chosen compatible libraries into the application environment.
2. Restart Opsight.
3. Discover manifests and validate IDs, contract versions and declared requirements.
4. Load eligible implementations and register their capabilities.
5. Expose capability/settings/result metadata through the API.
6. Let the React host render supported feature controls and result views.

On removal/restart, the capability leaves the functional registry and UI. A module-status view can still explain catalog entries or unavailable requirements. Hot installation and arbitrary runtime frontend loading are not initial requirements.

## Failure and dependency behavior

| Situation | Required behavior |
|---|---|
| Optional library absent | Core/base starts; its capability controls are absent |
| Plug-in fails initialization | Record diagnostics; continue loading independent plug-ins |
| Declared dependency/version incompatible | Mark capability unavailable with a reason |
| Data lacks required fields/rows | Explain unmet dataset requirements; do not run an invalid model |
| Capability fails execution | Return a structured error and preserve independent workflows |
| Required upstream output absent | Disable dependent actions and explain the dependency |

These are recoverable application-error requirements. Strong process isolation from arbitrary crashes/hangs is a separate architectural decision; ordinary in-process exception handling must not be described as complete isolation.

## Migration ownership

| Existing location | Target responsibility |
|---|---|
| modules/ingestion | Ingestion library and registered readers |
| modules/adapter | Normalization library |
| modules/validation | Validation library |
| modules/persistence | Storage library |
| modules/intelligence and modules/ml | Assign shared contracts, feature preparation, anomaly logic, prediction and evaluations to their actual owners; avoid duplicate intelligence/ML layers |
| modules/visualization | Optional visualization library |
| modules/api | Host discovery/execution and compatibility routes |
| modules/frontend | Updated React host and supported plug-in views |

Preserve existing algorithms/defaults/results during extraction. Existing defects requiring behavior changes should be documented separately. Preparation and legacy-UI retirement remain in their existing issues; this planning change does not execute or modify them.

## Completion example

With the anomaly library removed, base ingestion/validation/storage/manual retrieval still work. Prediction remains available if installed and its own prerequisites are met. Anomaly controls disappear, and features requiring anomaly results explain that the required capability is unavailable.
