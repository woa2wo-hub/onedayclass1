import React, { useState } from 'react';
import { StarRating, TextArea, Button, Modal } from './CommonUI';

export const ReviewWriteModal = ({ isOpen, onClose, classInfo, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return alert('별점을 선택해주세요');
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    onSubmit?.({ rating, text });
    setLoading(false);
    setRating(0); setText('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="후기 작성">
      <div className="p-4 space-y-6">
        <div className="text-center">
          <h4 className="font-bold mb-4">이 클래스는 어떠셨나요?</h4>
          <StarRating rating={rating} size="xl" interactive onChange={setRating} />
        </div>
        <TextArea placeholder="솔직한 후기를 남겨주세요 (선택)" rows={4} value={text} onChange={e => setText(e.target.value)} />
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">건너뛰기</Button>
          <Button onClick={handleSubmit} loading={loading} className="flex-1">등록</Button>
        </div>
      </div>
    </Modal>
  );
};

export const ReviewList = ({ reviews = [], rating, reviewCount }) => {
  if (reviews.length === 0) return <div className="text-center py-8 text-gray-500">아직 후기가 없습니다</div>;
  return (
    <div className="space-y-3">
      <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-4">
        <div className="text-center"><div className="text-3xl font-bold">{rating?.toFixed(1)}</div><StarRating rating={rating || 0} size="sm" /><p className="text-xs text-gray-500">{reviewCount}개</p></div>
      </div>
      {reviews.map(r => (
        <div key={r.id} className="bg-white rounded-xl p-4 border">
          <div className="flex justify-between mb-2"><span className="font-medium">{r.userName}</span><StarRating rating={r.rating} size="sm" /></div>
          {r.text && <p className="text-sm text-gray-600">{r.text}</p>}
        </div>
      ))}
    </div>
  );
};

export default ReviewList;
