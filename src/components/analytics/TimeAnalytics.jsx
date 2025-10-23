import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Clock, Calendar } from "lucide-react";
import { format, parseISO, getHours } from "date-fns";

export default function TimeAnalytics({ sessions, timeRange }) {
  const processHourlyData = () => {
    if (sessions.length === 0) return [];

    const hourlyStats = sessions.reduce((acc, session) => {
      const hour = getHours(parseISO(session.created_date));
      
      if (!acc[hour]) {
        acc[hour] = {
          hour: `${hour}:00`,
          sessions: 0,
          unlocks: 0,
          totalTime: 0
        };
      }
      
      acc[hour].sessions += 1;
      if (session.unlock_granted) acc[hour].unlocks += 1;
      acc[hour].totalTime += session.session_duration_seconds || 0;
      
      return acc;
    }, {});

    return Array.from({ length: 24 }, (_, i) => ({
      hour: `${i}:00`,
      sessions: hourlyStats[i]?.sessions || 0,
      unlocks: hourlyStats[i]?.unlocks || 0,
      avgTime: hourlyStats[i] ? Math.round(hourlyStats[i].totalTime / hourlyStats[i].sessions) : 0
    })).filter(data => data.sessions > 0);
  };

  const processDailyTrend = () => {
    if (sessions.length === 0) return [];

    const dailyStats = sessions.reduce((acc, session) => {
      const date = format(parseISO(session.created_date), 'MMM dd');
      
      if (!acc[date]) {
        acc[date] = {
          date,
          sessions: 0,
          learningTime: 0
        };
      }
      
      acc[date].sessions += 1;
      acc[date].learningTime += (session.session_duration_seconds || 0) / 60; // in minutes
      
      return acc;
    }, {});

    return Object.values(dailyStats)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const hourlyData = processHourlyData();
  const dailyData = processDailyTrend();

  const peakHour = hourlyData.reduce((peak, current) => 
    current.sessions > peak.sessions ? current : peak, hourlyData[0] || { hour: 'N/A', sessions: 0 }
  );

  const avgDailyTime = dailyData.length > 0 
    ? Math.round(dailyData.reduce((sum, day) => sum + day.learningTime, 0) / dailyData.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Time Insights */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200/60">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-100 rounded-xl">
                <Clock className="w-8 h-8 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Peak Learning Hour</h3>
                <p className="text-2xl font-bold text-indigo-600">{peakHour.hour}</p>
                <p className="text-sm text-slate-600">{peakHour.sessions} sessions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200/60">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <Calendar className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Daily Average</h3>
                <p className="text-2xl font-bold text-green-600">{avgDailyTime}m</p>
                <p className="text-sm text-slate-600">Learning time per day</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Learning Activity by Hour */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-600" />
            Learning Activity by Hour
          </CardTitle>
        </CardHeader>
        <CardContent>
          {hourlyData.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">No hourly data available</p>
              </div>
            </div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis 
                    dataKey="hour"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                    formatter={(value, name) => [
                      value,
                      name === 'sessions' ? 'Learning Sessions' : 'Successful Unlocks'
                    ]}
                  />
                  <Bar dataKey="sessions" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="unlocks" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily Learning Time Trend */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-6 h-6 text-green-600" />
            Daily Learning Time Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dailyData.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">No daily trend data available</p>
              </div>
            </div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                    formatter={(value, name) => [
                      `${Math.round(value)}m`,
                      name === 'learningTime' ? 'Learning Time' : 'Sessions'
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="learningTime"
                    stroke="#10B981"
                    strokeWidth={3}
                    dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}