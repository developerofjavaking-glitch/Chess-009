import React, { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { GamePage } from './pages/GamePage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { AdminLoginPage } from './pages/AdminLoginPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { AdminUsersPage } from './pages/AdminUsersPage.tsx';
import { playSound, preloadSounds } from './chess/sounds.ts';
import type { AuthUser, GameMode } from './types.ts';

function getCurrentLocationPath(): string {
  return `${window.location.pathname}${window.location.search}`;
}

function normalizePathname(fullPath: string): {
  pathname: string;
  mode: GameMode;
} {
  const url = new URL(fullPath, window.location.origin);
  const rawMode = url.searchParams.get('mode');
  const mode: GameMode = rawMode === 'ai' ? 'ai' : 'hotseat';
  return { pathname: url.pathname, mode };
}

export const App: React.FC = () => {
  const [locationPath, setLocationPath] = useState<string>(() =>
    getCurrentLocationPath()
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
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

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setUser(data.user || null);
        setIsAdmin(Boolean(data.admin));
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

  const navigate = useCallback((path: string, message = '') => {
    setProfileMessage(message);
    window.history.pushState({}, '', path);
    setLocationPath(path);
  }, []);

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
      <div className="min-h-screen flex items-center justify-center bg-[#1a202c] text-gray-400">
        Loading CheckMate Web...
      </div>
    );
  }

  const { pathname, mode } = normalizePathname(locationPath);

  // Admin routes
  if (
    pathname === '/admin/login' ||
    pathname === '/admin/login.php'
  ) {
    return (
      <AdminLoginPage
        soundMuted={soundMuted}
        onAdminAuthSuccess={() => setIsAdmin(true)}
        onNavigate={navigate}
      />
    );
  }

  if (
    pathname === '/admin/users' ||
    pathname === '/admin/users.php'
  ) {
    if (!isAdmin) {
      return (
        <AdminLoginPage
          soundMuted={soundMuted}
          onAdminAuthSuccess={() => setIsAdmin(true)}
          onNavigate={navigate}
        />
      );
    }
    return (
      <AdminUsersPage
        soundMuted={soundMuted}
        onNavigate={navigate}
        onAdminLogout={handleAdminLogout}
      />
    );
  }

  if (
    pathname === '/admin' ||
    pathname === '/admin/' ||
    pathname === '/admin/index.php'
  ) {
    if (!isAdmin) {
      return (
        <AdminLoginPage
          soundMuted={soundMuted}
          onAdminAuthSuccess={() => setIsAdmin(true)}
          onNavigate={navigate}
        />
      );
    }
    return (
      <AdminDashboardPage
        soundMuted={soundMuted}
        onNavigate={navigate}
        onAdminLogout={handleAdminLogout}
      />
    );
  }

  // User login route
  if (
    pathname === '/login' ||
    pathname === '/login.php' ||
    !user
  ) {
    return (
      <LoginPage
        soundMuted={soundMuted}
        onAuthSuccess={(loggedInUser) => setUser(loggedInUser)}
        onNavigate={navigate}
      />
    );
  }

  // Authenticated user routes
  let content: React.ReactNode;
  if (pathname === '/game' || pathname === '/game.php') {
    content = (
      <GamePage
        mode={mode}
        soundMuted={soundMuted}
        onNavigate={navigate}
      />
    );
  } else if (pathname === '/profile' || pathname === '/profile.php') {
    content = (
      <ProfilePage
        username={user.username}
        initialMessage={profileMessage}
        soundMuted={soundMuted}
        onLogout={handleUserLogout}
      />
    );
  } else {
    content = (
      <HomePage
        username={user.username}
        soundMuted={soundMuted}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#1a202c] text-[#e2e8f0]">
      <Navbar
        isLoggedIn={Boolean(user)}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
        onNavigate={navigate}
        onLogout={handleUserLogout}
      />
      <main className="container mx-auto p-4 mt-6">{content}</main>
    </div>
  );
};

export default App;
