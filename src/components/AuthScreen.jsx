import React, { useState, useEffect } from 'react';
import { Phone, ArrowRight, Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input, Modal } from './CommonUI';
import { REGIONS, validateNickname } from '../data/dummyData';

const AuthScreen = ({ onSuccess, onSkip, onDemo }) => {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState('login');
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ phone: '', code: '', password: '', nickname: '', region: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  useEffect(() => { if (timer > 0) { const t = setTimeout(() => setTimer(timer - 1), 1000); return () => clearTimeout(t); } }, [timer]);

  const sendCode = () => {
    if (!form.phone || form.phone.length < 10) { setError('올바른 전화번호를 입력해주세요'); return; }
    setTimer(180);
    alert('인증번호가 발송되었습니다 (테스트: 123456)');
    setError('');
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const handleLogin = async () => {
    if (!form.phone) { setError('휴대폰 번호를 입력해주세요'); return; }
    if (!form.password) { setError('비밀번호를 입력해주세요'); return; }
    setLoading(true); setError('');
    try { await signIn(form.phone, form.password); onSuccess?.(); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleSignupNext = () => {
    setError('');
    if (step === 1) {
      if (form.code !== '123456') { setError('인증번호가 올바르지 않습니다'); return; }
      setStep(2);
    } else if (step === 2) {
      if (!form.password || form.password.length < 6) { setError('비밀번호 6자 이상 입력해주세요'); return; }
      onSuccess?.('signup', form);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try { await signInWithGoogle(); onSuccess?.('signup', {}); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-600 via-purple-500 to-blue-500">
      <div className="pt-8 pb-4 text-center text-white">
        <div className="text-3xl mb-1">✨</div>
        <h1 className="text-xl font-bold">원데이</h1>
        <p className="text-xs text-white/80">특별한 만남의 시작</p>
      </div>

      <div className="mx-4 bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="flex border-b">
          <button onClick={() => { setMode('login'); setStep(1); setError(''); }} className={`flex-1 py-4 text-sm font-medium ${mode === 'login' ? 'text-gray-900 border-b-2 border-gray-900' : 'text-gray-400'}`}>로그인</button>
          <button onClick={() => { setMode('signup'); setStep(1); setError(''); }} className={`flex-1 py-4 text-sm font-medium ${mode === 'signup' ? 'text-gray-900 border-b-2 border-gray-900' : 'text-gray-400'}`}>회원가입</button>
        </div>

        <div className="p-6">
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>}

          {/* 로그인 - 비밀번호 방식 */}
          {mode === 'login' && (
            <div className="space-y-4">
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="tel" placeholder="휴대폰 번호" value={form.phone} onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))} className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl" />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type={showPw ? 'text' : 'password'} placeholder="비밀번호" value={form.password} onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))} className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-xl" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2">{showPw ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}</button>
              </div>
              <Button onClick={handleLogin} loading={loading} className="w-full">로그인 <ArrowRight className="w-5 h-5" /></Button>
            </div>
          )}

          {/* 회원가입 Step 1 */}
          {mode === 'signup' && step === 1 && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="tel" placeholder="휴대폰 번호" value={form.phone} onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))} className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl" />
                </div>
                <button onClick={sendCode} disabled={timer > 0} className="px-4 py-3 bg-gray-100 rounded-xl text-sm font-medium whitespace-nowrap">{timer > 0 ? formatTime(timer) : '인증요청'}</button>
              </div>
              <input type="text" placeholder="인증번호 6자리" value={form.code} onChange={e => setForm(prev => ({ ...prev, code: e.target.value }))} className="w-full px-4 py-3 border border-gray-200 rounded-xl" />
              <Button onClick={handleSignupNext} className="w-full">다음 <ArrowRight className="w-5 h-5" /></Button>
            </div>
          )}

          {/* 회원가입 Step 2 */}
          {mode === 'signup' && step === 2 && (
            <div className="space-y-4">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type={showPw ? 'text' : 'password'} placeholder="비밀번호 (6자 이상)" value={form.password} onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))} className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-xl" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2">{showPw ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}</button>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">이전</Button>
                <Button onClick={handleSignupNext} loading={loading} className="flex-1">가입하기 <ArrowRight className="w-5 h-5" /></Button>
              </div>
            </div>
          )}

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
            <div className="relative flex justify-center"><span className="px-4 bg-white text-sm text-gray-500">또는</span></div>
          </div>

          <Button variant="google" onClick={handleGoogle} className="w-full">
            <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Google로 시작하기
          </Button>

          {mode === 'login' && (
            <p className="text-center text-sm text-gray-500 mt-4">
              계정이 없으신가요? <button onClick={() => setMode('signup')} className="text-purple-600 font-medium">회원가입</button>
            </p>
          )}
        </div>
      </div>

      <div className="mx-4 mt-4 space-y-3">
        <p className="text-center text-sm text-white/80">로그인하면 이런 것들이 가능해요</p>
        <div className="grid grid-cols-2 gap-2">
          {[{ icon: '📅', text: '클래스 예약' }, { icon: '💬', text: '매칭 & 채팅' }, { icon: '❤️', text: '찜하기' }, { icon: '⭐', text: '후기 작성' }].map((item, i) => (
            <div key={i} className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-xl p-2.5">
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm text-white">{item.text}</span>
            </div>
          ))}
        </div>
        {onSkip && <button onClick={onSkip} className="w-full py-2.5 text-white/80 text-sm">로그인 없이 둘러보기</button>}
        {onDemo && <button onClick={onDemo} className="w-full py-2.5 bg-white/20 backdrop-blur rounded-xl text-white text-sm font-medium hover:bg-white/30 transition">🎯 데모 계정으로 전체 기능 체험하기</button>}
      </div>
      <div className="h-4" />
    </div>
  );
};

export default AuthScreen;
