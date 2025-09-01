import dotenv from 'dotenv';
import buildSocketServer from './server';
dotenv.config();

const PORT = process.env.PORT || 8000;

const {httpServer} = buildSocketServer();

httpServer.listen(PORT, () => {
  console.log(`🔌 Server listening on http://localhost:${PORT}`);
  console.log(`🔌 Socket server listening on http://localhost:${PORT}/ws`);
});