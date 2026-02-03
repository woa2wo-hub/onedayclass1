import React, { useState, useMemo } from 'react';
import { Heart, Calendar, Clock, MapPin, Star, ArrowLeft, Search, X, ChevronDown, ChevronUp, SlidersHorizontal, MessageCircle, Users, Check, Sparkles, AlertCircle } from 'lucide-react';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { BottomNav, Modal, Button, EmptyState, LoadingSpinner, StarRating, BackHeader } from './components/CommonUI';
import AuthScreen from './components/AuthScreen';
import { ProfileSetupScreen, ProfileEditScreen, ProfileViewScreen } from './components/ProfileScreen';
import { ReviewList, ReviewWriteModal } from './components/ReviewSystem';
import { DUMMY_CLASSES, SORT_OPTIONS, getEnrollmentText, getShortStatus, isClosingSoon, formatDate, getEarliest } from './data/dummyData';

const ScheduleModal = ({ isOpen, onClose, classItem, onSelect }) => {
  if (!isOpen || !classItem) return null;
  const available = classItem.schedules.filter(s => s.currentEnrollment < s.maxCapacity);
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="날짜 선택">
      <div className="p-4 space-y-3">
        {available.length === 0 ? <p className="text-center text-gray-500 py-4">예약 가능한 일정이 없습니다</p> : available.map(s => (
          <button key={s.id} onClick={() => { onSelect(s); onClose(); }} className="w-full flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50">
            <div><div className="font-medium">{formatDate(s.date, s.time)}</div><div className="text-sm text-gray-500">{getShortStatus(s.currentEnrollment, s.maxCapacity)}</div></div>
          </button>
        ))}
      </div>
    </Modal>
  );
};

