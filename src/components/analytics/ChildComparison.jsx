import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Trophy, Target } from "lucide-react";
import { subDays, startOfDay } from "date-fns";

export default function ChildComparison({ children, sessions, timeRange }) {
  const getFilteredSessions = () => {
    const daysBack = parseInt(timeRange);
    const cutoffDate = startOfDay(subDays(new Date(), daysBack));
    return sessions.filter(session => 
      new Date(session.created_date) >= cutoffDate
    );
  };

  const processComparisonData = () => {
    const filteredSessions = getFilteredSessions();
    
    return children.map(child => {
      const childSessions = filteredSessions.filter(s => s.child_id === child.id);
      const totalQuestions = childSessions.reduce((sum, s) => sum + s.questions_answered, 0);
      const totalCorrect = childSessions.reduce((sum, s) => sum + s.correct_answers, 0);
      const unlocks = childSessions.filter(s => s.unlock_granted).length;
      const learningTime = childSessions.reduce((sum, s) => sum + (s.session_duration_seconds || 0), 0);

      return {
        name: child.name,
        age: child.age,
        grade: child.grade,
        sessions: childSessions.length,
        accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
        successRate: childSessions.length > 0 ? Math.round((unlocks / childSessions.length) * 100) : 0,
        learningTime: Math.round(learningTime / 60), // in minutes
        avgSessionTime: childSessions.length > 0 ? Math.round(learningTime / childSessions.length) : 0
      };
    });
  };

  const comparisonData = processComparisonData();

  if (children.length === 0) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            Child Comparison
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No children to compare</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const topPerformer = comparisonData.reduce((best, child) => 
    child.accuracy > best.accuracy ? child : best, comparisonData[0]
  );

  const mostActive = comparisonData.reduce((most, child) => 
    child.sessions > most.sessions ? child : most, comparisonData[0]
  );

  return (
    <div className="space-y-6">
      {/* Highlights */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200/60">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-xl">
                <Trophy className="w-8 h-8 text-yellow-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Top Performer</h3>
                <p className="text-2xl font-bold text-yellow-600">{topPerformer?.name}</p>
                <p className="text-sm text-slate-600">{topPerformer?.accuracy}% accuracy</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200/60">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Target className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Most Active</h3>
                <p className="text-2xl font-bold text-blue-600">{mostActive?.name}</p>
                <p className="text-sm text-slate-600">{mostActive?.sessions} sessions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Chart */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            Performance Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis 
                  dataKey="name"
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
                />
                <Bar dataKey="accuracy" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="successRate" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex justify-center gap-8 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-indigo-500 rounded-full" />
              <span className="text-sm text-slate-600">Question Accuracy</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full" />
              <span className="text-sm text-slate-600">Unlock Success Rate</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Comparison Table */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle>Detailed Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Child</th>
                  <th className="text-center py-3 px-4 font-semibold text-slate-700">Sessions</th>
                  <th className="text-center py-3 px-4 font-semibold text-slate-700">Accuracy</th>
                  <th className="text-center py-3 px-4 font-semibold text-slate-700">Success Rate</th>
                  <th className="text-center py-3 px-4 font-semibold text-slate-700">Learning Time</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((child, index) => (
                  <tr key={child.name} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-slate-800">{child.name}</p>
                        <p className="text-sm text-slate-600">Age {child.age}, Grade {child.grade}</p>
                      </div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <Badge variant="secondary">{child.sessions}</Badge>
                    </td>
                    <td className="text-center py-4 px-4">
                      <Badge className={
                        child.accuracy >= 80 ? 'bg-green-100 text-green-800' :
                        child.accuracy >= 60 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }>
                        {child.accuracy}%
                      </Badge>
                    </td>
                    <td className="text-center py-4 px-4">
                      <Badge className={
                        child.successRate >= 80 ? 'bg-green-100 text-green-800' :
                        child.successRate >= 60 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }>
                        {child.successRate}%
                      </Badge>
                    </td>
                    <td className="text-center py-4 px-4">
                      <span className="text-slate-700">{child.learningTime}m</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}