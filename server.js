// server.js — Entry point
require('dotenv').config();

const app  = require('./src/app');
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`\n🚀  Server running on http://localhost:${PORT}`);
  console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(`   DB connected: ${process.env.DATABASE_URL ? 'Yes (Neon)' : 'No — set DATABASE_URL'}\n`);
});
