import dotenv from 'dotenv';
import buildSocketServer from './server';
dotenv.config();

const PORT = process.env.PORT || 8000;

const {httpServer} = buildSocketServer();

httpServer.listen(PORT,"0.0.0.0" as any, () => {
  console.log(`🔌 Server listening on http://0.0.0.0:${PORT}`);
  console.log(`🔌 Socket server listening on http://0.0.0.0:${PORT}/ws`);
})