# Interest Calculator Pro

A mobile-first financial planning application backed by MuleSoft APIs for Simple and Compound Interest, with additional local-first planning tools.

## Existing features retained
- MuleSoft-backed Simple Interest and Compound Interest API calls
- JSON response inspection
- English, Hindi and Telugu UI labels
- Dark/light theme, voice input/output and PWA installation
- Node.js proxy to avoid browser CORS issues

## Financial planning suite
- Loan EMI estimator with yearly repayment schedule
- Monthly investment/SIP-style projection
- FD and RD-style projections with selectable compounding frequency
- Side-by-side compound-growth comparison
- Growth chart, calculation history, CSV export and print-to-PDF
- History remains in this browser's local storage; no account or cloud sync is used

## Run locally
\`\`\`bash
npm install
npm start
\`\`\`
Open http://localhost:3000.

## Test
\`\`\`bash
npm test
\`\`\`

## MuleSoft configuration
Set \`SIMPLE_API\` and \`COMPOUND_API\` environment variables to override the default MuleSoft endpoints. The original endpoints and request shapes remain unchanged.

## Notes
Advanced planning tools are illustrative estimates calculated in the browser. SIP projections assume monthly contributions at a constant monthly rate; RD uses a simplified monthly recurring-deposit model; FD uses periodic compounding. Actual financial products may use different conventions, taxes, fees, penalties and eligibility rules. This app is not financial advice.

Calculation history is stored only in the current browser/device. CSV exports contain the current projection or saved history. Print / Save PDF uses the browser's native print dialog.
