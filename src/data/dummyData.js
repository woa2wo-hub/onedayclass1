// 원데이 앱 v4.0 - 데이터 및 비즈니스 로직

export const getEnrollmentText = (current, max, type) => {
  const remaining = max - current;
  if (remaining <= 0) return '마감';
  if (type === '1on1') return `잔여석 ${remaining}석`;
  return `현재 ${current}명 / 최대 ${max}명 · 잔여석 ${remaining}석`;
};

export const getShortStatus = (current, max) => {
  const remaining = max - current;
  return remaining <= 0 ? '마감' : `잔여석 ${remaining}석`;
};

export const isClosingSoon = (schedule) => {
  const d = new Date(schedule.date);
  const diff = Math.ceil((d - new Date()) / (1000 * 60 * 60 * 24));
  return diff >= 0 && diff <= 3 && schedule.currentEnrollment >= schedule.maxCapacity - 1;
};

export const formatDate = (date, time) => {
  const d = new Date(date);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const w = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
  return `${m}.${day}(${w}) ${time}`;
};

export const getEarliest = (schedules) => {
  const now = new Date();
  const avail = schedules.filter(s => new Date(s.date) >= now && s.currentEnrollment < s.maxCapacity);
  return avail.sort((a, b) => new Date(a.date) - new Date(b.date))[0] || schedules[0];
};

export const DUMMY_CLASSES = [
  {
    id: 1, type: 'group', title: '한남동 핸드드립 커피', subtitle: '원두 향기와 함께하는 오후',
    host: '커피공방 서울', location: '서울 용산구', category: '커피',
    basePrice: 30000, platformFee: 5000, totalPrice: 35000,
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400',
    description: '직접 원두를 갈고 드립하며 커피의 향과 맛을 느껴보세요.',
    rating: 4.8, reviewCount: 24,
    schedules: [
      { id: 's1-1', date: '2026-02-03', time: '14:00', currentEnrollment: 3, maxCapacity: 4 },
      { id: 's1-2', date: '2026-02-05', time: '14:00', currentEnrollment: 1, maxCapacity: 4 },
    ],
    reviews: [{ id: 1, userName: '서*연', rating: 5, text: '정말 좋은 시간!', createdAt: '2026-01-20' }]
  },
  {
    id: 2, type: '1on1', title: '성수동 도자기 공방', subtitle: '손끝으로 빚는 작품',
    host: '클레이 스튜디오', location: '서울 성동구', category: '도자기',
    basePrice: 60000, platformFee: 15000, totalPrice: 75000,
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=400',
    description: '흙을 만지며 집중하는 시간.',
    rating: 4.9, reviewCount: 18,
    schedules: [
      { id: 's2-1', date: '2026-02-04', time: '15:00', currentEnrollment: 1, maxCapacity: 2 },
      { id: 's2-2', date: '2026-02-08', time: '15:00', currentEnrollment: 0, maxCapacity: 2 },
    ],
    reviews: []
  },
  {
    id: 3, type: 'group', title: '이태원 와인 테이스팅', subtitle: '와인과 함께하는 저녁',
    host: '와인바 루나', location: '서울 용산구', category: '요리',
    basePrice: 35000, platformFee: 5250, totalPrice: 40250,
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400',
    description: '소믈리에가 소개하는 와인 이야기.',
    rating: 4.7, reviewCount: 31,
    schedules: [{ id: 's3-1', date: '2026-02-06', time: '19:00', currentEnrollment: 2, maxCapacity: 4 }],
    reviews: []
  },
  {
    id: 4, type: 'group', title: '북촌 한옥 쿠킹', subtitle: '전통 한식을 함께',
    host: '한옥 요리학교', location: '서울 종로구', category: '요리',
    basePrice: 45000, platformFee: 6750, totalPrice: 51750,
    image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400',
    description: '아름다운 한옥에서 전통 한식을 배워보세요.',
    rating: 4.6, reviewCount: 15,
    schedules: [
      { id: 's4-1', date: '2026-02-07', time: '11:00', currentEnrollment: 4, maxCapacity: 4 },
      { id: 's4-2', date: '2026-02-14', time: '11:00', currentEnrollment: 2, maxCapacity: 4 },
    ],
    reviews: []
  },
  {
    id: 5, type: '1on1', title: '청담동 플라워 클래스', subtitle: '계절 꽃으로 만드는 부케',
    host: '플로리스트 유나', location: '서울 강남구', category: '플라워',
    basePrice: 70000, platformFee: 17500, totalPrice: 87500,
    image: 'https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=400',
    description: '나만의 부케를 만들어보세요.',
    rating: 5.0, reviewCount: 8,
    schedules: [{ id: 's5-1', date: '2026-02-09', time: '14:00', currentEnrollment: 0, maxCapacity: 2 }],
    reviews: []
  },
  {
    id: 6, type: 'group', title: '홍대 스케치 드로잉', subtitle: '연필 한 자루로 그리는 세상',
    host: '아트스튜디오', location: '서울 마포구', category: '미술',
    basePrice: 25000, platformFee: 3750, totalPrice: 28750,
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400',
    description: '미술 초보도 OK!',
    rating: 4.5, reviewCount: 22,
    schedules: [{ id: 's6-1', date: '2026-02-08', time: '16:00', currentEnrollment: 3, maxCapacity: 4 }],
    reviews: []
  },
];

