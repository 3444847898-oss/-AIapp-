import React from 'react';
import { User, ClipboardList, History, Clock, X, Trash2, Save, PlusCircle, FolderOpen, Calendar } from 'lucide-react';
import { PatientRecord } from '../types';

interface PatientSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  
  // Current Form Data
  patientData: PatientRecord;
  onPatientDataChange: (field: keyof PatientRecord, value: string) => void;
  
  // Actions
  onSaveRecord: () => void;
  onNewRecord: () => void;
  
  // Saved Records List
  savedRecords: PatientRecord[];
  onLoadRecord: (record: PatientRecord) => void;
  onDeleteRecord: (id: string) => void;

  // Search History
  searchHistory: string[];
  onHistorySelect: (query: string) => void;
  onClearHistory: () => void;
}

export const PatientSidebar: React.FC<PatientSidebarProps> = ({
  isOpen,
  onClose,
  patientData,
  onPatientDataChange,
  onSaveRecord,
  onNewRecord,
  savedRecords,
  onLoadRecord,
  onDeleteRecord,
  searchHistory,
  onHistorySelect,
  onClearHistory
}) => {
  
  const formatDate = (timestamp?: number) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-50 w-80 bg-white border-r border-slate-200 shadow-xl lg:shadow-none transform transition-transform duration-300 ease-in-out flex flex-col h-full
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-medical-50/50 shrink-0">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <ClipboardList className="text-medical-600" size={20} />
            工作台 & 记录
          </h2>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
          
          {/* Section 1: Patient Notebook (Editor) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <User size={14} />
                <span>当前患者档案</span>
              </div>
              <div className="flex gap-2">
                 <button 
                  onClick={onNewRecord}
                  className="text-xs flex items-center gap-1 text-slate-500 hover:text-medical-600 px-2 py-1 rounded bg-slate-100 hover:bg-medical-50 transition-colors"
                  title="清空当前内容"
                >
                  <PlusCircle size={12} /> 新建
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-medium">姓名</label>
                <input
                  type="text"
                  value={patientData.name}
                  onChange={(e) => onPatientDataChange('name', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-medical-500 focus:border-medical-500 outline-none placeholder:text-slate-300"
                  placeholder="姓名"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-500 font-medium">年龄</label>
                <input
                  type="text"
                  value={patientData.age}
                  onChange={(e) => onPatientDataChange('age', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-medical-500 focus:border-medical-500 outline-none placeholder:text-slate-300"
                  placeholder="年龄"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-medium">主要诉求</label>
              <textarea
                value={patientData.requirements}
                onChange={(e) => onPatientDataChange('requirements', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-medical-500 focus:border-medical-500 outline-none resize-none placeholder:text-slate-300"
                placeholder="患者的主诉求..."
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-medium">病历摘要</label>
              <textarea
                value={patientData.history}
                onChange={(e) => onPatientDataChange('history', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-medical-500 focus:border-medical-500 outline-none resize-none placeholder:text-slate-300"
                placeholder="既往史/过敏史..."
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-medium">拟定方案</label>
              <textarea
                value={patientData.plan}
                onChange={(e) => onPatientDataChange('plan', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-blue-50/50 border border-blue-100 rounded-lg text-sm focus:ring-1 focus:ring-blue-400 focus:border-blue-400 outline-none resize-none placeholder:text-blue-200"
                placeholder="治疗计划..."
              />
            </div>

            <button
              onClick={onSaveRecord}
              disabled={!patientData.name.trim()}
              className={`w-full py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all
                ${!patientData.name.trim() 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                  : 'bg-slate-800 text-white hover:bg-slate-900 shadow-md hover:shadow-lg'}`}
            >
              <Save size={16} />
              保存当前档案
            </button>
          </section>

          <hr className="border-slate-100" />

          {/* Section 2: Saved Records List */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <FolderOpen size={14} />
              <span>已存患者档案 ({savedRecords.length})</span>
            </div>
            
            {savedRecords.length === 0 ? (
              <div className="text-center py-4 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                <p className="text-xs text-slate-400">暂无存档记录</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                {savedRecords.map((record) => (
                  <div 
                    key={record.id}
                    className="group bg-slate-50 border border-slate-200 rounded-lg p-3 hover:bg-white hover:shadow-sm hover:border-medical-200 transition-all cursor-pointer relative"
                    onClick={() => onLoadRecord(record)}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div className="font-semibold text-slate-700 text-sm flex items-center gap-2">
                        {record.name || '未命名'}
                        {record.age && <span className="text-xs font-normal text-slate-500 bg-slate-200 px-1.5 rounded">{record.age}岁</span>}
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onDeleteRecord(record.id!); }}
                        className="text-slate-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="删除档案"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mb-1">
                      <Calendar size={10} />
                      {formatDate(record.timestamp)}
                    </div>
                    {record.requirements && (
                       <p className="text-xs text-slate-500 line-clamp-1 border-t border-slate-100 pt-1 mt-1">
                         诉求: {record.requirements}
                       </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <hr className="border-slate-100" />

          {/* Section 3: Search History */}
          <section className="space-y-3">
             <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
              <div className="flex items-center gap-2">
                <History size={14} />
                <span>搜索记录</span>
              </div>
              {searchHistory.length > 0 && (
                <button 
                  onClick={onClearHistory}
                  className="text-slate-400 hover:text-red-500 transition-colors"
                  title="清空记录"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            {searchHistory.length === 0 ? (
              <div className="text-center py-4 text-slate-400 text-xs italic">
                暂无搜索记录
              </div>
            ) : (
              <div className="space-y-2">
                {searchHistory.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => onHistorySelect(item)}
                    className="w-full text-left p-3 rounded-lg bg-slate-50 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all group flex items-start gap-2"
                  >
                    <Clock size={14} className="mt-1 text-slate-400 group-hover:text-medical-500 shrink-0" />
                    <span className="text-sm text-slate-600 group-hover:text-slate-900 line-clamp-2 leading-relaxed">
                      {item}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

        </div>
        
        {/* Footer info */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 text-[10px] text-slate-400 text-center">
          数据安全存储在本地浏览器
        </div>
      </aside>
    </>
  );
};