import React, { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar.tsx';
import { ChessKidLogo } from './components/ChessKidLogo.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { GamePage } from './pages/GamePage.tsx';
import { MastersPage } from './pages/MastersPage.tsx';
import { LearnPage } from './pages/LearnPage.tsx';
import { DailyChallengePage } from './pages/DailyChallengePage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { AdminLoginPage } from './pages/AdminLoginPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { AdminUsersPage } from './pages/AdminUsersPage.tsx';
import { AdminMatchesPage } from './pages/AdminMatchesPage.tsx';
import { AdminControlsPage } from './pages/AdminControlsPage.tsx';
import { getMasterById } from './chess/masters.ts';
import { playSound, preloadSounds } from './chess/sounds.ts';
import type {
  AIDifficulty,
  AppSettings,
  AuthUser,
  GameMode,
  MasterId,
} from './types.ts';

const DEFAULT_SETTINGS: AppSettings = {
  maintenanceMode: false,
  maintenanceMessage:
    'ChessKid is undergoing scheduled maintenance. Please check back shortly.',
  allowSignups: true,
  aiModeEnabled: true,
  hotseatModeEnabled: true,
  aiDifficulty: 'balanced',
  announcement: '',
};

function getCurrentLocationPath(): string {
  return `${window.location.pathname}${window.location.search}`;
}

function normalizePathname(fullPath: string): {
  pathname: string;
  mode: GameMode;
  masterId: MasterId | null;
  difficultyOverride: AIDifficulty | null;
} {
  const url = new URL(fullPath, window.location.origin);
  const rawMode = url.searchParams.get('mode');
  const mode: GameMode = rawMode === 'hotseat' ? 'hotseat' : 'ai';
  const rawMaster = url.searchParams.get('master');
  const foundMaster = getMasterById(rawMaster);
  const rawDiff = url.searchParams.get('difficulty');
  const difficultyOverride: AIDifficulty | null =
    rawDiff === 'casual' || rawDiff === 'balanced' || rawDiff === 'tactical'
      ? rawDiff
      : null;
  return {
    pathname: url.pathname,
    mode,
    masterId: foundMaster ? foundMaster.id : null,
    difficultyOverride,
  };
}

export const App: React.FC = () => {
  const [locationPath, setLocationPath] = useState<string>(() =>
    getCurrentLocationPath()
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [appSettings, setAppSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [soundMuted, setSoundMuted] = useState(false);

  useEffect(() => {
    preloadSounds();
  }, []);

  useEffect(() => {
    const preventContext = (e: MouseEvent) => e.preventDefault();
    const preventZoomKey = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === '+' || e.key === '-' || e.key === '0')
      ) {
        e.preventDefault();
      }
    };
    const preventZoomWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    };
    window.addEventListener('contextmenu', preventContext);
    document.addEventListener('keydown', preventZoomKey);
    window.addEventListener('wheel', preventZoomWheel, { passive: false });
    return () => {
      window.removeEventListener('contextmenu', preventContext);
      document.removeEventListener('keydown', preventZoomKey);
      window.removeEventListener('wheel', preventZoomWheel);
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setLocationPath(getCurrentLocationPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const refreshSessionAndSettings = useCallback(() => {
    return fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setUser(data.user || null);
        setIsAdmin(Boolean(data.admin));
        if (data.settings) {
          setAppSettings(data.settings);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setUser(data.user || null);
        setIsAdmin(Boolean(data.admin));
        if (data.settings) {
          setAppSettings(data.settings);
        }
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setIsAdmin(false);
      })
      .finally(() => {
        if (active) setAuthLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const navigate = useCallback(
    (path: string, message = '') => {
      setProfileMessage(message);
      window.history.pushState({}, '', path);
      setLocationPath(path);
      if (!path.startsWith('/admin')) {
        void refreshSessionAndSettings();
      }
    },
    [refreshSessionAndSettings]
  );

  const handleUserLogout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    navigate('/login');
  }, [navigate]);

  const handleAdminLogout = useCallback(async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setIsAdmin(false);
    navigate('/admin/login');
  }, [navigate]);

  const handleToggleSound = useCallback(() => {
    setSoundMuted((prev) => {
      const next = !prev;
      if (!next) {
        playSound('ui-click', false);
      }
      return next;
    });
  }, []);

  if (!authLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-slate-400">
        Loading ChessKid...
      </div>
    );
  }

  const { pathname, mode, masterId, difficultyOverride } =
    normalizePathname(locationPath);
  const cleanPath =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname;

  const isAdminRoute =
    cleanPath === '/admin' || cleanPath.startsWith('/admin/');

  if (isAdminRoute) {
    if (cleanPath === '/admin/login' || cleanPath === '/admin/login.php') {
      return (
        <AdminLoginPage
          soundMuted={soundMuted}
          redirectPath="/admin"
          onAdminAuthSuccess={() => setIsAdmin(true)}
          onNavigate={navigate}
        />
      );
    }

    if (!isAdmin) {
      return (
        <AdminLoginPage
          soundMuted={soundMuted}
          redirectPath={cleanPath}
          onAdminAuthSuccess={() => setIsAdmin(true)}
          onNavigate={navigate}
        />
      );
    }

    if (cleanPath === '/admin/users' || cleanPath === '/admin/users.php') {
      return (
        <AdminUsersPage
          soundMuted={soundMuted}
          onNavigate={navigate}
          onAdminLogout={handleAdminLogout}
        />
      );
    }

    if (cleanPath === '/admin/matches') {
      return (
        <AdminMatchesPage
          soundMuted={soundMuted}
          onNavigate={navigate}
          onAdminLogout={handleAdminLogout}
        />
      );
    }

    if (cleanPath === '/admin/controls' || cleanPath === '/admin/settings') {
      return (
        <AdminControlsPage
          soundMuted={soundMuted}
          onNavigate={navigate}
          onAdminLogout={handleAdminLogout}
          onSettingsChanged={setAppSettings}
        />
      );
    }

    return (
      <AdminDashboardPage
        soundMuted={soundMuted}
        onNavigate={navigate}
        onAdminLogout={handleAdminLogout}
        onSettingsChanged={setAppSettings}
      />
    );
  }

  if (appSettings.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-2xl animate-page-enter">
          <div className="flex justify-center">
            <ChessKidLogo size="md" />
          </div>
          <div className="w-12 h-12 mx-auto rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center text-xl">
            <i className="fa-solid fa-screwdriver-wrench" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-white">
              Arena Under Maintenance
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {appSettings.maintenanceMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              navigate('/admin');
            }}
            className="min-h-[44px] w-full px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium rounded-xl transition-colors cursor-pointer"
          >
            Admin Sign In
          </button>
        </div>
      </div>
    );
  }

  if (cleanPath === '/login' || cleanPath === '/login.php') {
    if (user) {
      return (
        <div className="min-h-screen bg-[#0f172a] text-slate-100">
          <Navbar
            isLoggedIn={true}
            currentPath="/"
            soundMuted={soundMuted}
            onNavigate={navigate}
            onLogout={handleUserLogout}
          />
          <main className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
            <HomePage
              username={user.username}
              isLoggedIn={true}
              soundMuted={soundMuted}
              appSettings={appSettings}
              onNavigate={navigate}
            />
          </main>
        </div>
      );
    }
    return (
      <LoginPage
        soundMuted={soundMuted}
        allowSignups={appSettings.allowSignups}
        onAuthSuccess={(loggedInUser) => setUser(loggedInUser)}
        onNavigate={navigate}
      />
    );
  }

  let content: React.ReactNode;
  if (cleanPath === '/game' || cleanPath === '/game.php') {
    content = (
      <GamePage
        mode={mode}
        isLoggedIn={Boolean(user)}
        aiDifficulty={appSettings.aiDifficulty}
        initialMasterId={masterId}
        initialDifficultyOverride={difficultyOverride}
        aiModeEnabled={appSettings.aiModeEnabled}
        hotseatModeEnabled={appSettings.hotseatModeEnabled}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
        onNavigate={navigate}
      />
    );
  } else if (cleanPath === '/masters') {
    content = (
      <MastersPage
        aiModeEnabled={appSettings.aiModeEnabled}
        soundMuted={soundMuted}
        onNavigate={navigate}
      />
    );
  } else if (cleanPath === '/learn') {
    content = (
      <LearnPage soundMuted={soundMuted} onNavigate={navigate} />
    );
  } else if (cleanPath === '/daily') {
    content = (
      <DailyChallengePage soundMuted={soundMuted} onNavigate={navigate} />
    );
  } else if (cleanPath === '/profile' || cleanPath === '/profile.php') {
    content = (
      <ProfilePage
        username={user?.username || null}
        isLoggedIn={Boolean(user)}
        initialMessage={profileMessage}
        soundMuted={soundMuted}
        onNavigate={navigate}
      />
    );
  } else {
    content = (
      <HomePage
        username={user?.username || null}
        isLoggedIn={Boolean(user)}
        soundMuted={soundMuted}
        appSettings={appSettings}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100">
      <Navbar
        isLoggedIn={Boolean(user)}
        currentPath={cleanPath}
        soundMuted={soundMuted}
        onNavigate={navigate}
        onLogout={handleUserLogout}
      />
      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
        {content}
      </main>
    </div>
  );
};

export default App;