export const REGIONS = [
  // 서울
  { id: 'seoul-gangnam', city: '서울', district: '강남구' },
  { id: 'seoul-seocho', city: '서울', district: '서초구' },
  { id: 'seoul-yongsan', city: '서울', district: '용산구' },
  { id: 'seoul-mapo', city: '서울', district: '마포구' },
  { id: 'seoul-seongdong', city: '서울', district: '성동구' },
  { id: 'seoul-jongno', city: '서울', district: '종로구' },
  { id: 'seoul-songpa', city: '서울', district: '송파구' },
  { id: 'seoul-gangdong', city: '서울', district: '강동구' },
  { id: 'seoul-gwanak', city: '서울', district: '관악구' },
  { id: 'seoul-dongjak', city: '서울', district: '동작구' },
  { id: 'seoul-yeongdeungpo', city: '서울', district: '영등포구' },
  { id: 'seoul-gangseo', city: '서울', district: '강서구' },
  { id: 'seoul-yangcheon', city: '서울', district: '양천구' },
  { id: 'seoul-guro', city: '서울', district: '구로구' },
  { id: 'seoul-geumcheon', city: '서울', district: '금천구' },
  { id: 'seoul-nowon', city: '서울', district: '노원구' },
  { id: 'seoul-dobong', city: '서울', district: '도봉구' },
  { id: 'seoul-gangbuk', city: '서울', district: '강북구' },
  { id: 'seoul-seongbuk', city: '서울', district: '성북구' },
  { id: 'seoul-jungnang', city: '서울', district: '중랑구' },
  { id: 'seoul-dongdaemun', city: '서울', district: '동대문구' },
  { id: 'seoul-gwangjin', city: '서울', district: '광진구' },
  { id: 'seoul-junggu', city: '서울', district: '중구' },
  { id: 'seoul-seodaemun', city: '서울', district: '서대문구' },
  { id: 'seoul-eunpyeong', city: '서울', district: '은평구' },
  // 경기
  { id: 'gyeonggi-suwon', city: '경기', district: '수원시' },
  { id: 'gyeonggi-seongnam', city: '경기', district: '성남시' },
  { id: 'gyeonggi-goyang', city: '경기', district: '고양시' },
  { id: 'gyeonggi-yongin', city: '경기', district: '용인시' },
  { id: 'gyeonggi-bucheon', city: '경기', district: '부천시' },
  { id: 'gyeonggi-ansan', city: '경기', district: '안산시' },
  { id: 'gyeonggi-anyang', city: '경기', district: '안양시' },
  { id: 'gyeonggi-namyangju', city: '경기', district: '남양주시' },
  { id: 'gyeonggi-hwaseong', city: '경기', district: '화성시' },
  { id: 'gyeonggi-uijeongbu', city: '경기', district: '의정부시' },
  { id: 'gyeonggi-siheung', city: '경기', district: '시흥시' },
  { id: 'gyeonggi-paju', city: '경기', district: '파주시' },
  { id: 'gyeonggi-gwangmyeong', city: '경기', district: '광명시' },
  { id: 'gyeonggi-gimpo', city: '경기', district: '김포시' },
  { id: 'gyeonggi-gunpo', city: '경기', district: '군포시' },
  { id: 'gyeonggi-hanam', city: '경기', district: '하남시' },
  { id: 'gyeonggi-osan', city: '경기', district: '오산시' },
  { id: 'gyeonggi-icheon', city: '경기', district: '이천시' },
  { id: 'gyeonggi-anseong', city: '경기', district: '안성시' },
  { id: 'gyeonggi-gwacheon', city: '경기', district: '과천시' },
  // 인천
  { id: 'incheon-namdong', city: '인천', district: '남동구' },
  { id: 'incheon-bupyeong', city: '인천', district: '부평구' },
  { id: 'incheon-seo', city: '인천', district: '서구' },
  { id: 'incheon-yeonsu', city: '인천', district: '연수구' },
  { id: 'incheon-jung', city: '인천', district: '중구' },
  { id: 'incheon-dong', city: '인천', district: '동구' },
  { id: 'incheon-michuhol', city: '인천', district: '미추홀구' },
  { id: 'incheon-gyeyang', city: '인천', district: '계양구' },
  // 부산
  { id: 'busan-haeundae', city: '부산', district: '해운대구' },
  { id: 'busan-suyeong', city: '부산', district: '수영구' },
  { id: 'busan-nam', city: '부산', district: '남구' },
  { id: 'busan-dong', city: '부산', district: '동구' },
  { id: 'busan-busanjin', city: '부산', district: '부산진구' },
  { id: 'busan-yeonje', city: '부산', district: '연제구' },
  { id: 'busan-saha', city: '부산', district: '사하구' },
  { id: 'busan-geumjeong', city: '부산', district: '금정구' },
  // 대구
  { id: 'daegu-jung', city: '대구', district: '중구' },
  { id: 'daegu-dong', city: '대구', district: '동구' },
  { id: 'daegu-seo', city: '대구', district: '서구' },
  { id: 'daegu-nam', city: '대구', district: '남구' },
  { id: 'daegu-buk', city: '대구', district: '북구' },
  { id: 'daegu-suseong', city: '대구', district: '수성구' },
  { id: 'daegu-dalseo', city: '대구', district: '달서구' },
  // 대전
  { id: 'daejeon-seo', city: '대전', district: '서구' },
  { id: 'daejeon-jung', city: '대전', district: '중구' },
  { id: 'daejeon-dong', city: '대전', district: '동구' },
  { id: 'daejeon-yuseong', city: '대전', district: '유성구' },
  { id: 'daejeon-daedeok', city: '대전', district: '대덕구' },
  // 광주
  { id: 'gwangju-dong', city: '광주', district: '동구' },
  { id: 'gwangju-seo', city: '광주', district: '서구' },
  { id: 'gwangju-nam', city: '광주', district: '남구' },
  { id: 'gwangju-buk', city: '광주', district: '북구' },
  { id: 'gwangju-gwangsan', city: '광주', district: '광산구' },
  // 울산
  { id: 'ulsan-jung', city: '울산', district: '중구' },
  { id: 'ulsan-nam', city: '울산', district: '남구' },
  { id: 'ulsan-dong', city: '울산', district: '동구' },
  { id: 'ulsan-buk', city: '울산', district: '북구' },
  // 세종
  { id: 'sejong', city: '세종', district: '세종시' },
  // 제주
  { id: 'jeju-jeju', city: '제주', district: '제주시' },
  { id: 'jeju-seogwipo', city: '제주', district: '서귀포시' },
];

