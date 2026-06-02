import React, { useState, useEffect, useCallback } from 'react';
import { Activity, CheckCircle, Loader2 } from 'lucide-react';

interface BehaviorCaptchaProps {
  onSuccess: () => void;
  onFailure: () => void;
}

const BehaviorCaptcha: React.FC<BehaviorCaptchaProps> = ({ onSuccess, onFailure }) => {
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'success' | 'failure'>('idle');
  const [mouseMovements, setMouseMovements] = useState<{ x: number; y: number }[]>([]);
  const [typingPattern, setTypingPattern] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const analysisRef = React.useRef<number | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (status !== 'idle') return;
      setMouseMovements(prev => [...prev.slice(-50), { x: e.clientX, y: e.clientY }]);
    };

    const handleKeyDown = () => {
      if (status !== 'idle') return;
      setTypingPattern(prev => [...prev, Date.now()]);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('keydown', handleKeyDown);
    setStartTime(Date.now());

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('keydown', handleKeyDown);
      if (analysisRef.current) {
        clearTimeout(analysisRef.current);
      }
    };
  }, [status]);

  const analyzeBehavior = useCallback(() => {
    if (status !== 'idle') return;
    setStatus('analyzing');

    analysisRef.current = window.setTimeout(() => {
      const timeElapsed = startTime ? Date.now() - startTime : 0;
      const movementVariance = calculateVariance(mouseMovements);
      const typingVariance = calculateTypingVariance(typingPattern);

      const isHuman = 
        timeElapsed > 500 && 
        mouseMovements.length > 5 && 
        movementVariance > 10 &&
        (typingPattern.length === 0 || typingVariance > 50);

      if (isHuman) {
        setStatus('success');
        onSuccess();
      } else {
        setStatus('failure');
        onFailure();
      }
    }, 2000);
  }, [status, mouseMovements, typingPattern, startTime, onSuccess, onFailure]);

  const calculateVariance = (points: { x: number; y: number }[]): number => {
    if (points.length < 2) return 0;
    const avgX = points.reduce((sum, p) => sum + p.x, 0) / points.length;
    const avgY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
    const variance = points.reduce((sum, p) => {
      return sum + Math.pow(p.x - avgX, 2) + Math.pow(p.y - avgY, 2);
    }, 0) / points.length;
    return variance;
  };

  const calculateTypingVariance = (timestamps: number[]): number => {
    if (timestamps.length < 2) return 0;
    const intervals = timestamps.slice(1).map((t, i) => t - timestamps[i]);
    const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
    const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length;
    return variance;
  };

  const reset = useCallback(() => {
    if (analysisRef.current) {
      clearTimeout(analysisRef.current);
    }
    setStatus('idle');
    setMouseMovements([]);
    setTypingPattern([]);
    setStartTime(Date.now());
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
          <Activity className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800">行为验证</h3>
          <p className="text-sm text-gray-500">系统正在分析您的操作行为</p>
        </div>
      </div>

      <div className="relative h-48 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl overflow-hidden mb-6">
        <div className="absolute inset-0 flex items-center justify-center">
          {status === 'idle' && (
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="w-8 h-8 text-blue-500" />
              </div>
              <p className="text-gray-600">请移动鼠标或按下键盘</p>
              <button
                onClick={analyzeBehavior}
                className="mt-4 px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
              >
                开始验证
              </button>
            </div>
          )}

          {status === 'analyzing' && (
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              </div>
              <p className="text-gray-600">正在分析行为特征...</p>
              <div className="mt-4 flex justify-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <p className="text-green-600 font-medium">行为验证通过</p>
              <p className="text-sm text-gray-500 mt-1">您的操作模式符合人类行为特征</p>
            </div>
          )}

          {status === 'failure' && (
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="w-8 h-8 text-red-500" />
              </div>
              <p className="text-red-600 font-medium">行为验证失败</p>
              <p className="text-sm text-gray-500 mt-1">检测到异常操作模式</p>
            </div>
          )}
        </div>

        {status === 'idle' && mouseMovements.length > 0 && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <polyline
              points={mouseMovements.map(p => `${p.x % 320},${p.y % 192}`).join(' ')}
              fill="none"
              stroke="rgba(59, 130, 246, 0.5)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {(status === 'success' || status === 'failure') && (
        <button
          onClick={reset}
          className="w-full py-3 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-600 font-medium transition-colors"
        >
          重新验证
        </button>
      )}
    </div>
  );
};

export default BehaviorCaptcha;
