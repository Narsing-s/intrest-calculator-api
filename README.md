# Interest Calculator Pro

A mobile-first financial planning application with three interchangeable API implementations: MuleSoft on Anypoint, an independent Spring Boot service, and native Vercel Functions.

## Deployments

- **Vercel (independent API + web app):** Native Node.js serverless functions. No Anypoint or Render runtime is required.
- **MuleSoft:** Original Mule application and Anypoint deployment workflow remain in the repository.
- **Spring Boot:** Independent Java 17 implementation in `spring-boot-api/`, retained for portable Java hosting and local use.

## Vercel API

- `GET /api/health`
- `POST /api/simple-interest` — `{"principal":10000,"rate":5,"time":2}`
- `POST /api/compound-interest` — `{"principal":10000,"rate":5,"time":2,"frequency":1}`

The compound endpoint also accepts `n` as a frequency alias. Response field names and validation error structure are compatible with the Spring Boot implementation. The web UI calls the same relative `/api/*` paths, so it uses the Vercel Functions automatically when deployed there.

## Vercel deployment

The repository includes `vercel.json` with `public/` as the static output directory and Mumbai (`bom1`) as the function region.

1. Import `Narsing-s/intrest-calculator-api` into Vercel.
2. Use repository root as the project root directory.
3. Keep the production branch as `main`.
4. Deploy. No Anypoint, Render, or Spring Boot environment variables are needed for the Vercel API.

Every push to `main` can trigger a Vercel deployment through Git integration.

## Existing features retained

- English, Hindi and Telugu UI labels
- Dark/light theme, voice input/output and PWA installation
- Loan EMI estimator with yearly repayment schedule
- Monthly investment/SIP-style projection
- FD and RD-style projections with selectable compounding frequency
- Side-by-side compound-growth comparison
- Growth chart, calculation history, CSV export and print-to-PDF
- History remains in this browser's local storage; no account or cloud sync is used

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3000. The Express development server proxies calculations to MuleSoft by default; configure `SIMPLE_API` and `COMPOUND_API` to select other upstream APIs.

## Test

```bash
npm test
```

## Spring Boot

See [SPRING_BOOT_MIGRATION.md](SPRING_BOOT_MIGRATION.md) and `spring-boot-api/README.md` for local build, tests and Docker instructions. This Java application is separate from the Vercel Functions; Vercel runs the equivalent Node.js endpoints.

## Notes

Advanced planning tools are illustrative estimates calculated in the browser. SIP projections assume monthly contributions at a constant monthly rate; RD uses a simplified monthly recurring-deposit model; FD uses periodic compounding. Actual financial products may use different conventions, taxes, fees, penalties and eligibility rules. This app is not financial advice.

Calculation history is stored only in the current browser/device. CSV exports contain the current projection or saved history. Print / Save PDF uses the browser's native print dialog.
