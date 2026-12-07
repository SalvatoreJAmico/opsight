# Opsight documentation

[Return to the project README](../README.md).

## Public technical documentation

The `public/` directory contains reviewed, shareable technical documents. The repository root README remains the project landing page.

- [API reference](public/api/API_DOCUMENTATION.md)
- [Deployment and rollback runbook](public/deployment/deployment_runbook.md)
- [Dataset-aware charts](public/dataset-aware-charts.md)
- [Functional hardening notes](public/functional-hardening.md)
- [Startup readiness and diagnostics](public/STARTUP_READINESS.md)
- [V2 visualization backlog](public/opsight_2_0_data_visualization_issue_backlog.md)

## Code-local documentation

These references remain beside the code they describe. Some module contracts reflect earlier development phases; consult the implementation and tests for current behavior.

- [Runtime configuration](../configs/README.md)
- [React frontend](../modules/frontend/README.md)
- Ingestion: [brief](../modules/ingestion/module_brief.md) | [contract](../modules/ingestion/data_contract.md)
- Adapter: [brief](../modules/adapter/module_brief.md) | [contract](../modules/adapter/data_contract.md)
- Validation: [brief](../modules/validation/module_brief.md) | [contract](../modules/validation/data_contract.md)
- Persistence: [brief](../modules/persistence/module_brief.md) | [contract](../modules/persistence/data_contract.md)

## Private documentation policy

`docs/private/` is local-only and excluded from Git and Docker build contexts. Do not force-add it. Personal reference material, historical design work, internal audits, and development notebooks belong here until explicitly approved for release. Local archives are not a substitute for a secure backup.

Before publishing a document:

1. Review its text, examples, images, embedded metadata, and attachments for credentials, personal information, internal infrastructure details, or material that is not approved for redistribution.
2. Check that the document accurately identifies its scope, date, assumptions, and verification limits. Remove sensitive details or use safe placeholders.
3. Obtain owner approval for publication, then place the reviewed version in `docs/public/` and update the index and links.
4. Inspect the staged diff and confirm that no private files or secrets are included.

Moving a previously tracked document into private storage does not erase its prior Git history. This policy does not authorize history rewriting.
