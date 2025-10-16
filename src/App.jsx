import { useEffect, useMemo, useState } from 'react';
import { DataStore } from '@aws-amplify/datastore';
import { Todo } from './models';
import './App.css';

function App() {
	const [todos, setTodos] = useState([]);
	const [name, setName] = useState('');
	const [description, setDescription] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	// Load existing todos and subscribe to real-time changes
	useEffect(() => {
		let sub;
		(async () => {
			try {
				const items = await DataStore.query(Todo);
				setTodos(items);
				sub = DataStore.observe(Todo).subscribe(async () => {
					const updated = await DataStore.query(Todo);
					setTodos(updated);
				});
			} catch (e) {
				console.error(e);
				setError('Failed to load todos');
			}
		})();

		return () => sub && sub.unsubscribe();
	}, []);

	const canCreate = useMemo(() => name.trim().length > 0, [name]);

	async function addTodo(e) {
		e?.preventDefault();
		if (!canCreate || busy) return;
		setBusy(true);
		setError('');
		try {
			await DataStore.save(
				new Todo({
					name: name.trim(),
					description: description.trim() || undefined,
				}),
			);
			setName('');
			setDescription('');
		} catch (e) {
			console.error(e);
			setError('Failed to add todo');
		} finally {
			setBusy(false);
		}
	}

	async function removeTodo(id) {
		if (busy) return;
		setBusy(true);
		setError('');
		try {
			const model = await DataStore.query(Todo, id);
			if (model) await DataStore.delete(model);
		} catch (e) {
			console.error(e);
			setError('Failed to delete todo');
		} finally {
			setBusy(false);
		}
	}

	return (
		<div
			className='App'
			style={{ maxWidth: 560, margin: '2rem auto', padding: '0 1rem' }}
		>
			<h1>Amplify DataStore Todo</h1>
			<form onSubmit={addTodo} style={{ display: 'grid', gap: 8 }}>
				<input
					placeholder='Name'
					value={name}
					onChange={e => setName(e.target.value)}
				/>
				<input
					placeholder='Description (optional)'
					value={description}
					onChange={e => setDescription(e.target.value)}
				/>
				<button type='submit' disabled={!canCreate || busy}>
					{busy ? 'Saving…' : 'Add Todo'}
				</button>
			</form>

			{error && <p style={{ color: 'crimson' }}>{error}</p>}

			<ul style={{ listStyle: 'none', padding: 0, marginTop: 24 }}>
				{todos.map(t => (
					<li
						key={t.id}
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 12,
							padding: '8px 0',
							borderBottom: '1px solid #eee',
						}}
					>
						<div style={{ flex: 1 }}>
							<div style={{ fontWeight: 600 }}>{t.name}</div>
							{t.description && (
								<div style={{ color: '#666', fontSize: 13 }}>
									{t.description}
								</div>
							)}
						</div>
						<button
							onClick={() => removeTodo(t.id)}
							disabled={busy}
						>
							Delete
						</button>
					</li>
				))}
			</ul>
		</div>
	);
}

export default App;
