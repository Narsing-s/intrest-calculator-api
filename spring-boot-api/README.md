# Independent Spring Boot API

This is a standalone Java implementation of the same two API operations exposed by the MuleSoft application. It does not call Anypoint, CloudHub, Exchange, or the MuleSoft API.

## API contract

- `POST /api/simple-interest` — JSON: `{"principal":10000,"rate":5,"time":2}`
- `POST /api/compound-interest` — JSON: `{"principal":10000,"rate":5,"time":2,"frequency":1}`
- Compound frequency also accepts the legacy alias `n`.
- `GET /health` — service health.

Response property names match the MuleSoft API: `simpleInterest`, `compoundInterest`, `frequency`, and `totalAmount`.

Validation follows the existing Node proxy contract: principal > 0 and <= 1e12; rate 0..100; time > 0 and <= 100 years; compound frequency is an integer from 1..365.

## Run locally

From the repository root:

```bash
cd spring-boot-api
mvn test
mvn spring-boot:run
```

The API listens on port 8080 (or the `PORT` environment variable).

## Docker

From the repository root:

```bash
docker build -f spring-boot-api/Dockerfile -t interest-calculator-independent .
docker run --rm -p 8080:8080 interest-calculator-independent
```

## Independence and deployment

This service is separate from the root MuleSoft Maven project and can be built/deployed without Anypoint credentials. The repository's existing MuleSoft project and deployment workflow remain unchanged. The root Node.js UI can use this service by setting `SPRING_BOOT_API_URL` to its public base URL (no trailing slash), or by setting `SIMPLE_API` and `COMPOUND_API` individually.

A free hosting plan may sleep, have usage limits, or be reclaimed. Do not treat a free tier as an always-on production SLA. For continuous availability, choose a host/plan that explicitly guarantees uptime and capacity.
