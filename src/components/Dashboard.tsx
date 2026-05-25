import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  CheckCircle2, 
  AlertCircle, 
  MessageSquare, 
  TrendingUp, 
  User, 
  Clock, 
  ChevronRight,
  ArrowLeft
} from 'lucide-react';
import { AnalysisResult } from '@/src/services/gemini';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface DashboardProps {
  data: AnalysisResult;
  onBack: () => void;
}

export function Dashboard({ data, onBack }: DashboardProps) {
  return (
    <div className="max-w-7xl mx-auto w-full space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Upload
          </button>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Call Intelligence Report</h1>
          <p className="text-slate-500 max-w-2xl">{data.summary}</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Duration</p>
            <p className="text-lg font-bold text-slate-900">
              {data.transcript[data.transcript.length - 1]?.timestamp || "0:00"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Sentiment Graph & Coaching Card */}
        <div className="lg:col-span-2 space-y-8">
          {/* Sentiment Graph */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Engagement Sentiment</h2>
              </div>
              <div className="flex items-center gap-4 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="text-slate-500">Engagement Level</span>
                </div>
              </div>
            </div>

            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.sentimentData}>
                  <defs>
                    <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="time" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis 
                    hide
                    domain={[0, 1]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                      padding: '12px 16px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="engagement" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorEngagement)" 
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Coaching Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Strengths */}
            <div className="bg-emerald-50/50 border border-emerald-100 rounded-3xl p-8 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-emerald-900">Key Strengths</h3>
              </div>
              <ul className="space-y-4">
                {data.coachingCard.strengths.map((strength, idx) => (
                  <li key={idx} className="flex gap-3 text-emerald-800">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                    <p className="text-sm font-medium leading-relaxed">{strength}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Opportunities */}
            <div className="bg-amber-50/50 border border-amber-100 rounded-3xl p-8 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-amber-900">Missed Opportunities</h3>
              </div>
              <ul className="space-y-4">
                {data.coachingCard.opportunities.map((opportunity, idx) => (
                  <li key={idx} className="flex gap-3 text-amber-800">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                    <p className="text-sm font-medium leading-relaxed">{opportunity}</p>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Diarized Transcript */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white border border-slate-200 rounded-3xl flex flex-col h-[700px] shadow-sm"
        >
          <div className="p-8 border-bottom border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Diarized Transcript</h2>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-8 pt-0 space-y-6 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
            {data.transcript.map((segment, idx) => {
              const isSalesperson = segment.speaker.toLowerCase().includes('salesperson') || segment.speaker.toLowerCase().includes('speaker a');
              
              return (
                <div key={idx} className={cn(
                  "flex flex-col gap-2",
                  isSalesperson ? "items-start" : "items-end"
                )}>
                  <div className={cn(
                    "flex items-center gap-2 text-xs font-bold uppercase tracking-wider",
                    isSalesperson ? "text-blue-600" : "text-slate-400"
                  )}>
                    {isSalesperson ? <User className="w-3 h-3" /> : null}
                    <span>{segment.speaker}</span>
                    <span className="text-slate-300 font-normal">•</span>
                    <span className="text-slate-400 font-normal">{segment.timestamp}</span>
                  </div>
                  <div className={cn(
                    "max-w-[90%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                    isSalesperson 
                      ? "bg-blue-50 text-blue-900 rounded-tl-none border border-blue-100" 
                      : "bg-slate-50 text-slate-700 rounded-tr-none border border-slate-100"
                  )}>
                    {segment.text}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
