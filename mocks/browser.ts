import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

// Cette configuration permet à MSW d'intercepter les requêtes dans le navigateur
export const worker = setupWorker(...handlers);

