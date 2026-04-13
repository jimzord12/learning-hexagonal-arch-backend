Natural next steps:

- Add a second dedicated Drizzle repository integration test under infrastructure so the adapter itself is tested independently of HTTP.
- Add Testcontainers-based migration/bootstrap logic that uses Drizzle migrations instead of raw schema SQL.
- Add CI wiring so pnpm test:postgres runs in GitHub Actions when Docker service support is available.
