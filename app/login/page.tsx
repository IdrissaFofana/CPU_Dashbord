'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Shield, Users, FileText } from 'lucide-react';
import { LoginDto } from '@/lib/dtos/auth';
import { useAuth } from '@/hooks';

const initialForm: LoginDto = {
  email: 'admin@gmail.com',
  password: '',
};

const LoginPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { login, isAuthenticated, isLoading, error, clearError } = useAuth();

  const [formData, setFormData] = useState<LoginDto>(initialForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const redirectTo = useMemo(() => searchParams.get('redirect') ?? '/dashboard', [searchParams]);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, redirectTo, router]);

  const handleChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (formError) {
      setFormError(null);
    }

    if (error) {
      clearError();
    }
  }, [formError, error, clearError]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    try {
      await login(formData);
      router.replace(redirectTo);
    } catch (submitError: unknown) {
      const message = submitError instanceof Error ? submitError.message : 'Impossible de vous connecter. Réessayez.';
      setFormError(message);
    }
  };

  const displayedError = formError ?? error?.message ?? null;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Section gauche - Informations */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 text-white relative overflow-hidden" style={{
        background: 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-800) 100%)',
      }}>
        <div className="relative z-10">
          <div className="mb-12">
            {/* Logo/Brand - Premier élément */}
            <div className="flex items-center gap-3 mb-8 animate-fade-in">
              <div className="flex h-12 w-12 items-center justify-center rounded-[5px] bg-white/20 backdrop-blur-sm">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">CPU-PME</h1>
                <p className="text-xs text-white/80">Fédération Patronale des PME</p>
              </div>
            </div>
            {/* Titre principal - Deuxième élément */}
            <h2 className="text-4xl font-bold leading-tight mb-4 animate-fade-in animate-delay-100">
              Bienvenue sur la plateforme CPU-PME
            </h2>
            {/* Description - Troisième élément */}
            <p className="text-base text-white/90 mb-8 animate-fade-in animate-delay-200">
              Gestion centralisée des activités, utilisateurs et statistiques de la Fédération Patronale des PME de Côte d'Ivoire.
            </p>
          </div>

          <div className="space-y-4">
            {/* Premier élément de la liste - Quatrième élément */}
            <div className="flex items-start gap-4 animate-fade-in animate-delay-300">
              <div className="flex h-10 w-10 items-center justify-center rounded-[5px] bg-white/10 backdrop-blur-sm flex-shrink-0">
                <Users className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Gestion des utilisateurs</h3>
                <p className="text-sm text-white/80">Administrez les comptes et les accès de votre équipe</p>
              </div>
            </div>
            {/* Deuxième élément de la liste - Cinquième élément */}
            <div className="flex items-start gap-4 animate-fade-in animate-delay-400">
              <div className="flex h-10 w-10 items-center justify-center rounded-[5px] bg-white/10 backdrop-blur-sm flex-shrink-0">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Gestion fine des rôles et permissions</h3>
                <p className="text-sm text-white/80">Contrôlez précisément les accès de chaque utilisateur</p>
              </div>
            </div>
            {/* Troisième élément de la liste - Sixième élément */}
            <div className="flex items-start gap-4 animate-fade-in animate-delay-500">
              <div className="flex h-10 w-10 items-center justify-center rounded-[5px] bg-white/10 backdrop-blur-sm flex-shrink-0">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Logs systèmes en temps réel</h3>
                <p className="text-sm text-white/80">Surveillez l&apos;activité de votre système en continu</p>
              </div>
            </div>
          </div>
        </div>

        {/* Motif décoratif */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 h-64 w-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-20 left-20 h-48 w-48 rounded-full bg-white blur-3xl" />
        </div>
      </div>

      {/* Section droite - Formulaire */}
      <div className="flex w-full lg:w-1/2 flex-col justify-center px-4 sm:px-6 lg:px-12 py-12">
        <div className="mx-auto w-full max-w-md">
          {/* Logo mobile - Premier élément */}
          <div className="lg:hidden mb-8 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[5px] bg-[color:var(--color-primary-700)]">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">CPU-PME</h1>
                <p className="text-xs text-slate-500">Fédération Patronale des PME</p>
              </div>
            </div>
          </div>

          <div className="mb-8">
            {/* Label "Connexion" - Deuxième élément */}
            <p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--color-primary-600)] mb-2 animate-fade-in animate-delay-100">
              Connexion
            </p>
            {/* Titre - Troisième élément */}
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2 animate-fade-in animate-delay-200">
              Accédez à votre espace sécurisé
            </h2>
            {/* Sous-titre - Quatrième élément */}
            <p className="text-sm text-slate-600 animate-fade-in animate-delay-300">
              Entrez vos identifiants professionnels pour continuer.
            </p>
          </div>

          {displayedError && (
            <div className="mb-6 rounded-[5px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 animate-scale-in">
              {displayedError}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Champ Email - Cinquième élément */}
            <div className="space-y-2 animate-fade-in animate-delay-400">
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-transform duration-200 group-focus-within:scale-110" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="w-full rounded-[5px] border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-[color:var(--color-primary-600)] focus:ring-2 focus:ring-[color:var(--color-primary-100)] focus:shadow-sm"
                  placeholder="exemple@cpu-pme.ci"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Champ Password - Sixième élément */}
            <div className="space-y-2 animate-fade-in animate-delay-500">
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Mot de passe
              </label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-transform duration-200 group-focus-within:scale-110" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="w-full rounded-[5px] border border-slate-200 bg-white pl-10 pr-12 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-[color:var(--color-primary-600)] focus:ring-2 focus:ring-[color:var(--color-primary-100)] focus:shadow-sm"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-all duration-200 hover:text-[color:var(--color-primary-600)] hover:scale-110"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Bouton Submit - Septième élément */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center rounded-[5px] bg-[color:var(--color-primary-700)] px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[color:var(--color-primary-800)] hover:shadow-md hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-primary-700)] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100 animate-fade-in animate-delay-600"
            >
              {isLoading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-8 space-y-3">
            {/* Informations de test en développement - Huitième élément */}
            {process.env.NODE_ENV === 'development' && (
              <div className="rounded-[5px] border border-blue-200 bg-blue-50 px-4 py-3 text-xs animate-fade-in animate-delay-700">
                <p className="font-semibold text-blue-900 mb-2">Comptes de test :</p>
                <ul className="space-y-1 text-blue-700">
                  <li>• <strong>admin@gmail.com</strong> / 12345678 (Admin)</li>
                  <li>• <strong>admin@cpu-pme.ci</strong> / 12345678 (Admin)</li>
                  <li>• <strong>user@cpu-pme.ci</strong> / 12345678 (User)</li>
                  <li>• <strong>superadmin@cpu-pme.ci</strong> / 12345678 (Admin)</li>
                </ul>
              </div>
            )}
            {/* Footer - Neuvième élément */}
            <div className="text-center space-y-2 animate-fade-in animate-delay-800">
            <p className="text-xs text-slate-600">
              Problème d&apos;accès ?{' '}
              <span className="font-medium text-slate-700">Contactez un administrateur.</span>
            </p>
            <p className="text-xs text-slate-600">
              Besoin d&apos;un compte ?{' '}
              <Link href="/register" className="font-semibold text-[color:var(--color-primary-600)] hover:text-[color:var(--color-primary-700)] transition-colors duration-200">
                Demander un accès
              </Link>
            </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
