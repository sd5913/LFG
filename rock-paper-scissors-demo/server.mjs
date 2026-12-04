import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 5180);
const server = await createServer({
  root,
  server: { port, strictPort: true, open: false },
  plugins: [{
    name: 'rps-demo-entry',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        if (url.pathname !== '/') return next();
        res.writeHead(302, { Location: `/rock-paper-scissors-demo/${url.search}` });
        res.end();
      });
    },
  }],
});
await server.listen();
server.printUrls();
