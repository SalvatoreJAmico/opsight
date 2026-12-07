# V2 roadmap and preliminary issues

## Scope and status

V2.0 modularizes existing capabilities and updates React around a universal data pipeline. The base provides data handling and manual retrieval; charting, anomaly detection, prediction and future chat are optional. Ask Opsight is a final optional milestone, provisionally V2.1, and does not block V2.0.

The issues below are newly created planning work. Package names, contracts and exact effort estimates are refined during implementation. No arbitrary due dates or implementation-completion claims are assigned by this plan.

Eight GitHub milestones and 33 new planning issues are created: eight milestone trackers (#285-#292) and 25 implementation issues (#293-#317). Every new issue is assigned to its corresponding milestone. Existing issues are referenced only and retain their original metadata.

## Milestone structure

| Milestone | Outcome | Prerequisites | Tracking issue |
|---|---|---|---|
| [V2 M0 - Repository preparation and baseline](https://github.com/SalvatoreJAmico/opsight/milestone/18) | Reference the existing cleanup work without changing its issues. Establish the current application behavior and data baseline for the modular migration. | Existing preparation work | [#285](https://github.com/SalvatoreJAmico/opsight/issues/285) |
| [V2 M1 - Universal architecture and contracts](https://github.com/SalvatoreJAmico/opsight/milestone/19) | Define a business-neutral universal pipeline, independent Python package boundaries, shared data contracts, and the metadata that connects plug-in functions to the React UI. | M0 | [#286](https://github.com/SalvatoreJAmico/opsight/issues/286) |
| [V2 M2 - Plug-in runtime and discovery](https://github.com/SalvatoreJAmico/opsight/milestone/20) | Discover compatible installed libraries, resolve declared requirements, expose capabilities, and recover from missing or failed optional modules while keeping independent functionality available. | M1 | [#287](https://github.com/SalvatoreJAmico/opsight/issues/287) |
| [V2 M3 - Base data libraries and manual retrieval](https://github.com/SalvatoreJAmico/opsight/milestone/21) | Package ingestion, normalization, validation, persistence, and manual retrieval. The base installation is a usable business-neutral data tool with no charting, ML, or LLM requirement. | M1, M2 | [#288](https://github.com/SalvatoreJAmico/opsight/issues/288) |
| [V2 M4 - Existing analytics as optional libraries](https://github.com/SalvatoreJAmico/opsight/milestone/22) | Extract current anomaly detection, prediction, and visualization into independent libraries. Preserve existing algorithms and results; installation/removal controls available functions. | M2, M3 | [#289](https://github.com/SalvatoreJAmico/opsight/issues/289) |
| [V2 M5 - Updated React UI and plug-in controls](https://github.com/SalvatoreJAmico/opsight/milestone/23) | Update the UI with a data-only base workflow, business-neutral navigation, automatic controls for supported plug-in metadata, and clear feature availability and dependency states. | M1, M2, M3 | [#290](https://github.com/SalvatoreJAmico/opsight/issues/290) |
| [V2 M6 - Verification documentation and release](https://github.com/SalvatoreJAmico/opsight/milestone/24) | Verify clean base and optional installations, backward compatibility, local/container packaging and UI behavior. Publish installation and plug-in development guidance. Gate the V2.0 release independently of optional chat. | M3, M4, M5 | [#291](https://github.com/SalvatoreJAmico/opsight/issues/291) |
| [V2 optional - Ask Opsight chat and module recommendations](https://github.com/SalvatoreJAmico/opsight/milestone/25) | Final optional milestone, provisionally V2.1: indexed and exact data retrieval, grounded LLM chat, source references, and supported-module recommendations. Does not block the V2.0 modularization/UI release. | M6 | [#292](https://github.com/SalvatoreJAmico/opsight/issues/292) |

M5 UI design starts with M1 contracts; UI implementation can progress alongside optional-library extraction after its API/data prerequisites are ready. The numerical milestone order is not a requirement to leave UI design until the end.

## Existing preparation issues remain unchanged

Reference existing issues [#277](https://github.com/SalvatoreJAmico/opsight/issues/277), [#278](https://github.com/SalvatoreJAmico/opsight/issues/278), [#279](https://github.com/SalvatoreJAmico/opsight/issues/279), [#280](https://github.com/SalvatoreJAmico/opsight/issues/280), [#281](https://github.com/SalvatoreJAmico/opsight/issues/281), [#282](https://github.com/SalvatoreJAmico/opsight/issues/282), [#283](https://github.com/SalvatoreJAmico/opsight/issues/283), and [#284](https://github.com/SalvatoreJAmico/opsight/issues/284). Their current bodies, status, labels, assignees and milestone assignments are preserved. New trackers do not execute cleanup, authorize additional deletion, or change ownership of that work.

## Implementation issue index

### V2 M0 - Repository preparation and baseline

- [V2-001: Establish the application baseline for the modular migration](https://github.com/SalvatoreJAmico/opsight/issues/293)

### V2 M1 - Universal architecture and contracts

- [V2-002: Define business-neutral package boundaries and the migration map](https://github.com/SalvatoreJAmico/opsight/issues/294) — prerequisites: [#293](https://github.com/SalvatoreJAmico/opsight/issues/293)
- [V2-003: Define versioned dataset record result and plug-in contracts](https://github.com/SalvatoreJAmico/opsight/issues/295) — prerequisites: [#294](https://github.com/SalvatoreJAmico/opsight/issues/294)
- [V2-004: Specify plug-in manifests UI metadata and the supported-module catalog](https://github.com/SalvatoreJAmico/opsight/issues/296) — prerequisites: [#295](https://github.com/SalvatoreJAmico/opsight/issues/295)

### V2 M2 - Plug-in runtime and discovery

- [V2-005: Implement package discovery registration and compatibility checks](https://github.com/SalvatoreJAmico/opsight/issues/297) — prerequisites: [#295](https://github.com/SalvatoreJAmico/opsight/issues/295), [#296](https://github.com/SalvatoreJAmico/opsight/issues/296)
- [V2-006: Implement workflow execution dependency handling and module status](https://github.com/SalvatoreJAmico/opsight/issues/298) — prerequisites: [#297](https://github.com/SalvatoreJAmico/opsight/issues/297)
- [V2-007: Expose registered capabilities and execution through the API host](https://github.com/SalvatoreJAmico/opsight/issues/299) — prerequisites: [#297](https://github.com/SalvatoreJAmico/opsight/issues/297), [#298](https://github.com/SalvatoreJAmico/opsight/issues/298)

### V2 M3 - Base data libraries and manual retrieval

- [V2-008: Package existing ingestion readers as an independent library](https://github.com/SalvatoreJAmico/opsight/issues/300) — prerequisites: [#295](https://github.com/SalvatoreJAmico/opsight/issues/295), [#297](https://github.com/SalvatoreJAmico/opsight/issues/297)
- [V2-009: Package configurable normalization and field mapping](https://github.com/SalvatoreJAmico/opsight/issues/301) — prerequisites: [#295](https://github.com/SalvatoreJAmico/opsight/issues/295), [#297](https://github.com/SalvatoreJAmico/opsight/issues/297)
- [V2-010: Package configurable validation and quality reporting](https://github.com/SalvatoreJAmico/opsight/issues/302) — prerequisites: [#295](https://github.com/SalvatoreJAmico/opsight/issues/295), [#297](https://github.com/SalvatoreJAmico/opsight/issues/297)
- [V2-011: Package JSON and Parquet persistence and retrieval](https://github.com/SalvatoreJAmico/opsight/issues/303) — prerequisites: [#295](https://github.com/SalvatoreJAmico/opsight/issues/295), [#297](https://github.com/SalvatoreJAmico/opsight/issues/297)
- [V2-012: Provide base installation and manual record retrieval APIs](https://github.com/SalvatoreJAmico/opsight/issues/304) — prerequisites: [#299](https://github.com/SalvatoreJAmico/opsight/issues/299), [#300](https://github.com/SalvatoreJAmico/opsight/issues/300), [#301](https://github.com/SalvatoreJAmico/opsight/issues/301), [#302](https://github.com/SalvatoreJAmico/opsight/issues/302), [#303](https://github.com/SalvatoreJAmico/opsight/issues/303)

### V2 M4 - Existing analytics as optional libraries

- [V2-013: Extract anomaly methods scoring and evaluation into an optional library](https://github.com/SalvatoreJAmico/opsight/issues/305) — prerequisites: [#298](https://github.com/SalvatoreJAmico/opsight/issues/298), [#299](https://github.com/SalvatoreJAmico/opsight/issues/299), [#304](https://github.com/SalvatoreJAmico/opsight/issues/304)
- [V2-014: Extract prediction methods and evaluation into an optional library](https://github.com/SalvatoreJAmico/opsight/issues/306) — prerequisites: [#298](https://github.com/SalvatoreJAmico/opsight/issues/298), [#299](https://github.com/SalvatoreJAmico/opsight/issues/299), [#304](https://github.com/SalvatoreJAmico/opsight/issues/304)
- [V2-015: Extract chart generation into an optional visualization library](https://github.com/SalvatoreJAmico/opsight/issues/307) — prerequisites: [#298](https://github.com/SalvatoreJAmico/opsight/issues/298), [#299](https://github.com/SalvatoreJAmico/opsight/issues/299), [#304](https://github.com/SalvatoreJAmico/opsight/issues/304)

### V2 M5 - Updated React UI and plug-in controls

- [V2-016: Redesign the business-neutral base data interface](https://github.com/SalvatoreJAmico/opsight/issues/308) — prerequisites: [#296](https://github.com/SalvatoreJAmico/opsight/issues/296), [#299](https://github.com/SalvatoreJAmico/opsight/issues/299), [#304](https://github.com/SalvatoreJAmico/opsight/issues/304)
- [V2-017: Generate navigation controls and result views from plug-in metadata](https://github.com/SalvatoreJAmico/opsight/issues/309) — prerequisites: [#296](https://github.com/SalvatoreJAmico/opsight/issues/296), [#299](https://github.com/SalvatoreJAmico/opsight/issues/299), [#308](https://github.com/SalvatoreJAmico/opsight/issues/308)
- [V2-018: Show module availability requirements and diagnostics in the UI](https://github.com/SalvatoreJAmico/opsight/issues/310) — prerequisites: [#296](https://github.com/SalvatoreJAmico/opsight/issues/296), [#299](https://github.com/SalvatoreJAmico/opsight/issues/299), [#309](https://github.com/SalvatoreJAmico/opsight/issues/309)

### V2 M6 - Verification documentation and release

- [V2-019: Verify base and optional installation combinations in CI](https://github.com/SalvatoreJAmico/opsight/issues/311) — prerequisites: [#304](https://github.com/SalvatoreJAmico/opsight/issues/304), [#305](https://github.com/SalvatoreJAmico/opsight/issues/305), [#306](https://github.com/SalvatoreJAmico/opsight/issues/306), [#307](https://github.com/SalvatoreJAmico/opsight/issues/307), [#309](https://github.com/SalvatoreJAmico/opsight/issues/309), [#310](https://github.com/SalvatoreJAmico/opsight/issues/310)
- [V2-020: Verify configuration data upgrade and deployment packaging](https://github.com/SalvatoreJAmico/opsight/issues/312) — prerequisites: [#304](https://github.com/SalvatoreJAmico/opsight/issues/304), [#305](https://github.com/SalvatoreJAmico/opsight/issues/305), [#306](https://github.com/SalvatoreJAmico/opsight/issues/306), [#307](https://github.com/SalvatoreJAmico/opsight/issues/307), [#309](https://github.com/SalvatoreJAmico/opsight/issues/309)
- [V2-021: Publish module development installation and V2 release documentation](https://github.com/SalvatoreJAmico/opsight/issues/313) — prerequisites: [#311](https://github.com/SalvatoreJAmico/opsight/issues/311), [#312](https://github.com/SalvatoreJAmico/opsight/issues/312)

### V2 optional - Ask Opsight chat and module recommendations

- [V2-022: Build optional data indexing retrieval and exact-query capabilities](https://github.com/SalvatoreJAmico/opsight/issues/314) — prerequisites: [#295](https://github.com/SalvatoreJAmico/opsight/issues/295), [#304](https://github.com/SalvatoreJAmico/opsight/issues/304), [#311](https://github.com/SalvatoreJAmico/opsight/issues/311)
- [V2-023: Implement a grounded optional LLM chat execution library](https://github.com/SalvatoreJAmico/opsight/issues/315) — prerequisites: [#299](https://github.com/SalvatoreJAmico/opsight/issues/299), [#314](https://github.com/SalvatoreJAmico/opsight/issues/314)
- [V2-024: Add the optional Ask Opsight chat interface](https://github.com/SalvatoreJAmico/opsight/issues/316) — prerequisites: [#309](https://github.com/SalvatoreJAmico/opsight/issues/309), [#310](https://github.com/SalvatoreJAmico/opsight/issues/310), [#315](https://github.com/SalvatoreJAmico/opsight/issues/315)
- [V2-025: Recommend supported modules from business goals and dataset requirements](https://github.com/SalvatoreJAmico/opsight/issues/317) — prerequisites: [#296](https://github.com/SalvatoreJAmico/opsight/issues/296), [#310](https://github.com/SalvatoreJAmico/opsight/issues/310), [#315](https://github.com/SalvatoreJAmico/opsight/issues/315), [#316](https://github.com/SalvatoreJAmico/opsight/issues/316)

## Issue structure

Each issue states outcome, scope, prerequisite issues, acceptance criteria, verification and the universal/modular architecture constraints. A new tracker groups each milestone's implementation work. The existing opsight-2.0, status:planning, type and area labels identify the new work.

## V2.0 release acceptance

- A clean base installation can ingest, map, validate, persist and manually retrieve supported data with no plotting, anomaly, prediction or LLM requirement.
- Compatible installed plug-ins register their functions and supported UI controls on restart.
- Removing an optional library leaves independent functions usable and hides its functional UI.
- Missing upstream requirements disable dependent actions with a clear explanation.
- Existing supported algorithm outputs are preserved through extraction, and changes are documented explicitly.
- Data/configuration upgrade behavior and local/container packaging are verified.
- Documentation separates implemented support from universal design goals and optional future capabilities.
