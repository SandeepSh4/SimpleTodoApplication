import { useEffect, useState } from 'react';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const fetchTodos = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/todos');
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Unable to load todos.');
      }
      const data = await response.json();
      setTodos(data);
    } catch (error) {
      console.error('Failed to load todos', error);
      setError(error.message || 'Failed to load todos.');
      setTodos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const addTodo = async () => {
    const title = newTitle.trim();
    if (!title) return;

    const response = await fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });

    if (response.ok) {
      setNewTitle('');
      await fetchTodos();
    } else {
      const errorData = await response.json().catch(() => ({}));
      setError(errorData.error || 'Failed to add todo.');
    }
  };

  const toggleTodo = async (todo) => {
    await fetch(`/api/todos/${todo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !todo.completed }),
    });
    fetchTodos();
  };

  const deleteTodo = async (id) => {
    await fetch(`/api/todos/${id}`, { method: 'DELETE' });
    fetchTodos();
  };

  const startEdit = (todo) => {
    setEditId(todo.id);
    setEditTitle(todo.title);
  };

  const saveEdit = async (id) => {
    const title = editTitle.trim();
    if (!title) return;
    await fetch(`/api/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    setEditId(null);
    setEditTitle('');
    fetchTodos();
  };

  return (
    <div className="app-shell">
      <header>
        <h1>Todo App</h1>
        <p>Simple React + Node todo application.</p>
      </header>

      <section className="todo-form">
        <input
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && addTodo()}
          placeholder="Add a new todo"
        />
        <button onClick={addTodo}>Add</button>
      </section>

      <section className="todo-list">
        {loading ? (
          <p>Loading todos...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : todos.length === 0 ? (
          <p>No todos yet. Add one above.</p>
        ) : (
          <ul>
            {todos.map((todo) => (
              <li key={todo.id} className={todo.completed ? 'completed' : ''}>
                <div className="todo-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo)}
                    />
                    {editId === todo.id ? (
                      <input
                        className="edit-input"
                        value={editTitle}
                        onChange={(event) => setEditTitle(event.target.value)}
                        onKeyDown={(event) => event.key === 'Enter' && saveEdit(todo.id)}
                      />
                    ) : (
                      <span>{todo.title}</span>
                    )}
                  </label>

                  <div className="todo-actions">
                    {editId === todo.id ? (
                      <button onClick={() => saveEdit(todo.id)}>Save</button>
                    ) : (
                      <button onClick={() => startEdit(todo)}>Edit</button>
                    )}
                    <button className="danger" onClick={() => deleteTodo(todo.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default App;
