# Optional Ask Opsight plan

This is a final optional milestone, provisionally V2.1, after modularization and the updated UI. It does not gate V2.0. This document records planned functionality; it does not claim RAG or LLM chat is already implemented.

## Purpose

Let users ask questions about their supported data, use installed analysis capabilities and identify modules appropriate to their business goals. The chat adapts to the dataset and configured terminology rather than assuming an industry.

## Indexing and retrieval

An indexing component prepares searchable representations of approved data and maintains dataset/version and source references. The LLM uses the context returned by retrieval; it does not itself serve as the index store.

Use semantic retrieval for relevant context where appropriate. Use exact data operations for filtering, counts, totals and aggregations. A set of nearest embedding matches must not be presented as a complete numerical query over a dataset.

Define how indexes are built, refreshed or invalidated when source data changes or is removed. Preserve provenance and make stale, incomplete or unavailable context explicit. Choose an embedding/index/provider implementation during its issue, without imposing that dependency on the base application.

## Grounded answers

The chat uses registered, available retrieval/analysis functions and the loaded dataset context. Its initial tool scope is read-only questions and analysis. Answers link to supporting records/results and identify insufficient evidence or unavailable required modules. Manual retrieval continues to work independently.

Provider configuration and credentials stay outside the core implementation. Missing provider configuration or optional dependencies must not prevent the base application from starting.

## Module recommendations

Use the installed-capability registry plus a catalog of supported modules. Each recommendation explains:

- What the module adds and why it fits the user's goal.
- Which fields/data/other capabilities it needs.
- Whether the current dataset satisfies those requirements.
- Whether the module is installed, available to install, or only proposed/requires development.

Do not invent supported package names or treat arbitrary Python libraries as compatible Opsight modules. Recommendations are separate from installation actions.

## Preliminary work

- [Indexing, retrieval and exact queries #314](https://github.com/SalvatoreJAmico/opsight/issues/314)
- [Grounded LLM execution #315](https://github.com/SalvatoreJAmico/opsight/issues/315)
- [Chat interface #316](https://github.com/SalvatoreJAmico/opsight/issues/316)
- [Module recommendations #317](https://github.com/SalvatoreJAmico/opsight/issues/317)

Evaluate source attribution, retrieval relevance, exact numerical outputs, changed-data handling, missing prerequisites and provider failures using small representative datasets. Keep provider-free checks available and label real-provider integration checks explicitly.
