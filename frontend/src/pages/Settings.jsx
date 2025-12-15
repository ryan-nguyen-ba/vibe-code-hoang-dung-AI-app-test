import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Moon, Sun, Globe, Check, Save } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const Settings = () => {
  const { isDark, toggleDarkMode } = useDarkMode();
  const [language, setLanguage] = useState('both');
  const [theme, setTheme] = useState('system');
  const [saved, setSaved] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('contentLanguage') || 'both';
    const savedTheme = localStorage.getItem('themePreference') || 'system';
    setLanguage(savedLanguage);
    setTheme(savedTheme);
  }, []);

  // Apply theme on change
  useEffect(() => {
    if (theme === 'dark' && !isDark) {
      toggleDarkMode();
    } else if (theme === 'light' && isDark) {
      toggleDarkMode();
    } else if (theme === 'system') {
      // Check system preference
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (systemPrefersDark && !isDark) {
        toggleDarkMode();
      } else if (!systemPrefersDark && isDark) {
        toggleDarkMode();
      }
    }
  }, [theme]);

  const handleSave = () => {
    // Save to localStorage
    localStorage.setItem('contentLanguage', language);
    localStorage.setItem('themePreference', theme);
    
    // Show success message
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const languages = [
    { value: 'vn', label: 'Tiếng Việt', description: 'Generate content in Vietnamese only' },
    { value: 'en', label: 'English', description: 'Generate content in English only' },
    { value: 'both', label: 'Both / Cả hai', description: 'Generate content in both languages' },
  ];

  const themes = [
    { value: 'light', label: 'Light', description: 'Light mode', icon: Sun },
    { value: 'dark', label: 'Dark', description: 'Dark mode', icon: Moon },
    { value: 'system', label: 'System', description: 'Follow system preference', icon: SettingsIcon },
  ];

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Header */}
      <div className={`border-b ${isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
              <SettingsIcon className={`w-6 h-6 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
            </div>
            <div>
              <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Settings
              </h1>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Manage your preferences and application settings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Message */}
        {saved && (
          <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 ${
            isDark 
              ? 'bg-green-500/10 border-green-500/30 text-green-400' 
              : 'bg-green-50 border-green-200 text-green-700'
          }`}>
            <Check className="w-5 h-5" />
            <span>Settings saved successfully!</span>
          </div>
        )}

        <div className="space-y-6">
          {/* Language Settings */}
          <div className={`p-6 rounded-2xl border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center gap-3 mb-4">
              <Globe className={`w-5 h-5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
              <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Language / Ngôn ngữ
              </h2>
            </div>
            <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Choose the language for AI content generation. This setting affects how the AI generates content for you.
            </p>

            <div className="space-y-3">
              {languages.map((lang) => (
                <button
                  key={lang.value}
                  onClick={() => setLanguage(lang.value)}
                  className={`w-full p-4 rounded-xl text-left transition-all border ${
                    language === lang.value
                      ? isDark
                        ? 'bg-blue-500/20 border-blue-500/50'
                        : 'bg-blue-50 border-blue-300'
                      : isDark
                        ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`font-semibold ${
                          language === lang.value
                            ? isDark ? 'text-blue-400' : 'text-blue-600'
                            : isDark ? 'text-gray-200' : 'text-gray-900'
                        }`}>
                          {lang.label}
                        </span>
                        {language === lang.value && (
                          <Check className={`w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                        )}
                      </div>
                      <p className={`text-sm ${
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {lang.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Theme Settings */}
          <div className={`p-6 rounded-2xl border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center gap-3 mb-4">
              {theme === 'dark' ? (
                <Moon className={`w-5 h-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
              ) : theme === 'light' ? (
                <Sun className={`w-5 h-5 ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`} />
              ) : (
                <SettingsIcon className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
              )}
              <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Theme / Giao diện
              </h2>
            </div>
            <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Choose your preferred color theme. System will follow your operating system's theme.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {themes.map((themeOption) => {
                const Icon = themeOption.icon;
                return (
                  <button
                    key={themeOption.value}
                    onClick={() => setTheme(themeOption.value)}
                    className={`p-4 rounded-xl text-left transition-all border ${
                      theme === themeOption.value
                        ? isDark
                          ? 'bg-purple-500/20 border-purple-500/50'
                          : 'bg-purple-50 border-purple-300'
                        : isDark
                          ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700'
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                        theme === themeOption.value
                          ? isDark
                            ? 'bg-purple-500/30'
                            : 'bg-purple-200'
                          : isDark
                            ? 'bg-gray-600'
                            : 'bg-gray-200'
                      }`}>
                        <Icon className={`w-6 h-6 ${
                          theme === themeOption.value
                            ? isDark ? 'text-purple-400' : 'text-purple-600'
                            : isDark ? 'text-gray-400' : 'text-gray-600'
                        }`} />
                      </div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`font-semibold ${
                          theme === themeOption.value
                            ? isDark ? 'text-purple-400' : 'text-purple-600'
                            : isDark ? 'text-gray-200' : 'text-gray-900'
                        }`}>
                          {themeOption.label}
                        </span>
                        {theme === themeOption.value && (
                          <Check className={`w-4 h-4 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                        )}
                      </div>
                      <p className={`text-xs ${
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {themeOption.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Workspace Settings (Future) */}
          <div className={`p-6 rounded-2xl border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <h2 className={`text-xl font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Workspace Settings
            </h2>
            <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Additional workspace configuration will be available soon.
            </p>
            <div className={`p-4 rounded-xl border ${
              isDark ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50 border-gray-200'
            }`}>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                🚧 Coming soon: Team collaboration, API keys, integrations, and more.
              </p>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              className="px-6 py-3 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <Save className="w-5 h-5" />
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;


