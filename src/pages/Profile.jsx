import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { NAME_MAX, isValidDisplayName } from '../lib/auth';
import { useAuthUser } from '../hooks/useAuthUser';
import { Avatar, AVATAR_IDS } from '../components/Avatar';
import { games } from '../data/games';
import { bestResults } from '../utils/bestResults';
import './Profile.css';

const activeGames = games.filter((g) => g.status === 'active');
const activeIds = activeGames.map((g) => g.id);

function shortDate(dateKey) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${dateKey}T12:00:00Z`));
}

export default function Profile() {
  const user = useAuthUser();
  const [profile, setProfile] = useState(null); // { display_name, avatar_id }
  const [history, setHistory] = useState(null);
  const [historyError, setHistoryError] = useState(false);

  const [name, setName] = useState('');
  const [nameEditing, setNameEditing] = useState(false);
  const [nameSaving, setNameSaving] = useState(false);
  const [nameError, setNameError] = useState(null);

  const [avatarSaving, setAvatarSaving] = useState(null); // which id is in flight
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.rpc('is_admin').then(({ data }) => setIsAdmin(data === true), () => {});
  }, [user]);

  const loadProfile = useCallback(async (userId) => {
    const { data } = await supabase
      .from('player_profiles')
      .select('display_name, avatar_id')
      .eq('user_id', userId)
      .maybeSingle();
    if (data) {
      setProfile(data);
      setName(data.display_name);
    }
  }, []);

  const loadHistory = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('game_history')
      .select('game_id, date, outcome, score_display')
      .eq('user_id', userId)
      .order('date', { ascending: false });
    // A failed read must not look like "no games yet" (that hid a missing
    // table grant for weeks). Say it failed instead.
    if (error) {
      console.error('game_history read failed:', error.message);
      setHistoryError(true);
      setHistory([]);
      return;
    }
    setHistoryError(false);
    setHistory(data || []);
  }, []);

  useEffect(() => {
    if (user) {
      loadProfile(user.id);
      loadHistory(user.id);
    }
  }, [user, loadProfile, loadHistory]);

  const handleSaveName = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!isValidDisplayName(trimmed)) return;
    setNameSaving(true);
    setNameError(null);
    const { error } = await supabase.rpc('set_display_name', { p_display_name: trimmed });
    setNameSaving(false);
    if (error) {
      setNameError(error.message);
      return;
    }
    setProfile((p) => ({ ...p, display_name: trimmed }));
    setNameEditing(false);
  };

  const handlePickAvatar = async (id) => {
    if (avatarSaving) return;
    setAvatarSaving(id);
    const { error } = await supabase.rpc('set_avatar', { p_avatar_id: id });
    setAvatarSaving(null);
    if (!error) setProfile((p) => ({ ...p, avatar_id: id }));
  };

  if (user === undefined) {
    return <div className="profile-page"><p className="profile-loading">Loading…</p></div>;
  }

  if (user === null) {
    return (
      <div className="profile-page">
        <div className="profile-card profile-signedout">
          <h1>Your profile</h1>
          <p className="profile-sub">Sign in to pick an avatar and see your game history.</p>
          <Link className="profile-signin-btn" to={`/login?return=${encodeURIComponent(location.origin + '/profile')}`}>
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <h1>Your profile</h1>

        <div className="profile-row">
          <Avatar id={profile?.avatar_id} size={56} />
          <div className="profile-name-block">
            {!nameEditing && (
              <>
                <span className="profile-name">{profile?.display_name || '-'}</span>
                <button type="button" className="profile-link-btn" onClick={() => setNameEditing(true)}>edit name</button>
              </>
            )}
            {nameEditing && (
              <form onSubmit={handleSaveName} className="profile-name-form">
                <input
                  className="profile-name-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={NAME_MAX}
                  autoFocus
                  aria-label="Display name"
                />
                <button type="submit" className="profile-save-btn" disabled={!isValidDisplayName(name) || nameSaving}>
                  {nameSaving ? 'Saving…' : 'Save'}
                </button>
                <button type="button" className="profile-link-btn" onClick={() => { setName(profile?.display_name || ''); setNameEditing(false); setNameError(null); }}>
                  cancel
                </button>
              </form>
            )}
            {nameError && <p className="profile-error">{nameError}</p>}
          </div>
        </div>

        <p className="profile-section-label">Avatar</p>
        <div className="profile-avatar-grid">
          {AVATAR_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={`profile-avatar-btn ${profile?.avatar_id === id ? 'profile-avatar-active' : ''}`}
              onClick={() => handlePickAvatar(id)}
              disabled={!!avatarSaving}
              aria-label={id}
            >
              <Avatar id={id} size={40} />
            </button>
          ))}
        </div>

        <p className="profile-section-label">Best results</p>
        {history === null && <p className="profile-loading">Loading…</p>}
        {historyError && (
          <p className="profile-empty">Couldn&apos;t load your results right now. Your games are still saved.</p>
        )}
        {!historyError && history && (() => {
          const results = bestResults(history, activeIds);
          return (
            <ul className="profile-best">
              {activeGames.map((g) => {
                const { best, played } = results[g.id];
                return (
                  <li key={g.id} className="profile-best-row">
                    <span className="profile-best-game">{g.title}</span>
                    {best ? (
                      <>
                        <span className="profile-best-score">{best.score_display}</span>
                        <span className="profile-best-meta">{shortDate(best.date)} · {played} played</span>
                      </>
                    ) : (
                      <span className="profile-best-none">{played > 0 ? `No wins yet · ${played} played` : 'Not played yet'}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          );
        })()}

        <div className="profile-links">
          <Link to="/" className="profile-back">← Back to NoodleGames</Link>
          {isAdmin && <Link to="/admin" className="profile-back">Admin</Link>}
        </div>
      </div>
    </div>
  );
}
