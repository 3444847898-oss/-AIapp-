import React, { useState, useEffect } from 'react';
import { Search, Sparkles, AlertCircle, ChevronDown, SlidersHorizontal, ArrowRight, Loader2, CircleHelp, Menu } from 'lucide-react';
import { Category, MedicalInsight, PatientRecord } from './types';
import { fetchMedicalInsight } from './services/geminiService';
import { ResultCard } from './components/ResultCard';
import { HelpModal } from './components/HelpModal';
import { PatientSidebar } from './components/PatientSidebar';

const App: React.FC = () => {
  // --- State: Search & AI ---
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>(Category.ALL);
  const [threshold, setThreshold] = useState<number>(0.6);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MedicalInsight | null>(null);

  // --- State: UI ---
  const [showHelp, setShowHelp] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // --- State: Data Persistence (Lazy init from localStorage) ---
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('aesthetic_history');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [savedRecords, setSavedRecords] = useState<PatientRecord[]>(() => {
    try {
      const saved = localStorage.getItem('aesthetic_records');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  // --- State: Current Workbench ---
  const [patientData, setPatientData] = useState<PatientRecord>({
    name: '',
    age: '',
    history: '',
    requirements: '',
    plan: ''
  });

  // --- Effects: Persist Data ---
  useEffect(() => {
    localStorage.setItem('aesthetic_history', JSON.stringify(searchHistory));
  }, [searchHistory]);

  useEffect(() => {
    localStorage.setItem('aesthetic_records', JSON.stringify(savedRecords));
  }, [savedRecords]);

  // --- Handlers: Patient Records ---
  const handlePatientDataChange = (field: keyof PatientRecord, value: string) => {
    setPatientData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveRecord = () => {
    if (!patientData.name.trim()) return;
    
    const newRecord: PatientRecord = {
      ...patientData,
      id: patientData.id || Date.now().toString(),
      timestamp: Date.now()
    };

    setSavedRecords(prev => {
      // If updating existing record (same ID), replace it. Otherwise add new.
      const exists = prev.findIndex(r => r.id === newRecord.id);
      if (exists >= 0) {
        const updated = [...prev];
        updated[exists] = newRecord;
        return updated;
      }
      return [newRecord, ...prev];
    });

    // Update current form data to include the new ID so subsequent saves update this record
    setPatientData(newRecord);
  };

  const handleNewRecord = () => {
    setPatientData({
      name: '',
      age: '',
      history: '',
      requirements: '',
      plan: ''
    });
  };

  const handleDeleteRecord = (id: string) => {
    setSavedRecords(prev => prev.filter(r => r.id !== id));
    // If deleting the currently viewed record, clear the form (optional, but safer)
    if (patientData.id === id) {
      handleNewRecord();
    }
  };

  const handleLoadRecord = (record: PatientRecord) => {
    setPatientData(record);
  };

  // --- Handlers: Search ---
  const addToHistory = (q: string) => {
    setSearchHistory(prev => {
      const newHistory = [q, ...prev.filter(item => item !== q)];
      return newHistory.slice(0, 10); // Keep last 10 items
    });
  };

  const handleHistorySelect = (historyQuery: string) => {
    setQuery(historyQuery);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const handleSearch = async (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const searchQuery = overrideQuery || query;
    
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    addToHistory(searchQuery);

    try {
      const data = await fetchMedicalInsight(searchQuery, category);
      setResult(data);
    } catch (err) {
      setError("获取医疗建议失败，请检查网络或稍后重试。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex font-sans text-slate-800 bg-slate-50/50 overflow-hidden">
      
      {/* Left Sidebar (Notebook & History) */}
      <PatientSidebar 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        
        patientData={patientData}
        onPatientDataChange={handlePatientDataChange}
        
        onSaveRecord={handleSaveRecord}
        onNewRecord={handleNewRecord}
        
        savedRecords={savedRecords}
        onLoadRecord={handleLoadRecord}
        onDeleteRecord={handleDeleteRecord}

        searchHistory={searchHistory}
        onHistorySelect={handleHistorySelect}
        onClearHistory={() => setSearchHistory([])}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-medical-50 to-transparent -z-10 pointer-events-none" />
        
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 shrink-0">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg"
              >
                <Menu size={24} />
              </button>
              
              <div className="bg-medical-600 text-white p-1.5 rounded-lg shadow-md shadow-medical-200">
                <Sparkles size={20} strokeWidth={2.5} />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800">
                医美<span className="text-medical-600">AI</span>知识助手
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest hidden sm:block">
                临床决策支持系统
              </div>
              <button 
                onClick={() => setShowHelp(true)}
                className="p-2 text-slate-400 hover:text-medical-600 hover:bg-medical-50 rounded-full transition-colors"
                title="使用指南"
              >
                <CircleHelp size={22} />
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Main Area */}
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 min-h-full">
            
            {/* Search Section */}
            <section className="space-y-6">
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-3xl font-bold text-slate-900">
                  智能医疗知识检索
                </h2>
                <p className="text-slate-500 max-w-xl mx-auto">
                  专为医美从业者设计：针对注射、光电、手术及术后护理提供循证医学建议。
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
                <form onSubmit={(e) => handleSearch(e)} className="space-y-6">
                  
                  {/* Search Input */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                      <Search className="text-medical-500" size={24} />
                    </div>
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="例如：玻尿酸注射后血管栓塞的紧急处理流程..."
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-medical-500 focus:border-medical-500 focus:bg-white transition-all text-lg placeholder:text-slate-400 shadow-inner"
                      autoFocus
                    />
                  </div>

                  {/* Controls Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                    
                    {/* Category Dropdown */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                        <ChevronDown size={14} /> 分类筛选
                      </label>
                      <div className="relative">
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as Category)}
                          className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-3 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent cursor-pointer shadow-sm hover:border-medical-300 transition-colors"
                        >
                          {Object.values(Category).map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                          <ChevronDown size={16} />
                        </div>
                      </div>
                    </div>

                    {/* Threshold Slider */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                          <SlidersHorizontal size={14} /> 置信度阈值
                        </label>
                        <span className="text-xs font-bold bg-medical-100 text-medical-700 px-2 py-0.5 rounded-md">
                          {Math.round(threshold * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={threshold}
                        onChange={(e) => setThreshold(parseFloat(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-medical-600 focus:ring-2 focus:ring-medical-500"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                        <span>宽松</span>
                        <span>严格</span>
                      </div>
                    </div>

                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading || !query.trim()}
                    className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all transform flex items-center justify-center gap-2
                      ${loading || !query.trim() 
                        ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                        : 'bg-medical-600 hover:bg-medical-700 hover:shadow-medical-200 hover:-translate-y-0.5 active:translate-y-0 active:shadow-none'
                      }`}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        正在分析知识库...
                      </>
                    ) : (
                      <>
                        开始检索
                        <ArrowRight size={20} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </section>

            {/* Results Section */}
            <section aria-live="polite" className="pb-12">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 animate-fade-in text-red-700">
                  <AlertCircle className="shrink-0 mt-0.5" size={20} />
                  <p className="font-medium text-sm">{error}</p>
                </div>
              )}

              {!result && !loading && !error && (
                <div className="text-center py-12 opacity-60">
                  <div className="bg-white w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                    <Sparkles size={40} className="text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-medium">输入临床问题以获取专业建议</p>
                </div>
              )}

              {result && (
                <ResultCard data={result} threshold={threshold} />
              )}
            </section>

             {/* Disclaimer Footer (Moved inside main scroll area) */}
            <footer className="border-t border-slate-200 pt-6 pb-2">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
                <div className="flex items-center gap-2 text-amber-600 text-xs font-semibold bg-amber-50 px-3 py-2 rounded-lg border border-amber-100">
                  <AlertCircle size={16} />
                  <span>免责声明</span>
                </div>
                <p className="text-xs text-slate-500 max-w-lg leading-relaxed">
                  本系统生成的医疗建议仅供参考，不作为诊断或治疗依据。所有临床决策必须由具有资质的医生根据患者实际情况判断。
                </p>
              </div>
            </footer>
          </div>
        </main>
      </div>

      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
};

export default App;