import React, { useState } from 'react';
import { Shield, Sliders, MousePointer, Hash, Activity, Puzzle } from 'lucide-react';
import SliderCaptcha from './components/SliderCaptcha';
import ClickCaptcha from './components/ClickCaptcha';
import NumberCaptcha from './components/NumberCaptcha';
import BehaviorCaptcha from './components/BehaviorCaptcha';
import PuzzleCaptcha from './components/PuzzleCaptcha';

type CaptchaType = 'slider' | 'click' | 'number' | 'behavior' | 'puzzle';

const captchaTypes: { id: CaptchaType; name: string; icon: React.ReactNode; description: string }[] = [
  { id: 'slider', name: '滑块验证', icon: <Sliders className="w-5 h-5" />, description: '拖动滑块完成验证' },
  { id: 'click', name: '点选验证', icon: <MousePointer className="w-5 h-5" />, description: '点击图片中的特定物体' },
  { id: 'number', name: '数字验证码', icon: <Hash className="w-5 h-5" />, description: '输入图片中的数字' },
  { id: 'behavior', name: '行为验证', icon: <Activity className="w-5 h-5" />, description: '分析操作行为特征' },
  { id: 'puzzle', name: '拼图验证', icon: <Puzzle className="w-5 h-5" />, description: '移动拼图完成匹配' },
];

const App: React.FC = () => {
  const [activeCaptcha, setActiveCaptcha] = useState<CaptchaType>('slider');
  const [successCount, setSuccessCount] = useState(0);
  const [failureCount, setFailureCount] = useState(0);

  const handleSuccess = () => {
    setSuccessCount(prev => prev + 1);
  };

  const handleFailure = () => {
    setFailureCount(prev => prev + 1);
  };

  const renderCaptcha = () => {
    switch (activeCaptcha) {
      case 'slider':
        return <SliderCaptcha onSuccess={handleSuccess} onFailure={handleFailure} />;
      case 'click':
        return <ClickCaptcha onSuccess={handleSuccess} onFailure={handleFailure} />;
      case 'number':
        return <NumberCaptcha onSuccess={handleSuccess} onFailure={handleFailure} />;
      case 'behavior':
        return <BehaviorCaptcha onSuccess={handleSuccess} onFailure={handleFailure} />;
      case 'puzzle':
        return <PuzzleCaptcha onSuccess={handleSuccess} onFailure={handleFailure} />;
      default:
        return null;
    }
  };

  const getCaptchaColor = (id: CaptchaType) => {
    const colors: Record<CaptchaType, { bg: string; text: string; active: string }> = {
      slider: { bg: 'bg-blue-100', text: 'text-blue-600', active: 'bg-blue-500' },
      click: { bg: 'bg-purple-100', text: 'text-purple-600', active: 'bg-purple-500' },
      number: { bg: 'bg-orange-100', text: 'text-orange-600', active: 'bg-orange-500' },
      behavior: { bg: 'bg-green-100', text: 'text-green-600', active: 'bg-green-500' },
      puzzle: { bg: 'bg-pink-100', text: 'text-pink-600', active: 'bg-pink-500' },
    };
    return colors[id];
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-white rounded-2xl shadow-lg flex items-center justify-center">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">人机验证聚合演示站</h1>
          <p className="text-white/80 text-lg">探索各类验证码技术，体验不同的验证方式</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                验证方式
              </h2>
              <div className="space-y-2">
                {captchaTypes.map((captcha) => {
                  const colors = getCaptchaColor(captcha.id);
                  const isActive = activeCaptcha === captcha.id;
                  return (
                    <button
                      key={captcha.id}
                      onClick={() => setActiveCaptcha(captcha.id)}
                      className={`w-full p-4 rounded-xl flex items-center gap-3 transition-all duration-200 ${
                        isActive
                          ? `${colors.active} text-white shadow-lg scale-[1.02]`
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        isActive ? 'bg-white/20' : colors.bg
                      }`}>
                        <span className={isActive ? 'text-white' : colors.text}>
                          {captcha.icon}
                        </span>
                      </div>
                      <div className="text-left">
                        <div className="font-medium">{captcha.name}</div>
                        <div className={`text-sm ${isActive ? 'text-white/80' : 'text-white/60'}`}>
                          {captcha.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 p-4 bg-white/10 rounded-xl">
                <h3 className="text-white font-semibold mb-3">验证统计</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-500/20 rounded-lg">
                    <div className="text-2xl font-bold text-green-400">{successCount}</div>
                    <div className="text-sm text-white/60">成功</div>
                  </div>
                  <div className="text-center p-3 bg-red-500/20 rounded-lg">
                    <div className="text-2xl font-bold text-red-400">{failureCount}</div>
                    <div className="text-sm text-white/60">失败</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            {renderCaptcha()}
          </div>
        </div>

        <footer className="mt-12 text-center text-white/60 text-sm">
          <p>人机验证聚合演示站 - 展示各类验证码技术</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
