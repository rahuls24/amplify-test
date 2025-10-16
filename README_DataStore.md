# Amplify DataStore Todo App

This app uses AWS Amplify DataStore with a simple Todo CRUD UI.

-   Models: `src/models` (includes `Todo`)
-   Amplify config: `src/amplifyconfiguration.json`
-   App initialization: `src/main.jsx`
-   UI: `src/App.jsx`

## Requirements

-   Node.js 20.19+ or 22.12+
-   pnpm 8+

## Run locally

```sh
pnpm install
pnpm dev
```

Open http://localhost:5173

If you see a Node version warning, upgrade Node to 20.19+ or 22.12+.

## Notes

-   **Sync enabled by default**: Uses the sample Lambda authorizer token `'custom-authorized'`.
-   DataStore syncs to the AppSync endpoint configured in `src/amplifyconfiguration.json`.
-   This project uses `AWS_LAMBDA` auth for AppSync with a sample Lambda authorizer.
-   The Lambda authorizer (`amplify/#current-cloud-backend/function/graphQlLambdaAuthorizerd523d1aa/src/index.js`) currently accepts `authorizationToken === 'custom-authorized'`.
-   **For production**: Update the Lambda authorizer to implement proper authentication (JWT, API keys, etc.).
-   To clear the local cache during development, call `DataStore.clear()` in code or clear IndexedDB (`amplify-datastore`) via browser devtools.
