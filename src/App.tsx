import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { useEffect, useState } from 'react';
import { localAuth } from '@/db/localAuth';
import { initDB } from '@/db/indexeddb';
import { autoBackupService } from '@/services/autoBackup';
import Sidebar from '@/components/common/Sidebar';
import routes from './routes';
import { seedDemoAccount } from '@/utils/demoData';

export default function App() {
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function initialize() {
      try {
        console.log('Initializing IndexedDB...');
        await initDB();
        console.log('IndexedDB initialized');

        console.log('Initializing auth system...');
        await localAuth.initialize();
        console.log('Auth system initialized');

        console.log('Seeding demo account...');
        await seedDemoAccount();
        console.log('Demo account ready');

        console.log('Starting auto-backup service...');
        autoBackupService.start();
        console.log('Auto-backup service started');

        setInitialized(true);
      } catch (error) {
        console.error('Initialization failed:', error);
        setError(error instanceof Error ? error.message : String(error));
        setInitialized(true);
      }
    }
    initialize();

    return () => {
      console.log('Stopping auto-backup service...');
      autoBackupService.stop();
    };
  }, []);

  if (!initialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <svg className="animate-spin h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeDasharray="32" strokeLinecap="round" className="opacity-30" />
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeDasharray="32" strokeLinecap="round" strokeDashoffset="10" />
            </svg>
          </div>
          <p className="text-sm text-muted-foreground mt-3">正在初始化...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center max-w-md p-8 bg-status-error-bg/30 border border-status-error-border/50 rounded-2xl">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-status-error-bg mb-4">
            <svg className="h-6 w-6 text-status-error-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-status-error-text mb-2">初始化错误</h2>
          <p className="text-sm text-status-error-text/70 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-status-error-text rounded-xl hover:opacity-90 transition-opacity"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Toaster />
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            {routes.map((route, index) => (
              <Route
                key={index}
                path={route.path}
                element={route.element}
              />
            ))}
          </Routes>
        </main>
      </div>
    </Router>
  );
}
