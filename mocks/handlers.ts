import { http, HttpResponse } from 'msw';

// Utiliser une URL relative pour que MSW intercepte toutes les requêtes vers /api
// MSW fonctionne mieux avec des URLs relatives
const API_URL = '/api';

// Données mockées - Utilisateurs de test
const mockUsers = [
  {
    id: '1',
    email: 'admin@gmail.com',
    firstName: 'Admin',
    lastName: 'CPU-PME',
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    email: 'admin@cpu-pme.ci',
    firstName: 'Admin',
    lastName: 'CPU-PME',
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    email: 'user@cpu-pme.ci',
    firstName: 'Utilisateur',
    lastName: 'Test',
    role: 'user',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    email: 'superadmin@cpu-pme.ci',
    firstName: 'Super',
    lastName: 'Admin',
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
];

// Simulation d'un délai réseau (optionnel, pour rendre plus réaliste)
const simulateDelay = (ms: number = 800) => 
  new Promise(resolve => setTimeout(resolve, ms));

// Handlers MSW
export const handlers = [
  // Auth - Simulation de login avec plusieurs utilisateurs
  http.post(`${API_URL}/auth/login`, async ({ request }) => {
    console.log('[MSW] ✅ Interception de POST /api/auth/login');
    
    // Simulation d'un délai réseau (800ms)
    await simulateDelay(800);
    
    const body = await request.json() as { email: string; password: string };
    console.log('[MSW] 📧 Email:', body.email);
    
    // Rechercher l'utilisateur par email
    const user = mockUsers.find(u => u.email === body.email);
    
    // Vérifier les identifiants
    // Tous les utilisateurs utilisent le même mot de passe pour la démo : "password123"
    if (user && body.password === '12345678') {
      // Générer un token mocké unique
      const token = `mock-token-${user.id}-${Date.now()}`;
      const refreshToken = `mock-refresh-${user.id}-${Date.now()}`;
      
      console.log('[MSW] ✅ Connexion réussie pour:', user.email);
      
      return HttpResponse.json({
        data: {
          accessToken: token,
          refreshToken: refreshToken,
          user: user,
        },
      });
    }
    
    // Si l'email n'existe pas
    if (!user) {
      console.log('[MSW] ❌ Email non trouvé:', body.email);
      return HttpResponse.json(
        { message: 'Aucun compte trouvé avec cet email' },
        { status: 404 }
      );
    }
    
    // Si le mot de passe est incorrect
    console.log('[MSW] ❌ Mot de passe incorrect pour:', body.email);
    return HttpResponse.json(
      { message: 'Mot de passe incorrect' },
      { status: 401 }
    );
  }),

  http.get(`${API_URL}/auth/profile`, async ({ request }) => {
    // Simulation d'un délai réseau
    await simulateDelay(300);
    
    // Récupérer le token depuis les headers
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return HttpResponse.json(
        { message: 'Token manquant' },
        { status: 401 }
      );
    }
    
    // Extraire l'ID utilisateur du token (format: mock-token-{id}-{timestamp})
    const token = authHeader.replace('Bearer ', '');
    const userIdMatch = token.match(/mock-token-(\d+)-/);
    
    if (userIdMatch) {
      const userId = userIdMatch[1];
      const user = mockUsers.find(u => u.id === userId);
      if (user) {
        return HttpResponse.json({
          data: user,
        });
      }
    }
    
    // Par défaut, retourner le premier utilisateur (admin)
    return HttpResponse.json({
      data: mockUsers[0],
    });
  }),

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

