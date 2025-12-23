import { NextRequest, NextResponse } from 'next/server';
import { mockUsers, simulateDelay } from '@/mocks/data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { email: string; password: string };
    
    // Récupérer l'URL du backend depuis les variables d'environnement
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;
    
    // Si le backend est configuré, faire un proxy vers le backend réel
    if (backendUrl) {
      const response = await fetch(`${backendUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
    
    // Sinon, utiliser les données mockées
    console.log('[API Mock] ✅ POST /api/auth/login - Email:', body.email);
    
    // Simulation d'un délai réseau
    await simulateDelay(800);
    
    // Rechercher l'utilisateur par email
    const user = mockUsers.find(u => u.email === body.email);
    
    // Vérifier les identifiants
    if (user && body.password === '12345678') {
      // Générer un token mocké unique
      const token = `mock-token-${user.id}-${Date.now()}`;
      const refreshToken = `mock-refresh-${user.id}-${Date.now()}`;
      
      console.log('[API Mock] ✅ Connexion réussie pour:', user.email);
      
      return NextResponse.json({
        data: {
          accessToken: token,
          refreshToken: refreshToken,
          user: user,
        },
      });
    }
    
    // Si l'email n'existe pas
    if (!user) {
      console.log('[API Mock] ❌ Email non trouvé:', body.email);
      return NextResponse.json(
        { message: 'Aucun compte trouvé avec cet email' },
        { status: 404 }
      );
    }
    
    // Si le mot de passe est incorrect
    console.log('[API Mock] ❌ Mot de passe incorrect pour:', body.email);
    return NextResponse.json(
      { message: 'Mot de passe incorrect' },
      { status: 401 }
    );
  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la connexion au serveur' },
      { status: 500 }
    );
  }
}

