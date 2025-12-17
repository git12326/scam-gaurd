import React, { useState, useEffect } from 'react';
import { Globe, RefreshCw, Trash2, Phone, MessageSquare, Shield } from 'lucide-react';

const countries = [
  { code: 'CN', name: '中国', prefix: '+86' },
  { code: 'US', name: '美国', prefix: '+1' },
  { code: 'JP', name: '日本', prefix: '+81' },
  { code: 'KR', name: '韩国', prefix: '+82' },
];

const generateFakeMessage = () => {
  const codes = ['123456', '789012', '456789', '901234'];
  const services = ['WeChat', 'Alipay', 'Twitter', 'Instagram'];
  const service = services[Math.floor(Math.random() * services.length)];
  const code = codes[Math.floor(Math.random() * codes.length)];
  return {
    id: Date.now(),
    service,
    code,
    time: new Date().toLocaleTimeString(),
    content: `Your ${service} verification code is ${code}. Valid for 5 minutes.`
  };
};

function App() {
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [phoneNumber, setPhoneNumber] = useState('13800138000');
  const [messages, setMessages] = useState<any[]>([]);
  const [isReceiving, setIsReceiving] = useState(false);

  const generateNewNumber = () => {
    const random = Math.floor(Math.random() * 9000000000) + 1000000000;
    setPhoneNumber(random.toString());
    setMessages([]);
  };

  const simulateReceiveSMS = () => {
    if (messages.length < 5) {
      setMessages(prev => [generateFakeMessage(), ...prev]);
    }
  };

  useEffect(() => {
    let interval: number | undefined;
    if (isReceiving) {
      interval = setInterval(simulateReceiveSMS, 5000);
    }
    return () => clearInterval(interval);
  }, [isReceiving]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 text-transparent bg-clip-text">
                  临时验证码接收器
                </h1>
                <p className="text-sm text-gray-500">保护您的隐私安全</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Globe className="h-5 w-5 text-blue-600" />
              <select
                className="block w-full rounded-lg border-gray-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm bg-white/50 backdrop-blur-sm transition-all hover:bg-white"
                value={selectedCountry.code}
                onChange={(e) => {
                  const country = countries.find(c => c.code === e.target.value);
                  if (country) setSelectedCountry(country);
                }}
              >
                {countries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name} ({country.prefix})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100">
          {/* Phone Number Section */}
          <div className="p-8 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-100 p-3 rounded-xl">
                  <Phone className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">当前号码</div>
                  <div className="text-2xl font-mono font-semibold text-gray-800">
                    {selectedCountry.prefix} {phoneNumber}
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setIsReceiving(!isReceiving)}
                  className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isReceiving 
                      ? 'bg-red-100 text-red-700 hover:bg-red-200'
                      : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                  }`}
                >
                  {isReceiving ? '停止接收' : '开始接收'}
                </button>
                <button
                  onClick={generateNewNumber}
                  className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 text-sm font-medium transition-all duration-200"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>更换号码</span>
                </button>
              </div>
            </div>
          </div>

          {/* Messages Section */}
          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">接收记录</h2>
                <p className="text-sm text-gray-500">最多显示最近5条记录</p>
              </div>
              <button
                onClick={() => setMessages([])}
                className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <Trash2 className="h-4 w-4" />
                <span>清空记录</span>
              </button>
            </div>
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">暂无接收记录</p>
                  <p className="text-gray-400 text-sm mt-2">点击"开始接收"按钮开始模拟接收验证码</p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className="bg-gradient-to-r from-blue-50 to-blue-50/50 rounded-xl p-6 hover:from-blue-100 hover:to-blue-50 transition-all duration-200"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="bg-white p-2 rounded-lg shadow-sm">
                          <Shield className="h-5 w-5 text-blue-600" />
                        </div>
                        <span className="font-semibold text-gray-900">{message.service}</span>
                      </div>
                      <span className="text-sm text-gray-500">{message.time}</span>
                    </div>
                    <p className="text-gray-600 mb-3">{message.content}</p>
                    <div className="flex items-center space-x-3">
                      <div className="text-sm font-mono bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100">
                        验证码: <span className="font-semibold text-blue-600">{message.code}</span>
                      </div>
                      <span className="text-xs text-gray-400">有效期: 5分钟</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;