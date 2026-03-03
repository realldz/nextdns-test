import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'cors-proxy',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url.startsWith('/proxy/')) {
            const targetUrl = req.url.slice('/proxy/'.length);

            fetch(targetUrl, {
              headers: {
                'Origin': 'https://ping.nextdns.io',
                'User-Agent': req.headers['user-agent'] || '',
                'Accept': req.headers['accept'] || '*/*',
              }
            })
              .then(async (response) => {
                res.statusCode = response.status;
                response.headers.forEach((value, key) => {
                  res.setHeader(key, value);
                });
                // Force CORS allow
                res.setHeader('Access-Control-Allow-Origin', '*');

                const arrayBuffer = await response.arrayBuffer();
                res.end(Buffer.from(arrayBuffer));
              })
              .catch(err => {
                console.error('Proxy Error:', err);
                res.statusCode = 500;
                res.end();
              });
            return;
          }
          next();
        });
      }
    }
  ],
})
