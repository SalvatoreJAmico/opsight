# Opsight V2

V2 plans a universal data pipeline adaptable to any business, delivered through independent Python libraries and an updated React interface. Business-specific terminology, mappings, rules and workflows belong in configuration or plug-ins.

These documents describe target behavior and preliminary work, not capabilities already implemented by this documentation commit. The current implementation remains described by the repository's [main README](../../../README.md).

## Documents

- [Requirements](requirements.md): product principles and scope.
- [Architecture](architecture.md): package boundaries, discovery, contracts and failure handling.
- [UI plan](ui.md): data-only base, automatic feature controls and availability states.
- [Roadmap and issue index](roadmap.md): milestone structure, dependencies and preliminary issues.
- [Optional chat and module recommendations](chat.md): indexing, retrieval, grounded answers and supported-module suggestions.

## Release scope

| Scope | Target |
|---|---|
| V2.0 | Modularize existing functionality, deliver the data-only base, update React, preserve existing optional analytics and verify installation combinations |
| Final optional milestone, provisionally V2.1 | Add Ask Opsight indexing/retrieval, LLM chat and module recommendations after the base architecture is proven |

Chat does not gate the V2.0 modularization/UI release. Exact package boundaries, interface details and optional-chat release timing are refined in the linked issues.

## Base installation

The base bundles separate ingestion, normalization, validation and storage libraries, plus manual data retrieval and a basic data interface. It requires no charting, anomaly model, predictor, embedding index or LLM provider.

Charting, anomaly detection, prediction and future chat remain optional. Installing a compatible plug-in and restarting Opsight registers its capabilities and supported UI controls. Removal disables those capabilities and any actions that require their outputs; independent functionality remains available.
