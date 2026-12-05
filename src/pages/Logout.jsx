import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { getReturnTo } from '../lib/auth';
import './Login.css';

export default function Logout() {
  const [params] = useSearchParams();
  const returnTo = getReturnTo(params);

  useEffect(() => {
    (async () => {
      if (supabase) await supabase.auth.signOut();
      location.href = returnTo;
    })();
  }, [returnTo]);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="auth-sub">Signing you out…</p>
      </div>
    </div>
  );
}