export const SORT_OPTIONS = [
  { id: 'date_asc', name: '가까운 일정 순' },
  { id: 'review_desc', name: '리뷰 높은 순' },
  { id: 'price_desc', name: '가격 높은 순' },
  { id: 'price_asc', name: '가격 낮은 순' },
];

export const COMPANY_TYPES = ['대기업', '중견기업', '중소기업', '스타트업', '외국계', '공기업/공공기관', '프리랜서', '자영업', '학생', '기타'];

export const JOB_TYPES = ['개발/IT', '디자인', '기획/전략', '마케팅/광고', '영업/세일즈', '인사/총무', '재무/회계', '연구/R&D', '생산/제조', '서비스/고객지원', '교육', '의료/보건', '법률', '미디어/콘텐츠', '기타'];

export const BIRTH_YEARS = (() => {
  const currentYear = new Date().getFullYear();
  const minAge = 20;
  const maxAge = 49;
  return Array.from({ length: maxAge - minAge + 1 }, (_, i) => currentYear - minAge - i);
})();

export const MBTI_LIST = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];

export const INTERESTS = ['커피', '와인', '요리', '베이킹', '운동', '요가', '등산', '여행', '사진', '그림', '음악', '영화', '독서', '전시', '공예'];

export const INTRO_EXAMPLES = {
  ENFP: ['새로운 경험을 좋아하고 사람들과 이야기하는 걸 즐겨요!', '호기심이 많고 항상 재미있는 것을 찾아다녀요', '긍정 에너지 뿜뿜! 함께하면 즐거워요'],
  ENFJ: ['사람들과 함께 성장하는 시간을 좋아해요', '따뜻한 대화와 깊은 교감을 나누고 싶어요', '새로운 인연을 소중히 여기는 사람이에요'],
  INFP: ['조용히 취미를 즐기며 마음 맞는 사람을 만나고 싶어요', '감성적인 시간을 함께 보내고 싶어요', '책과 음악, 그리고 좋은 대화를 좋아해요'],
  INFJ: ['깊이 있는 대화와 의미 있는 만남을 추구해요', '조용하지만 진심 어린 교류를 원해요', '서로에게 영감을 주는 시간이 좋아요'],
  ENTP: ['새롭고 독특한 것들에 관심이 많아요', '재치 있는 대화를 즐기고 아이디어 나누기 좋아해요', '호기심 천국! 뭐든 해보고 싶어요'],
  ENTJ: ['목표를 향해 함께 성장할 사람을 찾아요', '효율적이면서도 의미 있는 시간을 좋아해요', '당당하고 솔직한 대화를 선호해요'],
  INTP: ['지적인 대화와 새로운 배움을 좋아해요', '조용히 취미를 공유할 사람을 찾아요', '분석적이지만 호기심 많은 사람이에요'],
  INTJ: ['깊이 있는 대화와 진지한 관계를 추구해요', '목표 지향적이고 성장을 중요시해요', '진솔한 대화를 나눌 수 있으면 좋겠어요'],
  ESFP: ['즐거운 시간을 함께할 사람을 찾아요!', '분위기 메이커! 함께하면 심심할 틈이 없어요', '새로운 사람 만나는 걸 좋아해요'],
  ESTP: ['액티브한 활동과 새로운 도전을 좋아해요', '즉흥적이고 에너지 넘치는 시간을 원해요', '재미있고 활기찬 만남이 좋아요'],
  ISFP: ['예술적인 감성을 공유하고 싶어요', '조용하지만 따뜻한 시간을 좋아해요', '자연과 아름다운 것들을 함께 즐겨요'],
  ISTP: ['실용적이고 차분한 대화를 좋아해요', '만들기와 체험 활동에 관심이 많아요', '말보다 행동으로 보여주는 타입이에요'],
  ESFJ: ['사람들과 함께하는 따뜻한 시간을 좋아해요', '배려심 있고 친근한 분위기를 만들어요', '새로운 친구를 사귀는 걸 즐겨요'],
  ESTJ: ['계획적이고 신뢰할 수 있는 사람이에요', '함께 목표를 향해 나아가고 싶어요', '책임감 있고 성실한 만남을 원해요'],
  ISFJ: ['진심 어린 관계를 소중히 여겨요', '조용하고 따뜻한 시간을 좋아해요', '세심하게 배려하는 사람이에요'],
  ISTJ: ['신뢰와 성실함을 바탕으로 한 만남을 원해요', '꾸준하고 진지한 관계를 추구해요', '약속을 중요시하는 사람이에요'],
  default: ['새로운 취미를 함께 즐길 분을 찾아요', '좋은 사람들과 의미 있는 시간을 보내고 싶어요', '커피 한 잔 하며 편하게 이야기해요']
};

