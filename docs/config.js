/* adres van de server; op je eigen computer wordt de testserver gebruikt */
window.BORRL_API = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://localhost:8787' : 'https://borrl-api.borrl-app.workers.dev';
