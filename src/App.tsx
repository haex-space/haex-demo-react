import { useState } from 'react';
import { useHaexHub } from '@haexhub/sdk/react';
import manifestJson from './manifest.json';
import './App.css';

// Create manifest object with required fields
const manifest = {
  name: manifestJson.name,
  version: manifestJson.version,
  public_key: manifestJson.public_key,
};

function App() {
  const [status, setStatus] = useState('');
  const [tables, setTables] = useState<string[]>([]);
  const [testData, setTestData] = useState<Array<Record<string, unknown>>>([]);
  const [isError, setIsError] = useState(false);

  // Initialize HaexHub with manifest
  const { client, getTableName } = useHaexHub({ manifest });

  const createTable = async () => {
    try {
      setStatus('Creating test table...');
      setIsError(false);

      const tableName = getTableName('test_table');

      const query = `
        CREATE TABLE IF NOT EXISTS ${tableName} (
          id TEXT PRIMARY KEY,
          name TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await client.execute(query);

      setStatus(`Test table created successfully!\nTable name: ${tableName}`);
    } catch (error) {
      console.error('Create table failed:', error);
      setStatus(`Error: ${JSON.stringify(error, null, 2)}`);
      setIsError(true);
    }
  };

  const listTables = async () => {
    try {
      setStatus('Checking test table...');
      setIsError(false);

      const tableName = getTableName('test_table');

      try {
        await client.query(`SELECT name FROM ${tableName} LIMIT 1`);
        setTables([tableName]);
        setStatus(`Test table exists: ${tableName}`);
      } catch {
        setTables([]);
        setStatus('Test table does not exist yet. Create it first.');
      }
    } catch (error) {
      console.error('List tables failed:', error);
      setStatus(`Error: ${JSON.stringify(error, null, 2)}`);
      setIsError(true);
    }
  };

  const insertTestData = async () => {
    try {
      setStatus('Inserting test data...');
      setIsError(false);

      const tableName = getTableName('test_table');

      await client.execute(`INSERT INTO ${tableName} (id, name) VALUES (?, ?)`, [
        crypto.randomUUID(),
        `Test User ${Date.now()}`,
      ]);

      setStatus('Test data inserted successfully!');
    } catch (error) {
      console.error('Insert data failed:', error);
      setStatus(`Error: ${error}`);
      setIsError(true);
    }
  };

  const queryTestData = async () => {
    try {
      setStatus('Querying test data...');
      setIsError(false);

      const tableName = getTableName('test_table');

      const result = await client.query<Record<string, unknown>>(
        `SELECT * FROM ${tableName}`
      );

      setTestData(result);
      setStatus(`Found ${result.length} record(s)`);
    } catch (error) {
      console.error('Query data failed:', error);
      setStatus(`Error: ${error}`);
      setIsError(true);
    }
  };

  return (
    <div className="App">
      <div className="container">
        <header>
          <h1>HaexHub SDK Demo (React)</h1>
          <p className="subtitle">Database Connection Test</p>
        </header>

        <div className="button-group">
          <button className="btn btn-primary" onClick={createTable}>
            ➕ Create Test Table
          </button>
          <button className="btn btn-neutral" onClick={listTables}>
            📊 List Tables
          </button>
          <button className="btn btn-success" onClick={insertTestData}>
            ⬇️ Insert Test Data
          </button>
          <button className="btn btn-secondary" onClick={queryTestData}>
            🔍 Query Test Data
          </button>
        </div>

        {status && (
          <div className={`alert ${isError ? 'alert-error' : 'alert-success'}`}>
            <strong>{isError ? '❌ Error' : '✅ Success'}</strong>
            <pre>{status}</pre>
          </div>
        )}

        {tables.length > 0 && (
          <div className="card">
            <h2>Tables</h2>
            <ul>
              {tables.map((table) => (
                <li key={table}>
                  <code>{table}</code>
                </li>
              ))}
            </ul>
          </div>
        )}

        {testData.length > 0 && (
          <div className="card">
            <h2>Test Data ({testData.length} records)</h2>
            <pre>{JSON.stringify(testData, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