export const getIntroExamples = (mbti, interests) => {
  const base = INTRO_EXAMPLES[mbti] || INTRO_EXAMPLES.default;
  const extra = [];
  if (interests?.length > 0) {
    extra.push(`${interests.slice(0, 2).join(', ')}에 관심이 많아요!`);
    extra.push(`${interests[0]} 좋아하시는 분이면 더 좋아요`);
    if (interests.length > 1) extra.push(`${interests[1]}도 함께 즐겨요`);
    if (interests.length > 2) extra.push(`${interests.slice(0, 3).join(', ')} 다 좋아해요!`);
  }
  extra.push('편하게 대화 나눌 수 있으면 좋겠어요');
  extra.push('새로운 취미를 함께 시작해봐요');
  extra.push('맛있는 거 먹으러 다니는 것도 좋아해요');
  return [...base, ...extra].slice(0, 10);
};

export const validateNickname = (name, existingNames = []) => {
  if (!name || name.length < 3) return { valid: false, error: '3글자 이상 입력해주세요' };
  if (!/^[가-힣a-zA-Z]+$/.test(name)) return { valid: false, error: '한글 또는 영문만 가능합니다' };
  if (existingNames.includes(name)) return { valid: false, error: '이미 사용 중인 닉네임입니다' };
  return { valid: true };
};

export const hashPhone = async (phone) => {
  const norm = phone.replace(/\D/g, '');
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(norm + 'oneday2026'));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
};
