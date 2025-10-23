import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function PerformanceChart({ sessions, selectedChild }) {
  const processChartData = () => {
    if (sessions.length === 0) return [];

    // Group sessions by date
    const groupedByDate = sessions.reduce((acc, session) => {
      const date = format(parseISO(session.created_date), 'MMM dd');
      
      if (!acc[date]) {
        acc[date] = {
          date,
          sessions: [],
          totalQuestions: 0,
          totalCorrect: 0,
          unlocks: 0
        };
      }
      
      acc[date].sessions.push(session);
      acc[date].totalQuestions += session.questions_answered;
      acc[date].totalCorrect += session.correct_answers;
      if (session.unlock_granted) acc[date].unlocks++;
      
      return acc;
    }, {});

    // Convert to chart data
    return Object.values(groupedByDate)
      .map(day => ({
        date: day.date,
        accuracy: day.totalQuestions > 0 ? Math.round((day.totalCorrect / day.totalQuestions) * 100) : 0,
        successRate: day.sessions.length > 0 ? Math.round((day.unlocks / day.sessions.length) * 100) : 0,
        sessions: day.sessions.length
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const chartData = processChartData();

  if (sessions.length === 0) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            Performance Over Time
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <TrendingUp className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No data available for the selected period</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-blue-600" />
          Performance Over Time
          {selectedChild && (
            <span className="text-base font-normal text-slate-600">
              - {selectedChild.name}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="successGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis 
                dataKey="date" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 12 }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 12 }}
                domain={[0, 100]}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
                formatter={(value, name) => [
                  `${value}%`, 
                  name === 'accuracy' ? 'Question Accuracy' : 'Unlock Success Rate'
                ]}
              />
              <Area
                type="monotone"
                dataKey="accuracy"
                stroke="#3B82F6"
                strokeWidth={2}
                fill="url(#accuracyGradient)"
              />
              <Area
                type="monotone"
                dataKey="successRate"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#successGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-8 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full" />
            <span className="text-sm text-slate-600">Question Accuracy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <span className="text-sm text-slate-600">Unlock Success Rate</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}