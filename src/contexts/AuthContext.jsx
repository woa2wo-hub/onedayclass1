import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [blockedHashes, setBlockedHashes] = useState([]);
  const [coupons, setCoupons] = useState([]);

  useEffect(() => {
    const u = localStorage.getItem('oneday_user');
    const f = localStorage.getItem('oneday_favorites');
    const b = localStorage.getItem('oneday_blocked');
    const c = localStorage.getItem('oneday_coupons');
    if (u) setUser(JSON.parse(u));
    if (f) setFavorites(JSON.parse(f));
    if (b) setBlockedHashes(JSON.parse(b));
    if (c) setCoupons(JSON.parse(c));
    setIsLoading(false);
  }, []);

  const signUp = async (data) => {
    const users = JSON.parse(localStorage.getItem('oneday_users') || '[]');
    if (users.find(u => u.phone === data.phone)) throw new Error('이미 가입된 번호입니다');
    if (users.find(u => u.nickname === data.nickname)) throw new Error('이미 사용 중인 닉네임입니다');
    const newUser = { id: Date.now(), ...data, createdAt: new Date().toISOString() };
    users.push(newUser);
    localStorage.setItem('oneday_users', JSON.stringify(users));
    localStorage.setItem('oneday_user', JSON.stringify(newUser));
    setUser(newUser);
    return newUser;
  };

  const signIn = async (phone, password) => {
    const users = JSON.parse(localStorage.getItem('oneday_users') || '[]');
    const found = users.find(u => u.phone === phone);
    if (!found) throw new Error('가입되지 않은 번호입니다');
    if (found.password !== password) throw new Error('비밀번호가 올바르지 않습니다');
    localStorage.setItem('oneday_user', JSON.stringify(found));
    setUser(found);
    return found;
  };

  const signInWithGoogle = async () => {
    const googleUser = { id: Date.now(), nickname: '', phone: '', provider: 'google' };
    localStorage.setItem('oneday_user', JSON.stringify(googleUser));
    setUser(googleUser);
    return googleUser;
  };

  const signOut = () => { localStorage.removeItem('oneday_user'); setUser(null); };

  const updateProfile = (updates) => {
    const nickname = updates.nickname || user?.nickname || user?.profile?.nickname;
    const updated = { ...user, nickname, profile: { ...user?.profile, ...updates, nickname } };
    localStorage.setItem('oneday_user', JSON.stringify(updated));
    // users 목록도 업데이트
    const users = JSON.parse(localStorage.getItem('oneday_users') || '[]');
    const idx = users.findIndex(u => u.id === user.id);
    if (idx >= 0) {
      users[idx] = { ...users[idx], nickname, profile: updated.profile };
      localStorage.setItem('oneday_users', JSON.stringify(users));
    }
    setUser(updated);
  };

  const toggleFavorite = (id) => {
    const next = favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id];
    setFavorites(next);
    localStorage.setItem('oneday_favorites', JSON.stringify(next));
  };

  const addBlockedHashes = (hashes) => {
    const next = [...new Set([...blockedHashes, ...hashes])];
    setBlockedHashes(next);
    localStorage.setItem('oneday_blocked', JSON.stringify(next));
  };

  const addCoupon = (coupon) => {
    const next = [...coupons, coupon];
    setCoupons(next);
    localStorage.setItem('oneday_coupons', JSON.stringify(next));
  };

  const isProfileComplete = !!(user?.profile?.photos?.length >= 2 && user?.profile?.interests?.length >= 3);

  return (
    <AuthContext.Provider value={{
      user, isLoading, isAuthenticated: !!user, isProfileComplete, favorites, blockedHashes, coupons,
      signUp, signIn, signInWithGoogle, signOut, updateProfile, toggleFavorite, addBlockedHashes, addCoupon,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
