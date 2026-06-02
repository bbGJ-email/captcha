import React, { useState, useRef, useCallback } from 'react';
import { Shield, CheckCircle, RefreshCw } from 'lucide-react';

interface SliderCaptchaProps {
  onSuccess: () => void;
  onFailure: () => void;
}

const SliderCaptcha: React.FC<SliderCaptchaProps> = ({ onSuccess, onFailure }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState(0);
  const [status, setStatus] = useState<'idle' | 'success' | 'failure'>('idle');
  const [showRefresh, setShowRefresh] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startPosRef = useRef(0);

  const targetPosition = 280;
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
    const newPosition = Math.max(0, Math.min(targetPosition, startPosRef.current + deltaX));
    setPosition(newPosition);
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    
    if (Math.abs(position - targetPosition) <= tolerance) {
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
  }, [isDragging, position, onSuccess, onFailure]);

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
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
          <Shield className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800">滑块验证</h3>
          <p className="text-sm text-gray-500">拖动滑块完成验证</p>
        </div>
      </div>

      <div 
        ref={containerRef}
        className="relative h-16 bg-gray-100 rounded-xl overflow-hidden"
      >
        <div 
          className={`absolute inset-y-0 left-0 rounded-xl transition-all duration-300 ${
            status === 'success' ? 'bg-green-500' : 
            status === 'failure' ? 'bg-red-500' : 'bg-blue-500'
          }`}
          style={{ width: `${(position / targetPosition) * 100}%` }}
        />
        
        <div 
          ref={sliderRef}
          className={`absolute top-1/2 -translate-y-1/2 w-14 h-14 bg-white rounded-xl shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing transition-transform ${
            isDragging ? 'scale-105' : ''
          }`}
          style={{ left: `${position}px`, transition: isDragging ? 'none' : 'left 0.3s ease' }}
          onMouseDown={handleMouseDown}
        >
          {status === 'success' ? (
            <CheckCircle className="w-6 h-6 text-green-500" />
          ) : status === 'failure' ? (
            <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          )}
        </div>

        <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm pointer-events-none">
          {status === 'success' ? '验证成功' : status === 'failure' ? '验证失败' : '拖动滑块到右侧'}
        </div>
      </div>

      {showRefresh && (
        <button
          onClick={reset}
          className="mt-4 w-full py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center gap-2 text-gray-600 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          重新验证
        </button>
      )}
    </div>
  );
};

export default SliderCaptcha;
