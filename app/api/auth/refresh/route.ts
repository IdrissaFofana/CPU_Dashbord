import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay } from '@/mocks/data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { refreshToken: string };
    
    // Récupérer l'URL du backend depuis les variables d'environnement
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;
    
    // Si le backend est configuré, faire un proxy vers le backend réel
    if (backendUrl) {
      const response = await fetch(`${backendUrl}/auth/refresh`, {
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
    await simulateDelay(300);
    
    // Extraire l'ID utilisateur du refresh token (format: mock-refresh-{id}-{timestamp})
    const refreshToken = body.refreshToken || '';
    const userIdMatch = refreshToken.match(/mock-refresh-(\d+)-/);
    
    if (userIdMatch) {
      const userId = userIdMatch[1];
      // Générer de nouveaux tokens
      const newToken = `mock-token-${userId}-${Date.now()}`;
      const newRefreshToken = `mock-refresh-${userId}-${Date.now()}`;
      
      return NextResponse.json({
        data: {
          accessToken: newToken,
          refreshToken: newRefreshToken,
        },
      });
    }
    
    return NextResponse.json(
      { message: 'Token de rafraîchissement invalide' },
      { status: 401 }
    );
  } catch (error) {
    console.error('Erreur lors du rafraîchissement du token:', error);
    return NextResponse.json(
      { message: 'Erreur lors du rafraîchissement du token' },
      { status: 500 }
    );
  }
}

