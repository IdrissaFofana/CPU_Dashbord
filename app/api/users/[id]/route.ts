import { NextRequest, NextResponse } from 'next/server';
import { mockUsers, simulateDelay } from '@/mocks/data';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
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
      
      const response = await fetch(`${backendUrl}/users/${id}`, {
        method: 'GET',
        headers,
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
    
    // Sinon, utiliser les données mockées
    await simulateDelay(200);
    
    const user = mockUsers.find((u) => u.id === id);
    if (!user) {
      return NextResponse.json(
        { message: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ data: user });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'utilisateur:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération de l\'utilisateur' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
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
      
      const response = await fetch(`${backendUrl}/users/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(body),
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
    
    // Sinon, utiliser les données mockées
    await simulateDelay(300);
    
    const userIndex = mockUsers.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      return NextResponse.json(
        { message: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }
    
    // Mettre à jour l'utilisateur
    const updatedUser = {
      ...mockUsers[userIndex],
      ...body,
      id, // S'assurer que l'ID ne change pas
    };
    
    return NextResponse.json({ data: updatedUser });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la mise à jour de l\'utilisateur' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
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
      
      const response = await fetch(`${backendUrl}/users/${id}`, {
        method: 'DELETE',
        headers,
      });
      
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    }
    
    // Sinon, utiliser les données mockées
    await simulateDelay(300);
    
    const userIndex = mockUsers.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      return NextResponse.json(
        { message: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }
    
    // En mode mock, on simule juste la suppression
    return NextResponse.json(
      { message: 'Utilisateur supprimé avec succès' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'utilisateur:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la suppression de l\'utilisateur' },
      { status: 500 }
    );
  }
}

