import React from 'react';
import { Calendar, Users, MessageCircle, User, ArrowLeft, X, Heart } from 'lucide-react';

export const BottomNav = ({ current, onChange, matchCount = 0, isAuthenticated }) => (
  <div className="fixed bottom-0 left-0 right-0 bg-white border-t z-50">
    <div className="max-w-md mx-auto flex justify-around py-2 pb-3">
      {[
        { id: 'home', icon: Calendar, label: '홈' },
        { id: 'favorites', icon: Heart, label: '찜' },
        { id: 'mypage', icon: Users, label: '내 클래스' },
        { id: 'chat', icon: MessageCircle, label: '대화', badge: matchCount },
        { id: 'profile', icon: User, label: '프로필' },
      ].map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} className={`flex flex-col items-center gap-0.5 px-3 py-1 relative ${current === t.id ? 'text-gray-900' : 'text-gray-400'}`}>
          <t.icon className={`w-6 h-6 ${current === t.id ? 'stroke-[2.5]' : ''}`} />
          <span className="text-[10px]">{t.label}</span>
          {t.badge > 0 && <span className="absolute top-0 right-1 bg-purple-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{t.badge}</span>}
        </button>
      ))}
    </div>
  </div>
);

export const BackHeader = ({ title, onBack, right }) => (
  <div className="sticky top-0 z-30 bg-white border-b">
    <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
      <button onClick={onBack} className="p-1"><ArrowLeft className="w-6 h-6" /></button>
      <h1 className="font-bold absolute left-1/2 -translate-x-1/2">{title}</h1>
      {right || <div className="w-8" />}
    </div>
  </div>
);

export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md mx-4 rounded-2xl max-h-[80vh] overflow-hidden animate-slide-up">
        <div className="border-b px-4 py-3 flex items-center justify-between">
          <h2 className="font-bold">{title}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <div className="overflow-y-auto max-h-[calc(80vh-56px)]">{children}</div>
      </div>
    </div>
  );
};

export const Button = ({ children, variant = 'primary', disabled, loading, className = '', ...props }) => {
  const v = {
    primary: 'bg-gray-900 text-white disabled:bg-gray-300',
    secondary: 'bg-gray-100 text-gray-900',
    google: 'bg-white border border-gray-300 text-gray-700',
  };
  return (
    <button disabled={disabled || loading} className={`px-4 py-3 rounded-xl font-medium transition flex items-center justify-center gap-2 ${v[variant]} ${className}`} {...props}>
      {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
      {children}
    </button>
  );
};

export const Input = ({ label, error, ...props }) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
    <input className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 ${error ? 'border-red-500' : 'border-gray-200'}`} {...props} />
    {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
  </div>
);

export const TextArea = ({ label, error, ...props }) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
    <textarea className={`w-full px-4 py-3 border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 ${error ? 'border-red-500' : 'border-gray-200'}`} {...props} />
    {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
  </div>
);

export const Badge = ({ children, variant = 'default' }) => {
  const v = { default: 'bg-gray-100 text-gray-700', primary: 'bg-purple-100 text-purple-700', warning: 'bg-amber-100 text-amber-700' };
  return <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${v[variant]}`}>{children}</span>;
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center py-16 px-6 text-center">
    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4"><Icon className="w-8 h-8 text-gray-400" /></div>
    <h3 className="font-bold mb-2">{title}</h3>
    <p className="text-sm text-gray-500 mb-4">{description}</p>
    {action}
  </div>
);

export const StarRating = ({ rating, size = 'sm', interactive, onChange }) => {
  const s = { sm: 'w-4 h-4', md: 'w-6 h-6', xl: 'w-10 h-10' };
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(n => (
        <button key={n} type="button" disabled={!interactive} onClick={() => onChange?.(n)}>
          <svg className={`${s[size]} ${n <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </button>
      ))}
    </div>
  );
};

export const LoadingSpinner = ({ size = 'md' }) => {
  const s = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return <div className={`${s[size]} border-2 border-gray-200 border-t-purple-500 rounded-full animate-spin`} />;
};
