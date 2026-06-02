import React, { useState, useRef, useCallback } from 'react';
import { Puzzle, CheckCircle, RefreshCw } from 'lucide-react';

interface PuzzleCaptchaProps {
  onSuccess: () => void;
  onFailure: () => void;
}

const puzzleImages = [
  'https://neeko-copilot.bytedance.net/api/text_to_image?prompt=beautiful%20mountain%20landscape%20nature&image_size=landscape_16_9',
  'https://neeko-copilot.bytedance.net/api/text_to_image?prompt=ocean%20beach%20sunset%20tropical&image_size=landscape_16_9',
  'https://neeko-copilot.bytedance.net/api/text_to_image?prompt=city%20skyline%20night%20lights&image_size=landscape_16_9',
];

const PuzzleCaptcha: React.FC<PuzzleCaptchaProps> = ({ onSuccess, onFailure }) => {
  const [selectedImage, setSelectedImage] = useState(puzzleImages[0]);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState(0);
  const [status, setStatus] = useState<'idle' | 'success' | 'failure'>('idle');
  const [showRefresh, setShowRefresh] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startPosRef = useRef(0);

  const gapPosition = Math.floor(Math.random() * 200) + 50;
  const tolerance = 15;

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (status !== 'idle') return;
    setIsDragging(true);
    startXRef.current = e.clientX;
    startPosRef.current = position;
  }, [status, position]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startXRef.current;
    const newPosition = Math.max(0, Math.min(340, startPosRef.current + deltaX));
    setPosition(newPosition);
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    
    if (Math.abs(position - gapPosition) <= tolerance) {
      setStatus('success');
      onSuccess();
    } else {
      setStatus('failure');
      onFailure();
      setShowRefresh(true);
      setTimeout(() => {
        setPosition(0);
        setStatus('idle');
        setShowRefresh(false);
      }, 1500);
    }
  }, [isDragging, position, gapPosition, onSuccess, onFailure]);

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const reset = () => {
    setPosition(0);
    setStatus('idle');
    setShowRefresh(false);
    setSelectedImage(puzzleImages[Math.floor(Math.random() * puzzleImages.length)]);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
          <Puzzle className="w-5 h-5 text-pink-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800">拼图验证</h3>
          <p className="text-sm text-gray-500">移动拼图块完成匹配</p>
        </div>
      </div>

      <div 
        ref={containerRef}
        className="relative h-48 bg-gray-100 rounded-xl overflow-hidden"
      >
        <img 
          src={selectedImage} 
          alt="拼图背景"
          className="w-full h-full object-cover"
        />

        <div 
          className="absolute top-4 bottom-4 w-15 bg-white/20 border border-white/30"
          style={{ left: `${gapPosition}px` }}
        />

        <div 
          className={`absolute top-4 bottom-4 w-15 overflow-hidden rounded-lg shadow-lg cursor-grab active:cursor-grabbing transition-transform ${
            isDragging ? 'scale-105 shadow-xl' : ''
          }`}
          style={{ 
            left: `${position}px`, 
            transition: isDragging ? 'none' : 'left 0.3s ease' 
          }}
          onMouseDown={handleMouseDown}
        >
          <img 
            src={selectedImage} 
            alt="拼图块"
            className="w-full h-full object-cover"
            style={{ transform: `translateX(-${gapPosition}px)` }}
          />
          <div className="absolute inset-0 border-2 border-white/50 rounded-lg" />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-8 bg-white/80 rounded-full" />
        </div>

        {status === 'success' && (
          <div className="absolute inset-0 bg-green-500/30 flex items-center justify-center">
            <div className="bg-white rounded-full p-4 shadow-lg">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
          </div>
        )}

        {status === 'failure' && (
          <div className="absolute inset-0 bg-red-500/30 flex items-center justify-center">
            <div className="bg-white rounded-lg px-6 py-3 shadow-lg">
              <p className="text-red-600 font-medium">匹配失败，请重试</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-center text-sm text-gray-500">
        拖动拼图块到空缺位置
      </div>

      {showRefresh && (
        <button
          onClick={reset}
          className="mt-4 w-full py-3 bg-blue-500 hover:bg-blue-600 rounded-xl text-white font-medium transition-colors flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          重新验证
        </button>
      )}

      {!showRefresh && status !== 'idle' && (
        <button
          onClick={reset}
          className="mt-4 w-full py-3 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-600 font-medium transition-colors flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          换一张
        </button>
      )}
    </div>
  );
};

export default PuzzleCaptcha;
