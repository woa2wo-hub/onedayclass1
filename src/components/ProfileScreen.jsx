import React, { useState, useRef, useMemo } from 'react';
import { Camera, Plus, X, Check, LogOut, Edit3, ChevronDown, Users, Gift, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Badge, BackHeader } from './CommonUI';
import { REGIONS, MBTI_LIST, INTERESTS, getIntroExamples, validateNickname, COMPANY_TYPES, JOB_TYPES, BIRTH_YEARS } from '../data/dummyData';

const PhotoGuideModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md mx-4 rounded-2xl overflow-hidden">
        <div className="border-b px-4 py-3 flex justify-between items-center"><h2 className="font-bold">프로필 사진 가이드</h2><button onClick={onClose}><X className="w-5 h-5" /></button></div>
        <div className="p-5 space-y-6">
          <div><h4 className="font-bold text-green-600 mb-3 flex items-center gap-2"><Check className="w-5 h-5" /> 좋은 예</h4><ul className="space-y-2 text-sm"><li>✔ 얼굴이 정면으로 잘 보이는 사진</li><li>✔ 혼자 나온 사진</li><li>✔ 자연광에서 촬영된 사진</li></ul></div>
          <div><h4 className="font-bold text-red-600 mb-3 flex items-center gap-2"><X className="w-5 h-5" /> 피해야 할 예</h4><ul className="space-y-2 text-sm"><li>❌ 선글라스·마스크 착용</li><li>❌ 단체사진</li><li>❌ 얼굴 가림</li><li>❌ 풍경·사물 사진</li></ul></div>
        </div>
      </div>
    </div>
  );
};

const ContactSyncModal = ({ isOpen, onSync, onSkip }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative bg-white w-full max-w-md mx-4 rounded-2xl overflow-hidden">
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4"><Users className="w-8 h-8 text-purple-500" /></div>
          <h3 className="font-bold mb-2">지인 차단 기능</h3>
          <p className="text-sm text-gray-600 mb-2">주소록에 저장된 연락처와 상호 노출되지 않도록 설정할 수 있습니다.</p>
          <p className="text-xs text-gray-400 mb-6">연락처 정보는 암호화되어 처리되며 외부에 공개되지 않습니다.</p>
          <div className="flex gap-3"><Button variant="secondary" onClick={onSkip} className="flex-1">건너뛰기</Button><Button onClick={onSync} className="flex-1">동기화</Button></div>
        </div>
      </div>
    </div>
  );
};

const WelcomeCouponModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative bg-white w-full max-w-md mx-4 rounded-2xl overflow-hidden">
        <div className="p-6 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4"><Gift className="w-10 h-10 text-white" /></div>
          <h3 className="text-xl font-bold mb-2">🎉 회원가입 기념 할인 쿠폰</h3>
          <div className="bg-purple-50 rounded-xl p-4 mb-4"><p className="text-2xl font-bold text-purple-600">5,000원 할인</p><p className="text-sm text-gray-500">첫 클래스 예약 시 사용 가능</p></div>
          <Button onClick={onClose} className="w-full">할인 쿠폰 사용하러 가기</Button>
        </div>
      </div>
    </div>
  );
};

