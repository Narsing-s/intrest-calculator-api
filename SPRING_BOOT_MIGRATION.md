# Independent API implementations

The repository preserves the original MuleSoft application and adds two independent implementations:

- Native Vercel Functions in `api/` (Node.js) — deployable directly on Vercel.
- Spring Boot in `spring-boot-api/` (Java 17) — portable to a Java host or container platform.

## Common endpoints

| Operation | Endpoint |
| --- | --- |
| Health | `GET /api/health` on Vercel; `GET /health` on Spring Boot |
| Simple interest | `POST /api/simple-interest` |
| Compound interest | `POST /api/compound-interest` |

Both independent implementations return the same response field names as the MuleSoft API and support `frequency` plus the legacy `n` alias for compound interest.

## Deploy to Vercel

The repository root contains `vercel.json`, `api/` serverless handlers, and `public/` static web assets.

1. Import `Narsing-s/intrest-calculator-api` into the Vercel team.
2. Set Root Directory to the repository root.
3. Deploy the `main` branch.
4. Verify `GET /api/health` and both POST calculation endpoints.

The Vercel implementation does not call Anypoint, Exchange, CloudHub, Render, or the Spring Boot service. It calculates directly in Vercel Functions. No Anypoint credentials or environment variables are needed.

## Run Spring Boot locally

```bash
cd spring-boot-api
mvn clean verify
mvn spring-boot:run
```

The Spring Boot server listens on port 8080 by default.

## Separation

- Root `pom.xml`, Mule flows, RAML, Exchange publishing, and Anypoint deployment workflow are retained.
- Spring Boot has its own Maven project, tests and Dockerfile.
- Vercel has its own Node.js Functions, shared calculation module and endpoint tests.
- The Express `server.js` remains available for local development and its current upstream proxy behavior is preserved.
- `render.yaml` is retained as an optional legacy Render Blueprint; it is not used by Vercel.
