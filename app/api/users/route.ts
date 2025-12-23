import { NextRequest, NextResponse } from 'next/server';
import { mockUsers, simulateDelay } from '@/mocks/data';

export async function GET(request: NextRequest) {
  try {
    // Récupérer l'URL du backend depuis les variables d'environnement
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;
    
    // Si le backend est configuré, faire un proxy vers le backend réel
    if (backendUrl) {
      const authHeader = request.headers.get('authorization');
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (authHeader) {
        headers['Authorization'] = authHeader;
      }
      
      const response = await fetch(`${backendUrl}/users`, {
        method: 'GET',
        headers,
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
    
    // Sinon, utiliser les données mockées
    await simulateDelay(200);
    
    return NextResponse.json({
      data: mockUsers,
      total: mockUsers.length,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération des utilisateurs' },
      { status: 500 }
    );
  }
}

