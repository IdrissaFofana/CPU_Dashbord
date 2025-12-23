# Hooks Personnalisés

Ce dossier contient les hooks React personnalisés pour l'application.

## Hooks disponibles

### 1. `useAuth`

Hook pour gérer l'authentification de l'utilisateur.

**Utilisation :**

```typescript
import { useAuth } from '@/hooks';

function LoginComponent() {
  const { user, isAuthenticated, isLoading, error, login, logout } = useAuth();

  const handleLogin = async () => {
    try {
      await login({
        email: 'admin@pharma.ci',
        password: 'password123'
      });
    } catch (err) {
      console.error('Erreur de connexion:', err);
    }
  };

  if (isLoading) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error.message}</div>;
  if (isAuthenticated) return <div>Bienvenue {user?.firstName}!</div>;

  return <button onClick={handleLogin}>Se connecter</button>;
}
```

**Propriétés retournées :**
- `user`: Utilisateur connecté ou `null`
- `isAuthenticated`: Boolean indiquant si l'utilisateur est connecté
- `isLoading`: Boolean indiquant si une opération est en cours
- `error`: Erreur éventuelle
- `login(credentials)`: Fonction de connexion
- `register(userData)`: Fonction d'inscription
- `logout()`: Fonction de déconnexion
- `refreshToken()`: Fonction pour rafraîchir le token
- `getProfile()`: Fonction pour récupérer le profil
- `clearError()`: Fonction pour effacer l'erreur

---

### 2. `useLocalStorage`

Hook pour gérer le localStorage avec synchronisation React.

**Utilisation :**

```typescript
import { useLocalStorage } from '@/hooks';

function SettingsComponent() {
  const [theme, setTheme, removeTheme] = useLocalStorage('theme', 'light');

  return (
    <div>
      <p>Thème actuel: {theme}</p>
      <button onClick={() => setTheme('dark')}>Mode sombre</button>
      <button onClick={() => setTheme('light')}>Mode clair</button>
      <button onClick={removeTheme}>Réinitialiser</button>
    </div>
  );
}
```

**Paramètres :**
- `key`: Clé du localStorage
- `initialValue`: Valeur initiale si la clé n'existe pas

**Retourne :**
- `[value, setValue, removeValue]`: Tuple avec la valeur, la fonction de mise à jour et la fonction de suppression

---

### 3. `useDebounce`

Hook pour débouncer une valeur (utile pour les recherches).

**Utilisation :**

```typescript
import { useState } from 'react';
import { useDebounce } from '@/hooks';

function SearchComponent() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (debouncedSearchTerm) {
      // Effectuer la recherche après 500ms d'inactivité
      performSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  return (
    <input
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="Rechercher..."
    />
  );
}
```

**Paramètres :**
- `value`: Valeur à débouncer
- `delay`: Délai en millisecondes (défaut: 500ms)

**Retourne :** Valeur débouncée

---

### 4. `useAsync`

Hook pour gérer les opérations asynchrones avec état de chargement et gestion d'erreurs.

**Utilisation :**

```typescript
import { useAsync } from '@/hooks';
import { Methods } from '@/lib/axios.instance';
import { UsersEndpoint } from '@/lib/endpoint';

function UsersList() {
  const { data, isLoading, error, execute, reset } = useAsync(
    async () => {
      return await Methods.GetMethod(UsersEndpoint.getAll);
    },
    true // Exécuter immédiatement au montage
  );

  if (isLoading) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error.message}</div>;
  if (!data) return null;

  return (
    <div>
      <button onClick={execute}>Recharger</button>
      <button onClick={reset}>Réinitialiser</button>
      <ul>
        {data.map(user => (
          <li key={user.id}>{user.firstName} {user.lastName}</li>
        ))}
      </ul>
    </div>
  );
}
```

**Paramètres :**
- `asyncFunction`: Fonction asynchrone à exécuter
- `immediate`: Exécuter immédiatement au montage (défaut: false)

**Propriétés retournées :**
- `data`: Données retournées par la fonction
- `error`: Erreur éventuelle
- `isLoading`: Boolean indiquant si l'opération est en cours
- `isSuccess`: Boolean indiquant si l'opération a réussi
- `isError`: Boolean indiquant si une erreur s'est produite
- `execute(...args)`: Fonction pour exécuter l'opération
- `reset()`: Fonction pour réinitialiser l'état

---

## Import centralisé

Tous les hooks peuvent être importés depuis le fichier index :

```typescript
import { useAuth, useLocalStorage, useDebounce, useAsync } from '@/hooks';
```