const SelectModal = ({ isOpen, onClose, title, options, value, onChange, searchable }) => {
  const [search, setSearch] = useState('');
  if (!isOpen) return null;
  const filtered = searchable ? options.filter(o => {
    const label = typeof o === 'string' ? o : `${o.city} ${o.district}`;
    return label.toLowerCase().includes(search.toLowerCase());
  }) : options;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md mx-4 rounded-2xl max-h-[70vh] overflow-hidden">
        <div className="border-b px-4 py-3 flex justify-between items-center"><h2 className="font-bold">{title}</h2><button onClick={onClose}><X className="w-5 h-5" /></button></div>
        <div className="p-4">
          {searchable && <input placeholder="검색" value={search} onChange={e => setSearch(e.target.value)} className="w-full px-4 py-3 border rounded-xl mb-3" />}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {filtered.map((o, i) => {
              const val = typeof o === 'string' ? o : o.id;
              const label = typeof o === 'string' ? o : `${o.city} ${o.district}`;
              return (<button key={i} onClick={() => { onChange(val); onClose(); }} className={`w-full text-left px-4 py-3 rounded-xl ${value === val ? 'bg-purple-100 text-purple-700' : 'hover:bg-gray-100'}`}>{label}</button>);
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const resizeImage = (file, maxWidth = 400) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};

// 데모용 샘플 이미지 (base64 placeholder)
const DEMO_PHOTOS = [
  { id: 'demo1', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop' },
  { id: 'demo2', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop' },
];

const DEMO_PROFILE = {
  nickname: '원데이체험',
  birthYear: '1995',
  company: '스타트업',
  job: '기획/전략',
  region: 'seoul-gangnam',
  mbti: 'ENFP',
  interests: ['커피', '여행', '사진', '음악', '영화'],
  introduction: '새로운 경험을 좋아하고 사람들과 이야기하는 걸 즐겨요!\n커피 마시며 좋은 대화 나눠요 ☕',
  photos: DEMO_PHOTOS,
};

export const ProfileSetupScreen = ({ onComplete, onBack, initialData, isDemo = false }) => {
  const { updateProfile, addCoupon } = useAuth();
  const [step, setStep] = useState(1);
  const [showGuide, setShowGuide] = useState(false);
  const [showContactSync, setShowContactSync] = useState(false);
  const [showCoupon, setShowCoupon] = useState(false);
  const [showRegion, setShowRegion] = useState(false);
  const [showCompany, setShowCompany] = useState(false);
  const [showJob, setShowJob] = useState(false);
  const [showBirthYear, setShowBirthYear] = useState(false);
  const [selectedIntros, setSelectedIntros] = useState([]);
  const [form, setForm] = useState(() => {
    if (isDemo) return { ...DEMO_PROFILE };
    return { nickname: initialData?.nickname || '', birthYear: '', company: '', job: '', region: '', mbti: '', interests: [], introduction: '', photos: [] };
  });
  const [nicknameError, setNicknameError] = useState('');
  const fileRef = useRef(null);

  const [nicknameChecked, setNicknameChecked] = useState(isDemo);

  const checkNickname = () => {
    const existing = JSON.parse(localStorage.getItem('oneday_users') || '[]').map(u => u.nickname);
    const result = validateNickname(form.nickname, existing);
    setNicknameError(result.valid ? '' : result.error);
    if (result.valid) {
      setNicknameChecked(true);
    }
    return result.valid;
  };

  const handleNicknameChange = (e) => {
    setForm(prev => ({ ...prev, nickname: e.target.value }));
    setNicknameChecked(false);
    setNicknameError('');
  };

  const introExamples = useMemo(() => getIntroExamples(form.mbti, form.interests), [form.mbti, form.interests]);

  const handlePhoto = async (e) => {
    const files = Array.from(e.target.files);
    for (const f of files) {
      if (form.photos.length >= 6) break;
      const resized = await resizeImage(f);
      setForm(prev => ({ ...prev, photos: [...prev.photos, { id: Date.now() + Math.random(), url: resized }] }));
    }
  };

  const toggleInterest = (i) => setForm(prev => ({ ...prev, interests: prev.interests.includes(i) ? prev.interests.filter(x => x !== i) : prev.interests.length < 10 ? [...prev.interests, i] : prev.interests }));

  const toggleIntroExample = (ex) => {
    let newSelected;
    if (selectedIntros.includes(ex)) newSelected = selectedIntros.filter(x => x !== ex);
    else if (selectedIntros.length < 5) newSelected = [...selectedIntros, ex];
    else return;
    setSelectedIntros(newSelected);
    setForm(prev => ({ ...prev, introduction: newSelected.join('\n') }));
  };

  const handleNext = () => {
    if (step === 1) {
      // 데모 모드가 아니고 닉네임 확인 안 했으면 체크
      if (!isDemo && !nicknameChecked) { alert('닉네임 중복확인을 해주세요'); return; }
      if (nicknameError) { alert('사용할 수 없는 닉네임입니다'); return; }
      if (!form.birthYear) { alert('출생연도를 선택해주세요'); return; }
      if (!form.company) { alert('회사를 선택해주세요'); return; }
      if (!form.job) { alert('직무를 선택해주세요'); return; }
      if (!form.region) { alert('지역을 선택해주세요'); return; }
      setStep(2);
    } else if (step === 2) {
      if (form.interests.length < 3) { alert('관심사를 3개 이상 선택해주세요'); return; }
      setStep(3);
    } else if (step === 3) {
      if (form.photos.length < 2) { alert('사진을 2장 이상 등록해주세요'); return; }
      setShowContactSync(true);
    }
  };

  const handleContactSync = () => { alert('연락처 동기화 완료 (시뮬레이션)'); setShowContactSync(false); finishSetup(); };
  const finishSetup = () => { updateProfile(form); addCoupon({ id: 'welcome', name: '회원가입 기념 5,000원', amount: 5000 }); setShowCoupon(true); };
  const handleCouponClose = () => { setShowCoupon(false); onComplete?.(); };
  const selectedRegion = REGIONS.find(r => r.id === form.region);

  return (
    <div className="min-h-screen bg-white pb-24">
      {isDemo && (
        <div className="bg-purple-500 text-white text-center py-2 text-sm">
          🎯 데모 모드 - 모든 항목이 미리 입력되어 있습니다 (수정 가능)
        </div>
      )}
      <div className="sticky top-0 z-20 bg-white border-b">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between text-sm mb-2">
            {step === 1 ? (
              <button onClick={onBack} className="flex items-center gap-1 text-gray-500 hover:text-gray-700">
                <ArrowLeft className="w-4 h-4" />
                <span>뒤로</span>
              </button>
            ) : (
              <span className="text-gray-500">프로필 설정</span>
            )}
            <span className="text-purple-600 font-medium">{step}/3</span>
          </div>
          <div className="h-1 bg-gray-200 rounded-full"><div className="h-full bg-purple-500 rounded-full transition-all" style={{ width: `${(step / 3) * 100}%` }} /></div>
        </div>
      </div>
      <div className="max-w-md mx-auto px-4 py-6">
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold">기본정보</h2>
            <div>
              <label className="block text-sm font-medium mb-1">닉네임 *</label>
              <div className="flex gap-2">
                <input placeholder="3글자 이상" value={form.nickname} onChange={e => { setForm(prev => ({ ...prev, nickname: e.target.value })); setNicknameChecked(false); setNicknameError(''); }} className={`flex-1 min-w-0 px-3 py-3 border rounded-xl text-sm ${nicknameError ? 'border-red-500' : nicknameChecked ? 'border-green-500' : 'border-gray-200'}`} />
                <button onClick={checkNickname} className="px-3 py-3 bg-gray-100 rounded-xl text-sm font-medium whitespace-nowrap hover:bg-gray-200 flex-shrink-0">중복확인</button>
              </div>
              {nicknameError && <p className="text-xs text-red-500 mt-1">{nicknameError}</p>}
              {nicknameChecked && !nicknameError && <p className="text-xs text-green-600 mt-1">✓ 사용 가능한 닉네임입니다</p>}
              <p className="text-xs text-gray-400 mt-1">한글/영문만, 가입 후 변경 불가</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">출생연도 *</label>
              <button onClick={() => setShowBirthYear(true)} className="w-full flex items-center justify-between px-4 py-3 border rounded-xl border-gray-200">
                <span className={form.birthYear ? '' : 'text-gray-400'}>{form.birthYear || '선택하세요'}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </button>
              <p className="text-xs text-gray-400 mt-1">만 20세 ~ 49세 가입 가능</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">회사 *</label>
              <button onClick={() => setShowCompany(true)} className="w-full flex items-center justify-between px-4 py-3 border rounded-xl border-gray-200">
                <span className={form.company ? '' : 'text-gray-400'}>{form.company || '선택하세요'}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">직무 *</label>
              <button onClick={() => setShowJob(true)} className="w-full flex items-center justify-between px-4 py-3 border rounded-xl border-gray-200">
                <span className={form.job ? '' : 'text-gray-400'}>{form.job || '선택하세요'}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">거주지역 *</label>
              <button onClick={() => setShowRegion(true)} className="w-full flex items-center justify-between px-4 py-3 border rounded-xl border-gray-200">
                <span className={selectedRegion ? '' : 'text-gray-400'}>{selectedRegion ? `${selectedRegion.city} ${selectedRegion.district}` : '시/구 선택'}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">나의 성향</h2>
            <div>
              <label className="block text-sm font-medium mb-2">MBTI (선택)</label>
              <div className="grid grid-cols-4 gap-2">
                {MBTI_LIST.map(m => (<button key={m} onClick={() => setForm(prev => ({ ...prev, mbti: prev.mbti === m ? '' : m }))} className={`py-2 rounded-lg text-sm font-medium ${form.mbti === m ? 'bg-purple-500 text-white' : 'bg-gray-100'}`}>{m}</button>))}
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2"><label className="text-sm font-medium">관심사 * (3~10개)</label><span className="text-sm text-purple-600">{form.interests.length}/10</span></div>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map(i => (<button key={i} onClick={() => toggleInterest(i)} className={`px-3 py-1.5 rounded-full text-sm ${form.interests.includes(i) ? 'bg-purple-500 text-white' : 'bg-gray-100'}`}>{i}</button>))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">자기소개</label>
              {(form.mbti || form.interests.length > 0) && (
                <div className="mb-3 p-3 bg-purple-50 rounded-xl">
                  <p className="text-xs text-purple-600 mb-2">추천 문구를 탭해서 추가 (최대 5개 선택)</p>
                  <div className="flex flex-wrap gap-2">
                    {introExamples.slice(0, 10).map((ex, i) => (<button key={i} onClick={() => toggleIntroExample(ex)} className={`text-xs px-2 py-1 rounded-full border ${selectedIntros.includes(ex) ? 'bg-purple-500 text-white border-purple-500' : 'bg-white border-purple-200'}`}>{ex}</button>))}
                  </div>
                </div>
              )}
              <textarea placeholder="직접 작성하거나 추천 문구를 사용해보세요" rows={4} value={form.introduction} onChange={e => { setForm(prev => ({ ...prev, introduction: e.target.value })); setSelectedIntros([]); }} className="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none" />
              <div className="mt-2 p-3 bg-gray-50 rounded-xl text-xs text-gray-500">
                <p className="font-medium mb-1">💡 작성 팁</p>
                <p>• 취미나 관심사를 구체적으로</p>
                <p>• 어떤 만남을 기대하는지</p>
                <p>• 진솔하게 작성할수록 좋아요</p>
              </div>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">프로필 사진</h2>
            <div className="grid grid-cols-3 gap-3">
              {[...Array(6)].map((_, i) => {
                const photo = form.photos[i];
                const isRequired = i < 2;
                return (
                  <div key={i} className={`aspect-square rounded-2xl border-2 border-dashed flex items-center justify-center relative overflow-hidden ${isRequired ? 'border-purple-400 bg-purple-50' : 'border-gray-200 bg-gray-50'}`}>
                    {photo ? (
                      <>
                        <img src={photo.url} alt="" className="w-full h-full object-cover" />
                        <button onClick={() => setForm(prev => ({ ...prev, photos: prev.photos.filter(p => p.id !== photo.id) }))} className="absolute top-1 right-1 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center"><X className="w-4 h-4 text-white" /></button>
                        {i === 0 && <span className="absolute bottom-1 left-1 text-[10px] bg-purple-500 text-white px-1.5 py-0.5 rounded-full">대표</span>}
                      </>
                    ) : (<button onClick={() => fileRef.current?.click()} className="w-full h-full flex flex-col items-center justify-center text-gray-400"><Plus className="w-6 h-6" />{isRequired && <span className="text-[10px] mt-1">필수</span>}</button>)}
                  </div>
                );
              })}
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={handlePhoto} className="hidden" />
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-600">사진을 2장 이상 추가해주세요<br />얼굴이 잘 보이는 사진이 좋아요!</p>
              <button onClick={() => setShowGuide(true)} className="text-sm text-purple-600 font-medium mt-2">가이드 보기</button>
            </div>
          </div>
        )}
      </div>
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
        <div className="max-w-md mx-auto flex gap-3">
          {step > 1 && <Button variant="secondary" onClick={() => setStep(step - 1)} className="flex-1">이전</Button>}
          <Button onClick={handleNext} className="flex-1">{step === 3 ? '완료' : '다음'}</Button>
        </div>
      </div>
      <SelectModal isOpen={showBirthYear} onClose={() => setShowBirthYear(false)} title="출생연도 선택" options={BIRTH_YEARS.map(String)} value={form.birthYear} onChange={v => setForm(prev => ({ ...prev, birthYear: v }))} />
      <SelectModal isOpen={showCompany} onClose={() => setShowCompany(false)} title="회사 유형 선택" options={COMPANY_TYPES} value={form.company} onChange={v => setForm(prev => ({ ...prev, company: v }))} />
      <SelectModal isOpen={showJob} onClose={() => setShowJob(false)} title="직무 선택" options={JOB_TYPES} value={form.job} onChange={v => setForm(prev => ({ ...prev, job: v }))} />
      <SelectModal isOpen={showRegion} onClose={() => setShowRegion(false)} title="지역 선택" options={REGIONS} value={form.region} onChange={v => setForm(prev => ({ ...prev, region: v }))} searchable />
      <PhotoGuideModal isOpen={showGuide} onClose={() => setShowGuide(false)} />
      <ContactSyncModal isOpen={showContactSync} onSync={handleContactSync} onSkip={() => { setShowContactSync(false); finishSetup(); }} />
      <WelcomeCouponModal isOpen={showCoupon} onClose={handleCouponClose} />
    </div>
  );
};

export const ProfileEditScreen = ({ onBack }) => {
  const { user, updateProfile } = useAuth();
  const profile = user?.profile || {};
  const [showGuide, setShowGuide] = useState(false);
  const [photos, setPhotos] = useState(profile.photos || []);
  const [interests, setInterests] = useState(profile.interests || []);
  const [introduction, setIntroduction] = useState(profile.introduction || '');
  const [mbti, setMbti] = useState(profile.mbti || '');
  const fileRef = useRef(null);

  const handlePhoto = async (e) => {
    const files = Array.from(e.target.files);
    for (const f of files) {
      if (photos.length >= 6) break;
      const resized = await resizeImage(f);
      setPhotos(prev => [...prev, { id: Date.now(), url: resized }]);
    }
  };

  const handleSave = () => { updateProfile({ photos, interests, introduction, mbti }); onBack?.(); };

  return (
    <div className="min-h-screen bg-white pb-24">
      <BackHeader title="프로필 수정" onBack={onBack} />
      <div className="max-w-md mx-auto px-6 py-6 space-y-6">
        <div>
          <h3 className="font-bold mb-3">사진</h3>
          <div className="grid grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => {
              const photo = photos[i];
              return (
                <div key={i} className="aspect-square rounded-2xl border-2 border-dashed flex items-center justify-center relative overflow-hidden border-gray-200 bg-gray-50">
                  {photo ? (<><img src={photo.url} alt="" className="w-full h-full object-cover" /><button onClick={() => setPhotos(photos.filter(p => p.id !== photo.id))} className="absolute top-1 right-1 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center"><X className="w-4 h-4 text-white" /></button></>) : (<button onClick={() => fileRef.current?.click()} className="w-full h-full flex items-center justify-center text-gray-400"><Plus className="w-6 h-6" /></button>)}
                </div>
              );
            })}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={handlePhoto} className="hidden" />
          <button onClick={() => setShowGuide(true)} className="text-sm text-purple-600 font-medium mt-3">사진 가이드 보기</button>
        </div>
        <div>
          <label className="block font-medium mb-2">MBTI</label>
          <div className="grid grid-cols-4 gap-2">
            {MBTI_LIST.map(m => (<button key={m} onClick={() => setMbti(mbti === m ? '' : m)} className={`py-2 rounded-lg text-sm ${mbti === m ? 'bg-purple-500 text-white' : 'bg-gray-100'}`}>{m}</button>))}
          </div>
        </div>
        <div>
          <div className="flex justify-between mb-2"><label className="font-medium">관심사</label><span className="text-sm text-purple-600">{interests.length}/10</span></div>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map(i => (<button key={i} onClick={() => setInterests(interests.includes(i) ? interests.filter(x => x !== i) : interests.length < 10 ? [...interests, i] : interests)} className={`px-3 py-1.5 rounded-full text-sm ${interests.includes(i) ? 'bg-purple-500 text-white' : 'bg-gray-100'}`}>{i}</button>))}
          </div>
        </div>
        <div><label className="font-medium">자기소개</label><textarea rows={4} value={introduction} onChange={e => setIntroduction(e.target.value)} className="w-full mt-2 px-4 py-3 border border-gray-200 rounded-xl resize-none" /></div>
      </div>
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4"><Button onClick={handleSave} className="w-full">저장</Button></div>
      <PhotoGuideModal isOpen={showGuide} onClose={() => setShowGuide(false)} />
    </div>
  );
};

