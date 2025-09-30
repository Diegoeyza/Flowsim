const pool = require("./db");

async function resetDatabase() {
  try {
    console.log("⚡ Resetting database...");

    // Drop tables in correct order (avoid FK issues)
    await pool.query(`
      DROP TABLE IF EXISTS simulations CASCADE;
      DROP TABLE IF EXISTS processes CASCADE;
      DROP TABLE IF EXISTS elements CASCADE;
      DROP TABLE IF EXISTS projects CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);

    console.log("✅ Old tables dropped");

    // Recreate tables
    await pool.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        firebase_uid TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        name TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE projects (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE elements (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        type TEXT,
        data JSONB,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE processes (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        config JSONB,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE simulations (
        id SERIAL PRIMARY KEY,
        process_id INTEGER REFERENCES processes(id) ON DELETE CASCADE,
        config JSONB NOT NULL,
        result JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log("✅ Database recreated successfully!");
  } catch (err) {
    console.error("❌ Error resetting database:", err);
    throw err;
  }
}


module.exports = resetDatabase;

// If run directly with `node resetDb.js`, reset DB and exit (if ran using the api it will not close the app now)
if (require.main === module) {
  resetDatabase()
    .then(() => {
      console.log("✨ Done!");
      return pool.end();
    })
    .catch((err) => {
      console.error("❌ Fatal error:", err);
      return pool.end();
    });
}
