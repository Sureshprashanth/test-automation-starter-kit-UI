# Test Automation Starter Kit

A TypeScript browser-testing starter built around Cucumber feature files and Playwright page objects.

## Quick start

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

- [Cucumber configuration](config/cucumber.js) sets feature paths, tag filters, workers, and reporting.
- [Feature files](src/test/features) and [step definitions](src/test/steps) connect Gherkin scenarios to the browser code.
- [Page objects](src/pages) encapsulate browser interactions.
- The configured HTML report is `test-results/cucumber-report.html`.
