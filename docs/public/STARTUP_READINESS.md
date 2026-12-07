# Startup readiness and diagnostics

The landing screen gates the dashboard on actual service responses instead
of an estimated timer. The website loads first, then checks GET /health
for the expected status; it verifies GET /session/state can return a valid
pipeline state. Once the API responds, if SQL is configured, the existing
POST /sql/start operation wakes and probes the configured SQL connection
concurrently with the session check. The SQL operation is called at most
once per startup effect, not repeated on every health retry. The UI must
not substitute a different dataset or connection target.

Health and session requests have 10-second timeouts. After a failed check,
retry after three seconds for the first two minutes, then every 30 seconds.
The loading bar represents completed checks rather than elapsed time.
If SQL has not become ready after the existing bounded database wake-up
attempt, show a warning and allow file datasets to remain usable. SQL
requires a successful startup or subsequent existing SQL readiness check.
No frontend manual refresh is needed for the API.

Use the browser's stage and attempt count along with API-side request
logs to distinguish an API that hasn't answered from a session endpoint
that fails after /health succeeds, or a database wake-up delay. Public
diagnostics do not show raw exception details, database credentials, or
configuration values. The SQL startup is a real connection attempt and
may wake a serverless database; verify its cost impact and configured
connection in Azure before deploying. It does not ingest data.

## Verification
- Cold start: fail /health, then succeed; fail session state, then succeed.
- Warm start: immediate successful checks.
- SQL configured: session and SQL start run concurrently; dashboard waits
  for SQL result; successful SQL state is reused for the original target.
- SQL unavailable: file datasets remain usable; SQL remains guarded.
- Validate all five dataset identities against their actual sources after
  deployment, including Sales SQL (Northwind/dbo/Orders).
