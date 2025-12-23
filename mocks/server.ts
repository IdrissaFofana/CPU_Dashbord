import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Cette configuration permet à MSW d'intercepter les requêtes dans Node.js (tests, SSR)
export const server = setupServer(...handlers);

