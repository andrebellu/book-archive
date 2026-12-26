// In dev Vite carica già .env; in produzione (node build) no, quindi lo carichiamo qui.
import 'dotenv/config';

export const env = process.env;
