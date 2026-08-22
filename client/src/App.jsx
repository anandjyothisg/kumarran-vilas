import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import LoadingPage from './components/LoadingPage';
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';

const SPLASH_SESSION_KEY = 'pkv-splash-shown';

function AppContent() {
  const location = useLocation();
  const shouldShowSplash = location.pathname === '/' && sessionStorage.getItem(SPLASH_SESSION_KEY) !== 'true';

  const [isLoading, setIsLoading] = useState(shouldShowSplash);
  const [showTransition, setShowTransition] = useState(false);

  useEffect(() => {
    if (!shouldShowSplash) return undefined;

    // First start loading for ~3 seconds
    const loadingTimer = setTimeout(() => {
      // Trigger the transition animation
      setShowTransition(true);

      // After the transition animation completes, show the HomePage
      const transitionTimer = setTimeout(() => {
        setIsLoading(false);
        sessionStorage.setItem(SPLASH_SESSION_KEY, 'true');
      }, 800); // Animation duration

      return () => clearTimeout(transitionTimer);
    }, 3000); // Initial loading time

    return () => clearTimeout(loadingTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isLoading) {
    return (
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product" element={<ProductPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen w-screen bg-black text-white overflow-hidden">
      <div className="fixed inset-0 w-full h-full">
        <div
          className={`absolute inset-0 z-10 transition-transform duration-800 ease-in-out ${
            showTransition ? '-translate-x-full' : 'translate-x-0'
          }`}
        >
          <LoadingPage />
        </div>

        <div
          className={`absolute inset-0 transition-transform duration-800 ease-in-out ${
            showTransition ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="w-full h-full">
            <HomePage />
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
