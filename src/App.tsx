import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import LoginPage from './pages/LoginPage';
import ItemsPage from './pages/ItemsPage';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [isAuthed, setAuthed] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setAuthed(!!data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setAuthed(!!s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (loading) return null;

  return (
    <Routes>
      <Route path="/login" element={isAuthed ? <Navigate to="/" /> : <LoginPage />} />
      <Route path="/" element={isAuthed ? <ItemsPage /> : <Navigate to="/login" />} />
    </Routes>
  );
}
