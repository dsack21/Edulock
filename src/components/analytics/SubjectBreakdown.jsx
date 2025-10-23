import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BookOpen } from "lucide-react";

const SUBJECT_COLORS = {
  math: '#3B82F6',
  science: '#10B981',
  english: '#8B5CF6',
  history: '#F59E0B',
  geography: '#06B6D4',
  language_arts: '#EC4899'
};

const SUBJECT_NAMES = {
  math: 'Mathematics',
  science: 'Science',
  english: 'English',
  history: 'History',
  geography: 'Geography',
  language_arts: 'Language Arts'
};

export default function SubjectBreakdown({ sessions, selectedChild }) {
  const processSubjectData = () => {
    if (sessions.length === 0) return [];

    const subjectStats = sessions.reduce((acc, session) => {
      const subject = session.subject;
      
      if (!acc[subject]) {
        acc[subject] = {
          subject: SUBJECT_NAMES[subject] || subject,
          totalQuestions: 0,
          correctAnswers: 0,
          sessions: 0,
          unlocks: 0
        };
      }
      
      acc[subject].totalQuestions += session.questions_answered;
      acc[subject].correctAnswers += session.correct_answers;
      acc[subject].sessions += 1;
      if (session.unlock_granted) acc[subject].unlocks += 1;
      
      return acc;
    }, {});

    return Object.entries(subjectStats).map(([key, data]) => ({
      ...data,
      key,
      accuracy: data.totalQuestions > 0 ? Math.round((data.correctAnswers / data.totalQuestions) * 100) : 0,
      successRate: data.sessions > 0 ? Math.round((data.unlocks / data.sessions) * 100) : 0
    }));
  };

  const subjectData = processSubjectData();

  if (sessions.length === 0) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-purple-600" />
            Subject Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No subject data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Subject Accuracy Chart */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-purple-600" />
            Accuracy by Subject
            {selectedChild && (
              <span className="text-base font-normal text-slate-600">
                - {selectedChild.name}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis 
                  dataKey="subject"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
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
                  formatter={(value) => [`${value}%`, 'Accuracy']}
                />
                <Bar 
                  dataKey="accuracy" 
                  fill="#8B5CF6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Subject Session Distribution */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle>Subject Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {subjectData.map((subject) => (
              <div key={subject.key} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: SUBJECT_COLORS[subject.key] || '#94A3B8' }}
                  />
                  <span className="font-medium text-slate-700">{subject.subject}</span>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant="secondary" className="text-xs">
                    {subject.sessions} sessions
                  </Badge>
                  <Badge 
                    className={`text-xs ${
                      subject.accuracy >= 80 ? 'bg-green-100 text-green-800' :
                      subject.accuracy >= 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}
                  >
                    {subject.accuracy}% accuracy
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          
          {subjectData.length > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-200">
              <div className="text-sm text-slate-600">
                <p><strong>Best Subject:</strong> {subjectData.sort((a, b) => b.accuracy - a.accuracy)[0]?.subject}</p>
                <p><strong>Most Practiced:</strong> {subjectData.sort((a, b) => b.sessions - a.sessions)[0]?.subject}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}