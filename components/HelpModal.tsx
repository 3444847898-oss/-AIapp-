import React from 'react';
import { X, CircleHelp, Cpu, FileDown, MousePointerClick } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <CircleHelp size={20} className="text-medical-600" />
            使用指南 & FAQ
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          <section>
            <h4 className="flex items-center gap-2 font-semibold text-slate-800 mb-2">
              <MousePointerClick size={18} className="text-blue-500" />
              如何使用本系统？
            </h4>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600 ml-1">
              <li>在 <strong>分类筛选</strong> 中选择相关的医美领域（如注射、光电等）。</li>
              <li>在搜索框输入具体的 <strong>临床问题</strong> 或症状。</li>
              <li>根据需要调整 <strong>置信度阈值</strong>（建议保持默认 60%）。</li>
              <li>点击“开始检索”，等待 AI 分析生成结构化建议。</li>
            </ol>
          </section>

          <section>
            <h4 className="flex items-center gap-2 font-semibold text-slate-800 mb-2">
              <FileDown size={18} className="text-green-500" />
              如何导出结果？
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              在生成的结果卡片右上角，您可以使用以下功能：
            </p>
            <ul className="list-disc list-inside mt-2 text-sm text-slate-600 ml-1 space-y-1">
              <li><strong>复制按钮</strong>：将完整内容复制到剪贴板。</li>
              <li><strong>下载按钮</strong>：将结果保存为 <code>.txt</code> 文本文件到本地。</li>
            </ul>
          </section>

          <section>
            <h4 className="flex items-center gap-2 font-semibold text-slate-800 mb-2">
              <Cpu size={18} className="text-purple-500" />
              它的“搜索引擎”是什么？
            </h4>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <p className="text-sm text-slate-600 leading-relaxed">
                本系统并非传统搜索引擎（如百度/Google），而是基于 <strong>Google Gemini 2.5 Flash</strong> 大型语言模型。
              </p>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                它通过深度学习海量医学文献和临床数据，根据您的上下文 <strong>实时生成</strong> 结构化建议，而非简单抓取网页链接。它能理解复杂的医疗术语并进行逻辑推理。
              </p>
            </div>
          </section>

        </div>
        
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium text-sm transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};