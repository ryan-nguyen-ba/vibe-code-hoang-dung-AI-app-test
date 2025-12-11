import React from 'react';
import { Zap, Clock, TrendingUp, Users, Lightbulb, FileText, Sparkles, ArrowRight } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const Welcome = ({ onNavigate }) => {
  const { isDark } = useDarkMode();

  const features = [
    {
      icon: Zap,
      title: 'AI-Powered',
      description: 'Leverage advanced AI to generate creative content ideas and comprehensive Content Generation',
      color: 'blue',
    },
    {
      icon: Clock,
      title: '< 5 phút',
      description: 'Create complete content strategies in under 5 minutes',
      color: 'purple',
    },
    {
      icon: TrendingUp,
      title: '10x Nhanh hơn',
      description: 'Accelerate your content creation process by 10x with automated workflows',
      color: 'green',
    },
    {
      icon: Users,
      title: '1000+ người dùng',
      description: 'Join thousands of content creators and marketers already using AI Content Studio',
      color: 'orange',
    },
  ];

  const workflow = [
    {
      step: '1',
      title: 'Generate Ideas',
      description: 'AI generates creative content ideas based on your industry and persona',
      icon: Lightbulb,
    },
    {
      step: '2',
      title: 'Create Content Generation',
      description: 'Transform ideas into structured Content Generation with AI assistance',
      icon: FileText,
    },
    {
      step: '3',
      title: 'Build Content Plans',
      description: 'Generate comprehensive content plans with key messages',
      icon: Sparkles,
    },
    {
      step: '4',
      title: 'Publish & Distribute',
      description: 'Create multi-platform derivatives and publish your content',
      icon: TrendingUp,
    },
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: {
        bg: isDark ? 'bg-blue-500/10' : 'bg-blue-50',
        border: isDark ? 'border-blue-500/30' : 'border-blue-200',
        icon: isDark ? 'text-blue-400' : 'text-blue-600',
        iconBg: isDark ? 'bg-blue-500/20' : 'bg-blue-100',
      },
      purple: {
        bg: isDark ? 'bg-purple-500/10' : 'bg-purple-50',
        border: isDark ? 'border-purple-500/30' : 'border-purple-200',
        icon: isDark ? 'text-purple-400' : 'text-purple-600',
        iconBg: isDark ? 'bg-purple-500/20' : 'bg-purple-100',
      },
      green: {
        bg: isDark ? 'bg-green-500/10' : 'bg-green-50',
        border: isDark ? 'border-green-500/30' : 'border-green-200',
        icon: isDark ? 'text-green-400' : 'text-green-600',
        iconBg: isDark ? 'bg-green-500/20' : 'bg-green-100',
      },
      orange: {
        bg: isDark ? 'bg-orange-500/10' : 'bg-orange-50',
        border: isDark ? 'border-orange-500/30' : 'border-orange-200',
        icon: isDark ? 'text-orange-400' : 'text-orange-600',
        iconBg: isDark ? 'bg-orange-500/20' : 'bg-orange-100',
      },
    };
    return colors[color];
  };

  return (
    <div className={`min-h-screen w-full h-full overflow-y-auto overflow-x-hidden ${isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Hero Section */}
      <div className={`relative overflow-hidden ${isDark ? 'bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 mb-8">
              <Sparkles className={`w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
              <span className={`text-sm font-medium ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                Powered by AI
              </span>
            </div>

            {/* Main Heading */}
            <h1 className={`text-5xl lg:text-7xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              AI Content Studio
            </h1>
            <p className={`text-xl lg:text-2xl mb-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Content OS cho marketer & creator
            </p>
            <p className={`text-lg mb-12 max-w-3xl mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Từ ý tưởng đến nội dung đa nền tảng trong một workflow duy nhất.
              Tự động hóa quy trình sáng tạo nội dung với sức mạnh của AI.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <button
                onClick={() => onNavigate && onNavigate('home')}
                className="px-8 py-4 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2"
              >
                Bắt đầu miễn phí
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => onNavigate && onNavigate('home')}
                className={`px-8 py-4 rounded-xl font-semibold transition-all border ${
                  isDark
                    ? 'border-gray-600 text-gray-300 hover:bg-gray-800'
                    : 'border-gray-300 text-gray-700 hover:bg-white'
                }`}
              >
                Xem demo
              </button>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-20 left-10 opacity-20">
          <div className={`w-64 h-64 rounded-full ${isDark ? 'bg-blue-500' : 'bg-blue-300'} blur-3xl`}></div>
        </div>
        <div className="absolute bottom-20 right-10 opacity-20">
          <div className={`w-64 h-64 rounded-full ${isDark ? 'bg-purple-500' : 'bg-purple-300'} blur-3xl`}></div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className={`text-4xl font-bold text-center mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Tại sao chọn AI Content Studio?
        </h2>
        <p className={`text-center mb-12 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Các tính năng nổi bật giúp bạn tạo nội dung nhanh hơn và hiệu quả hơn
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const colorClasses = getColorClasses(feature.color);
            const Icon = feature.icon;
            
            return (
              <div
                key={index}
                className={`p-6 rounded-2xl border transition-all hover:shadow-lg ${colorClasses.bg} ${colorClasses.border}`}
              >
                <div className={`w-12 h-12 rounded-xl ${colorClasses.iconBg} flex items-center justify-center mb-4`}>
                  <Icon className={`w-6 h-6 ${colorClasses.icon}`} />
                </div>
                <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {feature.title}
                </h3>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workflow Section */}
      <div className={`py-20 ${isDark ? 'bg-gray-800/50' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className={`text-4xl font-bold text-center mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Quy trình làm việc
          </h2>
          <p className={`text-center mb-12 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Từ ý tưởng đến nội dung hoàn chỉnh trong 4 bước đơn giản
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {workflow.map((item, index) => {
              const Icon = item.icon;
              
              return (
                <div key={index} className="relative">
                  {index < workflow.length - 1 && (
                    <div className={`hidden lg:block absolute top-12 left-full w-full h-0.5 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} style={{ transform: 'translateX(-50%)' }}></div>
                  )}
                  
                  <div className={`p-6 rounded-2xl border transition-all hover:shadow-lg relative ${
                    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}>
                    <div className={`w-12 h-12 rounded-full ${
                      isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'
                    } flex items-center justify-center mb-4 font-bold text-xl`}>
                      {item.step}
                    </div>
                    <Icon className={`w-8 h-8 mb-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                    <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {item.title}
                    </h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className={`rounded-3xl p-12 text-center ${
          isDark 
            ? 'bg-gradient-to-br from-blue-900/50 via-purple-900/50 to-pink-900/50 border border-blue-500/30' 
            : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border border-blue-200'
        }`}>
          <h2 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Sẵn sàng bắt đầu?
          </h2>
          <p className={`text-lg mb-8 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Tham gia cùng hàng nghìn người dùng đang sử dụng AI Content Studio
          </p>
          <button
            onClick={() => onNavigate && onNavigate('home')}
            className="px-8 py-4 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl inline-flex items-center gap-2"
          >
            Bắt đầu miễn phí ngay
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className={`border-t ${isDark ? 'border-gray-800' : 'border-gray-200'} py-8`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className={`text-center text-sm ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
            © 2024 AI Content Studio. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;

