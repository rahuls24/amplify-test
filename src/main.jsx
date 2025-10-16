import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Amplify } from 'aws-amplify';
import { DataStore } from '@aws-amplify/datastore';
import amplifyOutputs from './amplifyconfiguration.json';
import './index.css';
import App from './App.jsx';

// Configure Amplify with Lambda auth headers
Amplify.configure({
	...amplifyOutputs,
	API: {
		GraphQL: {
			headers: async () => {
				const token =
					localStorage.getItem('appsyncAuthToken') ||
					'custom-authorized';
				return {
					Authorization: token,
				};
			},
		},
	},
});

// Configure DataStore with functionAuthProvider for Lambda authorization
DataStore.configure({
	authProviders: {
		functionAuthProvider: async () => {
			const token =
				localStorage.getItem('appsyncAuthToken') || 'custom-authorized';
			return { token: token };
		},
	},
});
createRoot(document.getElementById('root')).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
