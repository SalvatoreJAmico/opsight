# V2 requirements

## Universal pipeline

The central requirement is a universal pipeline adaptable to any business. Sales, inventory, finance, payroll and other examples are use cases, not product boundaries. Universal applicability is the architectural goal; implemented connectors, formats and model requirements must still be documented accurately.

- Keep shared contracts, orchestration and UI terminology business-neutral.
- Configure business field mappings, terminology, validation rules and workflows.
- Declare feature-specific requirements instead of assuming every dataset has identifiers, timestamps, sales values or customer records.
- Preserve provenance and actual dataset field context through processing and retrieval.

## Independent libraries

Each major capability is separately installable and versioned, with declared dependencies and its own meaningful verification. Packages use public shared contracts instead of importing another capability's internal code. Readers, models and storage drivers register individually within capability libraries.

The small required foundation provides contracts and coordination. A default base installation bundles the separate data libraries. Packaging alone is insufficient: discovery, compatibility, availability and UI integration are explicit V2 work.

## Data-only base

The base supports ingesting, mapping, validating, storing, browsing, filtering and manually retrieving supported data. Charting, anomaly detection, prediction and LLM/RAG are optional features. A missing validation capability cannot be treated as successful validation; workflows promising validated data must declare that dependency.

## Plug-in behavior

- Discover compatible installed libraries at startup; live installation/hot reload is outside the initial requirement.
- Register capability inputs, outputs, settings, requirements and supported UI metadata.
- Remove absent plug-in functions and functional UI entries while preserving independent features.
- Clearly report dependent features unavailable when their required output/module/data is missing.
- Handle recoverable load and execution failures without bringing down unrelated capabilities.

## Updated UI

Update the React host for a business-neutral data-only base and plug-in-driven functionality. Standard forms and result views are generated from supported metadata. Fully custom screens require explicit frontend implementation; installing arbitrary Python code does not generate an arbitrary React screen.

## Optional chat

The planned chat can index/retrieve data, invoke available analysis capabilities, answer with supporting sources and suggest modules from business goals and dataset requirements. It remains optional and independent of manual retrieval. See the [chat plan](chat.md).

## Existing work

Existing issues, including preparation work #277-#284, retain their current bodies, status, labels, ownership and milestone assignments. The new V2 planning set references that work without taking it over or implementing cleanup.