const ClassCard = ({ c, onView, onFavorite, isFav }) => {
  const [showSchedule, setShowSchedule] = useState(false);
  const [schedule, setSchedule] = useState(() => getEarliest(c.schedules));
  const remaining = schedule.maxCapacity - schedule.currentEnrollment;
  const closing = isClosingSoon(schedule);
  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <div onClick={() => onView(c, schedule)} className="cursor-pointer">
        <div className="relative">
          <img src={c.image} alt={c.title} className="w-full h-44 object-cover" />
          <div className="absolute top-3 left-3 flex gap-2">
            <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${c.type === 'group' ? 'bg-white/90' : 'bg-purple-500 text-white'}`}>{c.type === 'group' ? '그룹' : '1:1'}</span>
            {closing && <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-amber-500 text-white">곧 마감</span>}
          </div>
          <button onClick={e => { e.stopPropagation(); onFavorite(c.id); }} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center">
            <Heart className={`w-5 h-5 ${isFav ? 'text-red-500 fill-red-500' : 'text-gray-600'}`} />
          </button>
        </div>
        <div className="p-4">
          <h3 className="font-bold">{c.title}</h3>
          <p className="text-sm text-gray-500">{c.subtitle}</p>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-2"><MapPin className="w-4 h-4" />{c.location}</div>
          <div className="flex items-center gap-1.5 text-sm mt-1">
            <Clock className="w-4 h-4 text-gray-400" /><span>{formatDate(schedule.date, schedule.time)}</span>
            <span className={`ml-auto text-xs px-2 py-0.5 rounded ${remaining <= 0 ? 'bg-gray-200 text-gray-500' : 'bg-green-100 text-green-700'}`}>{getShortStatus(schedule.currentEnrollment, schedule.maxCapacity)}</span>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t">
            <div className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-400 fill-yellow-400" /><span className="text-sm font-medium">{c.rating}</span><span className="text-xs text-gray-400">({c.reviewCount})</span></div>
            <span className="font-bold">{c.totalPrice.toLocaleString()}원</span>
          </div>
        </div>
      </div>
      <div className="px-4 pb-4 flex gap-3">
        <button onClick={(e) => { e.stopPropagation(); setShowSchedule(true); }} className="flex-1 py-3 text-sm font-medium border border-gray-300 rounded-xl hover:bg-gray-50">다른 날짜 선택</button>
        <button onClick={() => onView(c, schedule)} className="flex-1 py-3 text-sm font-medium bg-purple-500 text-white rounded-xl hover:bg-purple-600">상세보기</button>
      </div>
      <ScheduleModal isOpen={showSchedule} onClose={() => setShowSchedule(false)} classItem={c} onSelect={setSchedule} />
    </div>
  );
};

const AppContent = () => {
  const { user, isAuthenticated, isProfileComplete, isLoading, favorites, toggleFavorite } = useAuth();
  const [screen, setScreen] = useState('login');
  const [signupData, setSignupData] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date_asc');
  const [hideFull, setHideFull] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [myClasses, setMyClasses] = useState([]);
  const [completedClasses, setCompletedClasses] = useState([]);
  const [matches, setMatches] = useState([]);
  const [showSort, setShowSort] = useState(false);
  const [showPriceDetail, setShowPriceDetail] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [reviewWritten, setReviewWritten] = useState(false);
  const [mySelections, setMySelections] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [showDetailSchedule, setShowDetailSchedule] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  const getTimeRemaining = (completedAt, limitHours) => {
    if (!completedAt) return { expired: true, remaining: 0 };
    const now = new Date();
    const completed = new Date(completedAt);
    const diff = limitHours * 60 * 60 * 1000 - (now - completed);
    return { expired: diff <= 0, remaining: Math.max(0, Math.floor(diff / (1000 * 60 * 60))) };
  };

  const handleDemo = () => {
    setIsDemo(true);
    setSignupData({ phone: '010-1234-5678', password: 'demo123' });
    setScreen('profileSetup');
  };

  const handleAuthSuccess = (type, data) => {
    if (type === 'signup') { setSignupData(data); setScreen('profileSetup'); }
    else if (isProfileComplete) setScreen('home');
    else setScreen('profileSetup');
  };

  const handleFavorite = (id) => { if (isAuthenticated) toggleFavorite(id); };
  const viewDetail = (c, schedule) => { setSelectedClass(c); setSelectedSchedule(schedule || getEarliest(c.schedules)); setScreen('detail'); };
  
  const bookClass = () => {
    if (!isProfileComplete) { setScreen('profileSetup'); return; }
    setMyClasses([...myClasses, { ...selectedClass, schedule: selectedSchedule }]);
    alert(`${selectedClass.title} 예약 완료!`);
    setScreen('mypage');
  };

  const completeClass = (c) => {
    const completedAt = new Date().toISOString();
    // 클래스 타입에 따라 참가자 수 조정 (그룹: 최대 3명, 1:1: 1명)
    const participants = c.type === 'group' ? [
      { id: 1, name: '민지', photo: '👩', intro: '반가워요! 오늘 클래스 재밌었어요', selectedMe: true },
      { id: 2, name: '서준', photo: '👨', intro: '다음에 또 만나요~', selectedMe: false },
      { id: 3, name: '하은', photo: '👩', intro: '좋은 시간이었어요!', selectedMe: false },
    ] : [
      { id: 1, name: '민지', photo: '👩', intro: '반가워요! 오늘 클래스 재밌었어요', selectedMe: true },
    ];
    setCompletedClasses([...completedClasses, { ...c, participants, completedAt }]);
    setMyClasses(myClasses.filter(x => x.id !== c.id));
    setSelectedClass({ ...c, participants, completedAt });
    setReviewWritten(false);
    setMySelections([]);
    setScreen('afterClass');
  };

  const handleReviewSubmit = () => {
    setReviewWritten(true);
    setShowReview(false);
  };

  const handleSelectParticipant = (p) => {
    // 단일 선택 - 같은 사람 클릭하면 해제, 다른 사람 클릭하면 교체
    if (mySelections.find(x => x.id === p.id)) {
      setMySelections([]);
    } else {
      setMySelections([p]);
    }
  };

  const confirmSelection = () => {
    if (mySelections.length === 0) return;
    const selected = mySelections[0];
    // 쌍방 선택 확인 - 상대방도 나를 선택했는지 체크
    if (selected.selectedMe) {
      // 매칭 성공!
      setMatches([...matches, selected]);
      alert(`🎉 ${selected.name}님과 매칭되었습니다!`);
      setScreen('chat');
    } else {
      // 매칭 실패 - 상대방은 나를 선택하지 않음
      alert(`${selected.name}님에게 관심을 표현했습니다.\n상대방도 회원님을 선택하면 대화가 시작됩니다.`);
    }
    setMySelections([]);
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    setMessages(prev => [...prev, { text: chatInput, sender: 'me', time: new Date() }]);
    setChatInput('');
  };

  const filteredClasses = useMemo(() => {
    let result = [...DUMMY_CLASSES];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c => c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.location.toLowerCase().includes(q));
    }
    if (filter === 'group') result = result.filter(c => c.type === 'group');
    else if (filter === '1on1') result = result.filter(c => c.type === '1on1');
    if (hideFull) result = result.filter(c => { const s = getEarliest(c.schedules); return s.currentEnrollment < s.maxCapacity; });
    result.sort((a, b) => {
      const sa = getEarliest(a.schedules), sb = getEarliest(b.schedules);
      if (sortBy === 'date_asc') return new Date(sa.date) - new Date(sb.date);
      if (sortBy === 'review_desc') return b.rating - a.rating;
      if (sortBy === 'price_desc') return b.totalPrice - a.totalPrice;
      if (sortBy === 'price_asc') return a.totalPrice - b.totalPrice;
      return 0;
    });
    return result;
  }, [searchQuery, filter, sortBy, hideFull]);

  const favoriteClasses = useMemo(() => DUMMY_CLASSES.filter(c => favorites.includes(c.id)), [favorites]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;

  // 로그인 화면
  if (screen === 'login') {
    return <AuthScreen onSuccess={handleAuthSuccess} onSkip={() => setScreen('home')} onDemo={handleDemo} />;
  }

  // 프로필 설정
  if (screen === 'profileSetup') {
    return <ProfileSetupScreen onComplete={() => setScreen('home')} onBack={() => setScreen('login')} initialData={signupData} isDemo={isDemo} />;
  }

  // 프로필 수정
  if (screen === 'profileEdit') {
    return <ProfileEditScreen onBack={() => setScreen('profile')} />;
  }

  // 프로필 보기
  if (screen === 'profile') {
    return <ProfileViewScreen onNavigate={setScreen} onBack={() => setScreen('home')} onLogout={() => setScreen('login')} />;
  }

  // 상세 화면
  if (screen === 'detail' && selectedClass) {
    const remaining = selectedSchedule.maxCapacity - selectedSchedule.currentEnrollment;
    const closing = isClosingSoon(selectedSchedule);
    return (
      <div className="min-h-screen bg-white pb-24">
        <div className="relative h-64">
          <img src={selectedClass.image} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <button onClick={() => setScreen('home')} className="absolute top-4 left-4 bg-white/90 rounded-full p-2"><ArrowLeft className="w-5 h-5" /></button>
          <button onClick={() => handleFavorite(selectedClass.id)} className="absolute top-4 right-4 bg-white/90 rounded-full p-2"><Heart className={`w-5 h-5 ${favorites.includes(selectedClass.id) ? 'text-red-500 fill-red-500' : ''}`} /></button>
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex gap-2 mb-2">
              <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${selectedClass.type === 'group' ? 'bg-white/90' : 'bg-purple-500 text-white'}`}>{selectedClass.type === 'group' ? '그룹' : '1:1'}</span>
              {closing && <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-amber-500 text-white">곧 마감</span>}
            </div>
            <h2 className="text-2xl font-bold text-white">{selectedClass.title}</h2>
          </div>
        </div>
        <div className="max-w-md mx-auto px-6 py-6 space-y-6">
          <p className="text-gray-600">{selectedClass.description}</p>
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Calendar className="w-5 h-5 text-gray-400" /><span className="font-medium">{formatDate(selectedSchedule.date, selectedSchedule.time)}</span></div><button onClick={() => setShowDetailSchedule(true)} className="text-sm text-purple-600 font-medium">변경</button></div>
            <div className="flex items-center gap-2"><MapPin className="w-5 h-5 text-gray-400" /><span>{selectedClass.location}</span></div>
            <div className="flex items-center gap-2"><Users className="w-5 h-5 text-gray-400" /><span className={remaining <= 0 ? 'text-gray-500' : ''}>{getEnrollmentText(selectedSchedule.currentEnrollment, selectedSchedule.maxCapacity, selectedClass.type)}</span></div>
          </div>
          <div><h3 className="font-bold mb-3">후기</h3><ReviewList reviews={selectedClass.reviews} rating={selectedClass.rating} reviewCount={selectedClass.reviewCount} /></div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between items-center"><span className="font-bold">총 결제 금액</span><span className="font-bold text-lg">{selectedClass.totalPrice.toLocaleString()}원</span></div>
            <button onClick={() => setShowPriceDetail(!showPriceDetail)} className="flex items-center gap-1 text-sm text-gray-500 mt-2">결제 상세 내역 {showPriceDetail ? '접기' : '보기'}{showPriceDetail ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</button>
            {showPriceDetail && <div className="mt-3 pt-3 border-t space-y-2 text-sm"><div className="flex justify-between"><span className="text-gray-600">클래스 비용</span><span>{selectedClass.basePrice.toLocaleString()}원</span></div><div className="flex justify-between"><span className="text-gray-600">플랫폼 수수료</span><span>{selectedClass.platformFee.toLocaleString()}원</span></div></div>}
          </div>
        </div>
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">{remaining > 0 ? <Button onClick={bookClass} className="w-full">예약하기</Button> : <div className="w-full py-4 bg-gray-200 text-gray-500 rounded-xl text-center font-medium">마감</div>}</div>
        <ScheduleModal isOpen={showDetailSchedule} onClose={() => setShowDetailSchedule(false)} classItem={selectedClass} onSelect={setSelectedSchedule} />
      </div>
    );
  }

  // 내 클래스
  if (screen === 'mypage') {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-white px-6 py-6"><h2 className="text-xl font-bold">내 클래스</h2></div>
        <div className="max-w-md mx-auto px-6 py-6">
          {myClasses.length === 0 ? <EmptyState icon={Calendar} title="예약된 클래스가 없습니다" description="클래스를 둘러보세요" action={<Button onClick={() => setScreen('home')}>클래스 보기</Button>} /> : <div className="space-y-3">{myClasses.map((c, i) => <div key={i} className="bg-white rounded-xl p-4 shadow-sm"><div className="flex gap-3"><img src={c.image} alt="" className="w-16 h-16 rounded-lg object-cover" /><div className="flex-1"><div className="font-bold">{c.title}</div><div className="text-sm text-gray-500">{formatDate(c.schedule.date, c.schedule.time)}</div></div></div><button onClick={() => completeClass(c)} className="w-full mt-3 py-2 bg-gray-100 rounded-lg text-sm">완료 (테스트)</button></div>)}</div>}
        </div>
        <BottomNav current="mypage" onChange={setScreen} matchCount={matches.length} isAuthenticated={isAuthenticated} />
      </div>
    );
  }

  // 클래스 완료 후
  if (screen === 'afterClass') {
    const reviewTime = getTimeRemaining(selectedClass?.completedAt, 24);
    const chatTime = getTimeRemaining(selectedClass?.completedAt, 48);
    const participants = selectedClass?.participants || [];
    
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white pb-20">
        <BackHeader title="클래스 완료" onBack={() => setScreen('mypage')} />
        <div className="max-w-md mx-auto px-6 py-6 space-y-6">
          {/* 후기 작성 */}
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold mb-3">클래스 어떠셨나요?</h3>
            {reviewTime.expired ? (
              <div className="flex items-center gap-2 text-gray-500 text-sm"><AlertCircle className="w-4 h-4" />후기 작성 시간이 만료되었습니다</div>
            ) : reviewWritten ? (
              <div className="flex items-center gap-2 text-green-600 text-sm"><Check className="w-4 h-4" />후기 작성 완료!</div>
            ) : (
              <>
                <p className="text-xs text-gray-500 mb-3">클래스 완료 후 24시간 이내 작성 가능 (남은 시간: {reviewTime.remaining}시간)</p>
                <Button variant="secondary" onClick={() => setShowReview(true)}>후기 작성하기</Button>
              </>
            )}
          </div>

          {/* 참가자 선택 안내 */}
          <div className="bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl p-5 text-white">
            <div className="flex items-center gap-2 mb-2"><Sparkles className="w-5 h-5" /><h3 className="font-bold">대화 이어가기</h3></div>
            <p className="text-white/90 text-sm">마음에 드는 참가자를 선택하세요</p>
            <p className="text-white/70 text-xs mt-1">서로 선택하면 대화가 시작됩니다!</p>
            {chatTime.expired && <p className="text-white/70 text-xs mt-2">⏰ 선택 가능 시간이 만료되었습니다</p>}
            {!chatTime.expired && <p className="text-white/70 text-xs mt-2">남은 시간: {chatTime.remaining}시간</p>}
          </div>

          {/* 나를 선택한 참가자 (멤버십 필요) */}
          <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><Heart className="w-5 h-5 text-pink-500" /><span className="font-bold text-sm">나를 선택한 참가자</span></div>
              <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full">멤버십 전용</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">누가 나를 선택했는지 궁금하다면?<br />멤버십 가입 후 확인하세요!</p>
          </div>

          {/* 참가자 목록 */}
          {reviewWritten && !chatTime.expired && (
            <div className="space-y-3">
              <h4 className="font-bold text-sm text-gray-700">함께한 참가자 ({participants.length}명)</h4>
              {participants.map(p => (
                <div 
                  key={p.id} 
                  onClick={() => handleSelectParticipant(p)} 
                  className={`bg-white rounded-xl p-4 flex items-center gap-3 cursor-pointer shadow-sm transition-all ${mySelections.find(x => x.id === p.id) ? 'ring-2 ring-purple-500 bg-purple-50' : 'hover:bg-gray-50'}`}
                >
                  <div className="text-3xl">{p.photo}</div>
                  <div className="flex-1">
                    <div className="font-bold">{p.name}</div>
                    <div className="text-sm text-gray-500">{p.intro}</div>
                  </div>
                  {mySelections.find(x => x.id === p.id) && <Check className="w-5 h-5 text-purple-500" />}
                </div>
              ))}
            </div>
          )}

          {/* 후기 작성 전 안내 */}
          {!reviewWritten && !reviewTime.expired && (
            <div className="bg-gray-100 rounded-xl p-4 text-center text-gray-500 text-sm">
              <Users className="w-5 h-5 mx-auto mb-2" />
              후기를 작성하면 참가자를 선택할 수 있습니다
            </div>
          )}

          {/* 시간 만료 */}
          {chatTime.expired && (
            <div className="bg-gray-100 rounded-xl p-4 text-center text-gray-500 text-sm">
              <AlertCircle className="w-5 h-5 mx-auto mb-2" />
              이용 시간이 만료되었습니다<br />클래스 완료 후 48시간 이내에만 선택할 수 있습니다
            </div>
          )}

          {/* 선택 확인 버튼 */}
          {!chatTime.expired && reviewWritten && mySelections.length > 0 && (
            <Button onClick={confirmSelection} className="w-full">
              {mySelections[0].name}님 선택하기
            </Button>
          )}
        </div>
        <ReviewWriteModal isOpen={showReview} onClose={() => setShowReview(false)} classInfo={selectedClass} onSubmit={handleReviewSubmit} />
      </div>
    );
  }

  // 채팅 화면
  if (screen === 'chat') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col pb-20">
        <div className="bg-white border-b px-6 py-4">
          <h2 className="text-xl font-bold">대화</h2>
          {matches.length > 0 && <p className="text-sm text-gray-500">{matches[0]?.name}님과 대화 중</p>}
        </div>
        {matches.length === 0 ? (
          <EmptyState icon={MessageCircle} title="매칭된 사람이 없습니다" description="클래스 후 대화를 이어가보세요" />
        ) : (
          <>
            <div className="flex-1 p-4 space-y-3 overflow-y-auto">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] px-4 py-2 rounded-2xl ${m.sender === 'me' ? 'bg-gray-900 text-white' : 'bg-white'}`}>{m.text}</div>
                </div>
              ))}
            </div>
            <div className="bg-white border-t p-4">
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={chatInput} 
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) sendMessage(); }}
                  placeholder="메시지 입력" 
                  className="flex-1 border rounded-xl px-4 py-2" 
                />
                <Button onClick={sendMessage}>전송</Button>
              </div>
            </div>
          </>
        )}
        <BottomNav current="chat" onChange={setScreen} matchCount={matches.length} isAuthenticated={isAuthenticated} />
      </div>
    );
  }

  // 찜 화면
  if (screen === 'favorites') {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-white border-b px-6 py-4"><h2 className="text-xl font-bold">찜한 클래스</h2></div>
        <div className="max-w-md mx-auto px-4 py-4">
          {favoriteClasses.length === 0 ? <EmptyState icon={Heart} title="찜한 클래스가 없습니다" description="마음에 드는 클래스를 찜해보세요" action={<Button onClick={() => setScreen('home')}>클래스 보기</Button>} /> : <div className="space-y-4">{favoriteClasses.map(c => <ClassCard key={c.id} c={c} onView={viewDetail} onFavorite={handleFavorite} isFav={true} />)}</div>}
        </div>
        <BottomNav current="favorites" onChange={setScreen} matchCount={matches.length} isAuthenticated={isAuthenticated} />
      </div>
    );
  }

  // 홈 화면 (기본)
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="sticky top-0 z-20 bg-white border-b">
        <div className="max-w-md mx-auto px-4 pt-3 pb-3">
          <div className="relative mb-3">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="클래스, 카테고리, 지역 검색" 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-10 py-3 rounded-full border bg-white focus:outline-none focus:ring-2 focus:ring-purple-500" 
            />
            {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2"><X className="w-5 h-5 text-gray-400" /></button>}
          </div>
          <div className="flex items-center justify-between">
            <div className="flex gap-4">
              {[{id:'all',l:'전체'},{id:'group',l:'그룹'},{id:'1on1',l:'1:1'}].map(t => <button key={t.id} onClick={() => setFilter(t.id)} className={`pb-2 text-sm ${filter === t.id ? 'font-semibold border-b-2 border-gray-900' : 'text-gray-500'}`}>{t.l}</button>)}
            </div>
            <button onClick={() => setShowSort(true)} className="flex items-center gap-1 text-sm text-gray-600"><SlidersHorizontal className="w-4 h-4" />{SORT_OPTIONS.find(o => o.id === sortBy)?.name}</button>
          </div>
        </div>
      </div>
      <div className="max-w-md mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-600">{filteredClasses.length}개</span>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hideFull} onChange={e => setHideFull(e.target.checked)} className="rounded" />마감 숨기기</label>
        </div>
        {filteredClasses.length === 0 ? <EmptyState icon={Search} title="검색 결과 없음" description="다른 검색어를 시도해보세요" /> : <div className="space-y-4">{filteredClasses.map(c => <ClassCard key={c.id} c={c} onView={viewDetail} onFavorite={handleFavorite} isFav={favorites.includes(c.id)} />)}</div>}
      </div>
      <Modal isOpen={showSort} onClose={() => setShowSort(false)} title="정렬">
        <div className="p-4 space-y-2">{SORT_OPTIONS.map(o => <button key={o.id} onClick={() => { setSortBy(o.id); setShowSort(false); }} className={`w-full text-left px-4 py-3 rounded-xl ${sortBy === o.id ? 'bg-purple-100 text-purple-700' : 'hover:bg-gray-100'}`}>{o.name}</button>)}</div>
      </Modal>
      <BottomNav current="home" onChange={setScreen} matchCount={matches.length} isAuthenticated={isAuthenticated} />
    </div>
  );
};

const App = () => <AuthProvider><AppContent /></AuthProvider>;
export default App;
