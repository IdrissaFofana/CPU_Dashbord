// Données mockées partagées pour MSW et les routes API Next.js

export interface MockUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: string;
}

export const mockUsers: MockUser[] = [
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
];

// Simulation d'un délai réseau (optionnel, pour rendre plus réaliste)
export const simulateDelay = (ms: number = 800) => 
  new Promise(resolve => setTimeout(resolve, ms));