export const ProfileViewScreen = ({ onNavigate, onBack, onLogout }) => {
  const { user, signOut, isProfileComplete } = useAuth();
  const profile = user?.profile || {};
  const nickname = user?.nickname || profile.nickname || '사용자';

  const handleLogout = () => {
    signOut();
    onLogout?.();
  };

  if (!isProfileComplete) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <BackHeader title="프로필" onBack={onBack} />
        <div className="max-w-md mx-auto px-6 py-10 text-center">
          <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center"><Camera className="w-8 h-8 text-gray-400" /></div>
          <h3 className="font-bold mb-2">프로필을 완성해주세요</h3>
          <p className="text-sm text-gray-500 mb-6">프로필을 작성하면 클래스 예약이 가능해요</p>
          <Button onClick={() => onNavigate?.('profileSetup')}>프로필 작성하기</Button>
        </div>
        <div className="max-w-md mx-auto px-6 mt-4"><button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-3 text-gray-500"><LogOut className="w-5 h-5" />로그아웃</button></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <BackHeader title="프로필" onBack={onBack} right={<button onClick={() => onNavigate?.('profileEdit')}><Edit3 className="w-5 h-5" /></button>} />
      <div className="max-w-md mx-auto px-6 py-6 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {profile.photos?.length > 0 && (
            <div className="grid grid-cols-3 gap-0.5">
              {profile.photos.slice(0, 3).map((p, i) => (<div key={i} className={`aspect-square ${i === 0 ? 'col-span-2 row-span-2' : ''}`}><img src={p.url} alt="" className="w-full h-full object-cover" /></div>))}
            </div>
          )}
          <div className="p-5">
            <h3 className="text-xl font-bold">{nickname}</h3>
            <div className="flex flex-wrap gap-2 mt-2">{profile.interests?.slice(0, 5).map(i => <Badge key={i} variant="primary">{i}</Badge>)}</div>
            {profile.introduction && <p className="text-sm text-gray-600 mt-3 whitespace-pre-line">{profile.introduction}</p>}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <button onClick={handleLogout} className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50"><div className="flex items-center gap-3"><LogOut className="w-5 h-5 text-gray-400" /><span>로그아웃</span></div></button>
        </div>
      </div>
    </div>
  );
};

export default ProfileViewScreen;
