import React, { useState, useCallback, useEffect } from 'react';
import { Hash, RefreshCw, CheckCircle, XCircle } from 'lucide-react';

interface NumberCaptchaProps {
  onSuccess: () => void;
  onFailure: () => void;
}

const generateRandomCode = () => {
  const chars = '0123456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

const generateNoise = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 120;
  canvas.height = 40;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(0, 0, 120, 40);
  
  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`;
    ctx.beginPath();
    ctx.arc(Math.random() * 120, Math.random() * 40, Math.random() * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.random() * 120, Math.random() * 40);
    ctx.lineTo(Math.random() * 120, Math.random() * 40);
    ctx.stroke();
  }
  
  return canvas.toDataURL();
};

const NumberCaptcha: React.FC<NumberCaptchaProps> = ({ onSuccess, onFailure }) => {
  const [code, setCode] = useState(generateRandomCode());
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'failure'>('idle');
  const [noise, setNoise] = useState(generateNoise());

  useEffect(() => {
    setNoise(generateNoise());
  }, [code]);

  const refreshCode = useCallback(() => {
    setCode(generateRandomCode());
    setInput('');
    setStatus('idle');
  }, []);

  const handleSubmit = useCallback(() => {
    if (input.toLowerCase() === code) {
      setStatus('success');
      onSuccess();
    } else {
      setStatus('failure');
      onFailure();
      setTimeout(() => {
        refreshCode();
      }, 1500);
    }
  }, [input, code, onSuccess, onFailure, refreshCode]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  }, [handleSubmit]);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
          <Hash className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800">数字验证码</h3>
          <p className="text-sm text-gray-500">输入图片中的数字</p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="relative">
          <img 
            src={noise} 
            alt="验证码背景"
            className="w-32 h-12 rounded-lg"
          />
          <div className="absolute inset-0 flex items-center justify-center font-mono text-2xl font-bold text-blue-600 tracking-wider">
            {code}
          </div>
        </div>
        <button
          onClick={refreshCode}
          className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          title="刷新验证码"
        >
          <RefreshCw className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="relative mb-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="请输入验证码"
          maxLength={4}
          disabled={status !== 'idle'}
          className={`w-full px-4 py-3 border-2 rounded-xl text-center text-xl font-mono tracking-widest transition-colors ${
            status === 'success' ? 'border-green-500 bg-green-50' :
            status === 'failure' ? 'border-red-500 bg-red-50' :
            'border-gray-200 focus:border-blue-500 focus:outline-none'
          }`}
        />
        {status === 'success' && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <CheckCircle className="w-6 h-6 text-green-500" />
          </div>
        )}
        {status === 'failure' && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <XCircle className="w-6 h-6 text-red-500" />
          </div>
        )}
      </div>

      {status === 'success' && (
        <div className="flex items-center justify-center gap-2 py-3 bg-green-50 text-green-600 rounded-lg mb-4">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">验证成功</span>
        </div>
      )}

      {status === 'failure' && (
        <div className="flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 rounded-lg mb-4">
          <XCircle className="w-5 h-5" />
          <span className="font-medium">验证失败，请重试</span>
        </div>
      )}

      {status === 'idle' && (
        <button
          onClick={handleSubmit}
          disabled={input.length !== 4}
          className="w-full py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-xl text-white font-medium transition-colors"
        >
          验证
        </button>
      )}

      {status !== 'idle' && status !== 'failure' && (
        <button
          onClick={refreshCode}
          className="w-full py-3 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-600 font-medium transition-colors"
        >
          重新验证
        </button>
      )}
    </div>
  );
};

export default NumberCaptcha;
