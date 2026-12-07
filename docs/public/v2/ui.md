# V2 UI plan

The React update is required V2 work. UI definitions are designed with the contracts in M1; implementation can proceed once those contracts and capability APIs are available.

## Base experience

Provide business-neutral source/dataset selection, mapping context, validation findings, records, filtering and bounded manual retrieval. Use actual dataset field names and configured business terminology. The base must be useful with no charts, ML or chat installed.

The UI should preserve useful context across data workflows and provide readable responsive layouts, accessible controls, loading states, empty states and actionable errors.

## Plug-in integration

The host reads registered capability metadata instead of maintaining a hard-coded tab for every algorithm. A manifest supplies stable capability IDs, display labels, supported settings/input schemas, output types and dataset requirements.

Standard host controls can render supported forms, record tables, text, metrics and optional chart results. A chart renderer does not imply a base chart-generation feature. Fully custom screens need a frontend extension implemented and built through a documented compatibility path.

Installing/removing a compatible library takes effect after a backend restart and refreshed capability discovery. The host must update navigation and avoid stale controls/results for removed capabilities.

## Availability

| State | User-facing behavior |
|---|---|
| Ready | Show the feature and its usable controls |
| Missing input/data requirements | Explain the needed fields/rows/context |
| Optional package absent | Omit its functional controls; optionally describe it in the supported-module catalog |
| Disabled or missing dependency | Show a clear availability reason in module information |
| Incompatible metadata/version | Do not render unusable controls; report compatibility requirements |
| Failed initialization/execution | Show the relevant error/status while independent functions remain usable |

Keep installed versions and technical diagnostics in module information/settings where they help users resolve a problem. Do not clutter ordinary data workflows with packaging internals.

## Tracked work

- [Base data interface #308](https://github.com/SalvatoreJAmico/opsight/issues/308)
- [Automatic plug-in controls #309](https://github.com/SalvatoreJAmico/opsight/issues/309)
- [Module availability and requirements #310](https://github.com/SalvatoreJAmico/opsight/issues/310)

Manual data access remains independent if optional charting, analysis or chat is removed.
