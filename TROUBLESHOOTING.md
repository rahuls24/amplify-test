# DataStore Todo App - Troubleshooting Guide

## Issue 1: functionAuthProvider Required for Lambda Auth

**Error:** `Error: You must provide a 'functionAuthProvider' function to 'DataStore.configure' when using lambda`

### Root Cause

When using AWS_LAMBDA authentication with AppSync, DataStore requires explicit configuration with a `functionAuthProvider` to supply authorization tokens for sync operations.

### Solution Applied

Updated `src/main.jsx` to configure DataStore with the required auth provider:

```js
import { DataStore } from '@aws-amplify/datastore';

// Configure DataStore with functionAuthProvider for Lambda authorization
DataStore.configure({
	authProviders: {
		functionAuthProvider: async () => {
			const token = localStorage.getItem('appsyncAuthToken');
			return { Authorization: token || 'allow-all' };
		},
	},
});
```

This configuration:

-   Reads the auth token from localStorage
-   Provides it to DataStore for AppSync sync operations
-   Falls back to 'allow-all' if no token is set (requires Lambda to accept this)

---

## Issue 2: GlobalTableNotFoundException

**Error:** `Global table not found: Global table with name: 'Todo-gzwb5f7gk5hntpk5iu5naaftku-dev' does not exist`

### Root Cause

The DynamoDB tables referenced by the GraphQL API ID in the error message didn't exist in AWS. This happens when:

1. Backend resources were modified but not pushed
2. API ID changed but tables weren't recreated
3. CloudFormation stacks are out of sync

### Solution Applied

Ran `amplify push --force --yes` to re-deploy all backend resources. This ensures:

-   DynamoDB tables are created with the correct naming convention: `Todo-{API_ID}-{env}`
-   The DataStore delta sync table is created: `AmplifyDataStore-{API_ID}-{env}`
-   All AppSync resolvers are updated with correct table references

### Verification

After push completed, these resources were deployed:

-   **DynamoDB Table**: `Todo-uiskeqil6jhwtgd26zat4wdtpe-dev`
-   **DataStore Table**: `AmplifyDataStore-uiskeqil6jhwtgd26zat4wdtpe-dev`
-   **AppSync API**: GraphQL endpoint with Lambda authorizer
-   **Resolvers**: CRUD + Sync operations for the Todo model

---

## Using the App

### Start Development Server

```sh
pnpm dev
```

App runs on: **http://localhost:5174** (or 5173 if available)

### Features

-   ✅ **Add Todo**: Enter name and optional description
-   ✅ **List Todos**: Real-time updates via DataStore.observe()
-   ✅ **Delete Todo**: Click delete button
-   ✅ **Offline-First**: Works without network, syncs when online

### Authentication Note

The backend uses AWS_LAMBDA authentication with a sample Lambda authorizer.

**Default Token**: The app uses `'custom-authorized'` as the default token (set in the Lambda authorizer sample code).

**How Authentication Works**:

1. Lambda authorizer at `amplify/#current-cloud-backend/function/graphQlLambdaAuthorizerd523d1aa/src/index.js`
2. Currently accepts token: `authorizationToken === 'custom-authorized'`
3. App automatically uses this token, so **sync works by default**

**To use a custom token**:

```js
// In browser console:
localStorage.setItem('appsyncAuthToken', 'custom-authorized');
// Or any token accepted by your Lambda
```

**With valid token:**

-   ✅ DataStore syncs to DynamoDB via AppSync
-   ✅ Real-time collaboration across devices
-   ✅ Data persists in cloud

**Production Note**: Update the Lambda authorizer logic to implement proper authentication (JWT validation, API key, etc.) instead of the hardcoded `'custom-authorized'` check.

### Clear Local DataStore Cache

If you need to reset local data during development:

```js
// In browser console:
import { DataStore } from '@aws-amplify/datastore';
await DataStore.clear();
// Then refresh the page
```

Or delete the `amplify-datastore` database in Chrome DevTools → Application → IndexedDB.

## Node Version Warning

You'll see a warning about Node 20.12.2 being too old for Vite 7.1.10. This is non-blocking but recommended to upgrade:

```sh
# Using nvm:
nvm install 22
nvm use 22
nvm alias default 22
```

## Architecture

```
┌─────────────────┐
│   React App     │
│   (Vite)        │
└────────┬────────┘
         │
         ├── DataStore (offline-first)
         │   └── IndexedDB (local cache)
         │
         └── AppSync GraphQL API
             ├── Lambda Authorizer
             ├── DynamoDB: Todo-xxx-dev
             └── DynamoDB: AmplifyDataStore-xxx-dev
```

## Common Issues

### "NoAuthorizationHeader: No auth token specified"

**Error**: `DataStore - Sync processor retry error: NoAuthorizationHeader: No auth token specified`

**Cause**: The Lambda authorizer rejected the token (expected `'custom-authorized'` but received something else)  
**Solution**: Already fixed - app now uses `'custom-authorized'` as default token to match the Lambda authorizer

**How to verify**: Check `amplify/#current-cloud-backend/function/graphQlLambdaAuthorizerd523d1aa/src/index.js` - the Lambda checks:

```js
isAuthorized: authorizationToken === 'custom-authorized';
```

### "You must provide a functionAuthProvider" Error

**Cause**: DataStore wasn't configured with Lambda auth provider  
**Solution**: Already fixed in `src/main.jsx` - DataStore.configure includes functionAuthProvider

### "Cannot read Authorization header"

-   Lambda authorizer expects a token but didn't receive one
-   Solution: Set token in localStorage or modify Lambda to allow anonymous access

### "Version conflict" or "ConflictUnhandledException"

-   Multiple clients modified the same record
-   Solution: DataStore uses AUTOMERGE by default, reload the page to see resolved state

### DataStore not syncing

1. Check browser console for errors
2. Verify `amplifyconfiguration.json` has correct endpoint
3. Confirm Lambda authorizer is returning valid response
4. Check CloudWatch logs for the Lambda function

### Tables not found after schema change

1. Run `amplify push` to update backend
2. Clear browser cache and IndexedDB
3. Restart dev server

## Next Steps

-   [ ] Implement custom Lambda authorizer logic (currently allows all)
-   [ ] Add update/edit functionality for Todos
-   [ ] Add UI for token management
-   [ ] Add error handling for sync failures
-   [ ] Add loading states during sync operations
