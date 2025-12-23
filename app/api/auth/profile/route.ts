import { NextRequest, NextResponse } from 'next/server';
import { mockUsers, simulateDelay } from '@/mocks/data';

export async function GET(request: NextRequest) {
  try {
    // Récupérer le token depuis les headers
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Token manquant' },
        { status: 401 }
      );
    }
    
    // Récupérer l'URL du backend depuis les variables d'environnement
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;
    
    // Si le backend est configuré, faire un proxy vers le backend réel
    if (backendUrl) {
      const response = await fetch(`${backendUrl}/auth/profile`, {
        method: 'GET',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
    
    // Sinon, utiliser les données mockées
    await simulateDelay(300);
    
    // Extraire l'ID utilisateur du token (format: mock-token-{id}-{timestamp})
    const token = authHeader.replace('Bearer ', '');
    const userIdMatch = token.match(/mock-token-(\d+)-/);
    
    if (userIdMatch) {
      const userId = userIdMatch[1];
      const user = mockUsers.find(u => u.id === userId);
      if (user) {
        return NextResponse.json({
          data: user,
        });
      }
    }
    
    // Par défaut, retourner le premier utilisateur (admin)
    return NextResponse.json({
      data: mockUsers[0],
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération du profil' },
      { status: 500 }
    );
  }
}

