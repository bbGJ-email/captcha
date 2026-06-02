import React, { useState, useCallback } from 'react';
import { MousePointer, CheckCircle, RefreshCw, XCircle } from 'lucide-react';

interface ClickCaptchaProps {
  onSuccess: () => void;
  onFailure: () => void;
}

const images = [
  { id: 1, url: 'https://neeko-copilot.bytedance.net/api/text_to_image?prompt=cute%20cat%20sitting%20on%20sofa%20cartoon%20style&image_size=square', target: '猫' },
  { id: 2, url: 'https://neeko-copilot.bytedance.net/api/text_to_image?prompt=beautiful%20red%20car%20sports%20car%20cartoon&image_size=square', target: '汽车' },
  { id: 3, url: 'https://neeko-copilot.bytedance.net/api/text_to_image?prompt=yellow%20banana%20fruit%20cartoon%20style&image_size=square', target: '香蕉' },
];

const ClickCaptcha: React.FC<ClickCaptchaProps> = ({ onSuccess, onFailure }) => {
  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [selectedBoxes, setSelectedBoxes] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'success' | 'failure'>('idle');
  const [showRefresh, setShowRefresh] = useState(false);

  const targetCount = Math.floor(Math.random() * 3) + 2;
  const boxes = Array.from({ length: 9 }, (_, i) => ({
    id: i,
    isTarget: i < targetCount,
  }));

  const handleBoxClick = useCallback((boxId: number) => {
    if (status !== 'idle') return;
    
    if (selectedBoxes.includes(boxId)) {
      setSelectedBoxes(selectedBoxes.filter(id => id !== boxId));
    } else {
      setSelectedBoxes([...selectedBoxes, boxId]);
    }
  }, [status, selectedBoxes]);

  const handleSubmit = useCallback(() => {
    const correctBoxes = boxes.filter(b => b.isTarget).map(b => b.id);
    const isCorrect = 
      correctBoxes.length === selectedBoxes.length &&
      correctBoxes.every(id => selectedBoxes.includes(id));
    
    if (isCorrect) {
      setStatus('success');
      onSuccess();
    } else {
      setStatus('failure');
      onFailure();
      setShowRefresh(true);
    }
  }, [selectedBoxes, boxes, onSuccess, onFailure]);

  const reset = () => {
    setSelectedBoxes([]);
    setStatus('idle');
    setShowRefresh(false);
    setSelectedImage(images[Math.floor(Math.random() * images.length)]);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
          <MousePointer className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800">点选验证</h3>
          <p className="text-sm text-gray-500">点击图片中的{selectedImage.target}</p>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden mb-4">
        <img 
          src={selectedImage.url} 
          alt={selectedImage.target}
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
          {boxes.map((box) => (
            <button
              key={box.id}
              onClick={() => handleBoxClick(box.id)}
              disabled={status !== 'idle'}
              className={`border-2 transition-all duration-200 ${
                selectedBoxes.includes(box.id)
                  ? 'border-blue-500 bg-blue-500/30'
                  : 'border-transparent hover:border-white/50'
              } ${status !== 'idle' ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {selectedBoxes.includes(box.id) && (
                <div className="w-full h-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-blue-500" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {status === 'success' && (
        <div className="flex items-center justify-center gap-2 py-4 bg-green-50 text-green-600 rounded-lg mb-4">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">验证成功</span>
        </div>
      )}

      {status === 'failure' && (
        <div className="flex items-center justify-center gap-2 py-4 bg-red-50 text-red-600 rounded-lg mb-4">
          <XCircle className="w-5 h-5" />
          <span className="font-medium">验证失败，请重试</span>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={reset}
          className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center gap-2 text-gray-600 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          换一张
        </button>
        {status === 'idle' && (
          <button
            onClick={handleSubmit}
            disabled={selectedBoxes.length === 0}
            className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
          >
            确认提交
          </button>
        )}
        {showRefresh && (
          <button
            onClick={reset}
            className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 rounded-lg text-white font-medium transition-colors"
          >
            重新验证
          </button>
        )}
      </div>
    </div>
  );
};

export default ClickCaptcha;
