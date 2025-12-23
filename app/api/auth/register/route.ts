import { NextRequest, NextResponse } from 'next/server';
import { mockUsers, simulateDelay } from '@/mocks/data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Récupérer l'URL du backend depuis les variables d'environnement
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;
    
    // Si le backend est configuré, faire un proxy vers le backend réel
    if (backendUrl) {
      const response = await fetch(`${backendUrl}/auth/register`, {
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
    await simulateDelay(800);
    
    // Vérifier si l'email existe déjà
    const existingUser = mockUsers.find(u => u.email === body.email);
    if (existingUser) {
      return NextResponse.json(
        { message: 'Un compte avec cet email existe déjà' },
        { status: 409 }
      );
    }
    
    // Créer un nouvel utilisateur (simulation)
    const newUser = {
      id: String(mockUsers.length + 1),
      email: body.email,
      firstName: body.firstName || 'Nouveau',
      lastName: body.lastName || 'Utilisateur',
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    
    // Générer des tokens
    const token = `mock-token-${newUser.id}-${Date.now()}`;
    const refreshToken = `mock-refresh-${newUser.id}-${Date.now()}`;
    
    return NextResponse.json({
      data: {
        accessToken: token,
        refreshToken: refreshToken,
        user: newUser,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    return NextResponse.json(
      { message: 'Erreur lors de l\'inscription' },
      { status: 500 }
    );
  }
}

