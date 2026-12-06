# Test Automation Starter Kit

A TypeScript browser-testing starter built around Cucumber feature files and Playwright page objects.

## Checkout release gate

This example runs against a local checkout app with one item in stock. The gate checks the shopper's confirmation in Chromium and verifies inventory, payments, and persisted orders through the API. It uses no external test site or payment service.

| Release-blocking rule | What the test verifies |
| --- | --- |
| A successful checkout records one order | The shopper sees confirmation and the API returns exactly one order. |
| Sold-out inventory cannot create a second order | The API returns a conflict and the order count stays at one. |
| A declined payment cannot create an order or consume stock | The API declines the payment, the order list stays empty, and a subsequent approved checkout succeeds. |

**CI evidence.** [Passing baseline](https://github.com/Sureshprashanth/test-automation-starter-kit-UI/actions/runs/47708793358) · [Intentional regression caught](https://github.com/Sureshprashanth/test-automation-starter-kit-UI/actions/runs/47708820050). Both runs include a downloadable `checkout-test-report` HTML artifact under **Artifacts**. The regression run accepts a payment decline on purpose. The gate blocks it while the other two checks pass.

```sh
cd examples/checkout-gate
npm ci
npx playwright install chromium
npm test
npx playwright show-report
```

The [workflow](https://github.com/Sureshprashanth/test-automation-starter-kit-UI/actions/workflows/checkout-release-gate.yml) runs when the example or workflow changes. Run it manually with **Simulate a declined payment being accepted** enabled to reproduce the blocked release. Run it with the option cleared to verify the baseline. Locally, use `DEMO_DECLINE_REGRESSION=1 npm test` to reproduce the failure.

## Cucumber quick start

Use Node.js 22 and npm.

```sh
git clone https://github.com/Sureshprashanth/test-automation-starter-kit-UI.git
cd test-automation-starter-kit-UI
npm install
npx playwright install chromium
npm run pretest
npx cucumber-js --config=config/cucumber.js --dry-run
```

The dry run checks that feature steps resolve without launching the browser. To execute the suite, start the application under test and configure the local base URL in your environment. Then run `npm run test:ci`. It prepares the reporting files and preserves Cucumber’s exit status so a failed scenario can fail a CI job.

## Explore the code

- [Checkout example](examples/checkout-gate) contains the local app and the Playwright release checks.
- [Cucumber configuration](config/cucumber.js) sets feature paths, tag filters, workers, and reporting.
- [Feature files](src/test/features) and [step definitions](src/test/steps) connect Gherkin scenarios to the browser code.
- [Page objects](src/pages) encapsulate browser interactions.
- The configured Cucumber HTML report is `test-results/cucumber-report.html`.
