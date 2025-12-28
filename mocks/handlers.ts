import { http, HttpResponse } from 'msw';
import { mockUsers, simulateDelay } from './data';

// Utiliser une URL relative pour que MSW intercepte toutes les requêtes vers /api
// MSW fonctionne mieux avec des URLs relatives
const API_URL = '/api';

// Handlers MSW
// NOTE: Les routes d'authentification sont désactivées pour utiliser l'API réelle
// Les handlers auth ont été commentés pour permettre les appels directs à l'API
export const handlers = [
  // Auth handlers désactivés - utilisation de l'API réelle
  // Les routes /auth/* ne sont plus mockées et passent directement à l'API backend

  // Users
  http.get(`${API_URL}/users`, async ({ request }) => {
    console.log('[MSW] ✅ Interception de GET /api/users');
    await simulateDelay(200);
    return HttpResponse.json({
      data: mockUsers,
      total: mockUsers.length,
    });
  }),

  http.get(`${API_URL}/users/:id`, ({ params }) => {
    const user = mockUsers.find((u) => u.id === params.id);
    if (!user) {
      return HttpResponse.json({ message: 'Utilisateur non trouvé' }, { status: 404 });
    }
    return HttpResponse.json({ data: user });
  }),

  


];

