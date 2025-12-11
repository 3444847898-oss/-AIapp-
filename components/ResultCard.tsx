import React, { useState } from 'react';
import { Copy, Check, ShieldCheck, AlertTriangle, Stethoscope, FileText, Activity, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { MedicalInsight } from '../types';

interface ResultCardProps {
  data: MedicalInsight;
  threshold: number;
}

interface CollapsibleSectionProps {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  defaultOpen?: boolean;
  headerColorClass?: string;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ 
  title, 
  icon: Icon, 
  children, 
  defaultOpen = true,
  headerColorClass = "text-slate-800"
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full px-5 py-4 flex justify-between items-center bg-slate-50/50 hover:bg-slate-50 transition-colors"
      >
        <div className={`flex items-center gap-2 font-semibold ${headerColorClass}`}>
          <Icon size={18} className="opacity-80" />
          {title}
        </div>
        <div className="text-slate-400">
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>
      
      {isOpen && (
        <div className="p-5 border-t border-slate-100 animate-slide-down">
          {children}
        </div>
      )}
    </div>
  );
};

export const ResultCard: React.FC<ResultCardProps> = ({ data, threshold }) => {
  const [copied, setCopied] = useState(false);

  const getTextContent = () => `
${data.title}
置信度: ${(data.confidence * 100).toFixed(0)}%

摘要:
${data.summary}

核心要点:
${data.keyPoints.map(p => `- ${p}`).join('\n')}

风险与并发症:
${data.risks.map(r => `- ${r}`).join('\n')}

专业建议:
${data.advice}
  `.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(getTextContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const text = getTextContent();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${data.title.replace(/\s+/g, '_')}_medical_insight.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isLowConfidence = data.confidence < threshold;
  const confidencePercent = Math.round(data.confidence * 100);

  let confidenceColor = "text-green-600 bg-green-50 border-green-200";
  if (confidencePercent < 60) confidenceColor = "text-red-600 bg-red-50 border-red-200";
  else if (confidencePercent < 80) confidenceColor = "text-amber-600 bg-amber-50 border-amber-200";

  if (isLowConfidence) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center flex flex-col items-center justify-center space-y-4 animate-fade-in">
        <div className="bg-amber-100 p-3 rounded-full">
          <AlertTriangle className="w-8 h-8 text-amber-600" />
        </div>
        <h3 className="text-xl font-semibold text-slate-800">结果被过滤</h3>
        <p className="text-slate-500 max-w-md">
          AI 生成回复的置信度为 <strong>{confidencePercent}%</strong>, 
          低于您设定的阈值 <strong>{Math.round(threshold * 100)}%</strong>。
        </p>
        <div className="text-sm text-slate-400">
           尝试降低阈值或优化搜索关键词。
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden transition-all duration-300 hover:shadow-lg animate-slide-up">
      {/* Header */}
      <div className="bg-gradient-to-r from-medical-50 to-white px-6 py-5 border-b border-medical-100 flex justify-between items-start">
        <div className="flex items-start gap-3">
          <div className="bg-white p-2 rounded-lg shadow-sm border border-medical-100 text-medical-600 mt-1">
            <Stethoscope size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 leading-tight">{data.title}</h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200 uppercase tracking-wider">
                AI 生成
              </span>
              <div className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded border ${confidenceColor}`}>
                <Activity size={12} />
                <span>置信度 {confidencePercent}%</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={handleDownload}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors relative group"
            title="下载文本"
          >
            <Download size={20} />
          </button>
          <button
            onClick={handleCopy}
            className="p-2 text-slate-400 hover:text-medical-600 hover:bg-medical-50 rounded-full transition-colors relative group"
            title="复制摘要"
          >
            {copied ? <Check size={20} className="text-green-500" /> : <Copy size={20} />}
          </button>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-6 space-y-6">
        
        {/* Summary (Always Visible) */}
        <div className="prose prose-slate max-w-none mb-2">
          <p className="text-slate-600 leading-relaxed text-lg">{data.summary}</p>
        </div>

        {/* Collapsible Sections */}
        <div className="space-y-4">
          
          {/* Key Points */}
          <CollapsibleSection title="核心要点" icon={FileText} headerColorClass="text-medical-700">
            <ul className="space-y-2">
                {data.keyPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-medical-400 mt-1.5 shrink-0" />
                        <span>{point}</span>
                    </li>
                ))}
            </ul>
          </CollapsibleSection>

          {/* Risks */}
          <CollapsibleSection title="风险与并发症" icon={AlertTriangle} headerColorClass="text-red-700">
             <ul className="space-y-2">
                {data.risks.map((risk, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                        <span>{risk}</span>
                    </li>
                ))}
            </ul>
          </CollapsibleSection>

          {/* Professional Advice */}
          <CollapsibleSection title="专业建议" icon={ShieldCheck} headerColorClass="text-indigo-700">
             <p className="text-slate-700 italic border-l-4 border-indigo-200 pl-4 py-1">
                "{data.advice}"
            </p>
          </CollapsibleSection>

        </div>
      </div>
    </div>
  );
};