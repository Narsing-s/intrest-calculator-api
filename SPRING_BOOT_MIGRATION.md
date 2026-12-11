# Independent Spring Boot API

The existing MuleSoft API remains in the repository root and its Anypoint deployment workflow is unchanged. The independent Java implementation lives in `spring-boot-api/`.

## Matching endpoints

| Operation | Endpoint |
| --- | --- |
| Simple interest | `POST /api/simple-interest` |
| Compound interest | `POST /api/compound-interest` |
| Health | `GET /health` |

The Spring Boot implementation preserves the MuleSoft response field names and calculation formulas. It accepts `frequency` and the existing proxy's `n` alias for compound interest.

## Local verification

```bash
cd spring-boot-api
mvn clean verify
mvn spring-boot:run
```

Test with:

```bash
curl -X POST http://localhost:8080/api/simple-interest -H "Content-Type: application/json" -d '{"principal":10000,"rate":5,"time":2}'
curl -X POST http://localhost:8080/api/compound-interest -H "Content-Type: application/json" -d '{"principal":10000,"rate":5,"time":2,"frequency":1}'
```

## Deploy independently

A Render Blueprint is included at the repository root. In Render, create a new Blueprint instance from this repository and select the `render.yaml` service. The Docker build uses only the `spring-boot-api` folder. Render's free plan can spin down when idle; this is a cost-conscious fallback, not guaranteed always-on production hosting.

## Keep the existing web UI working after Anypoint expires

On the existing Node.js web service, set:

- `SPRING_BOOT_API_URL` = the Spring Boot service base URL, without a trailing slash.

The Node proxy will then forward both existing browser API paths to Spring Boot. Explicit `SIMPLE_API` or `COMPOUND_API` values take precedence if set. If `SPRING_BOOT_API_URL` is absent, the current MuleSoft CloudHub defaults remain unchanged.

## Separation

- Root `pom.xml`, Mule flows, RAML, Exchange publishing, and Anypoint deployment workflow are retained.
- Spring Boot has its own Maven project, tests, Dockerfile, CI workflow, and Render Blueprint.
- No Anypoint credentials are required to build or run the Spring Boot API.
