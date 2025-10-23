import React, { useState, useEffect } from "react";
import { Child, UnlockSession } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, Award, Clock, Brain, Target } from "lucide-react";
import { motion } from "framer-motion";
import { format, subDays, startOfDay, endOfDay } from "date-fns";

import PerformanceChart from "../components/analytics/PerformanceChart";
import SubjectBreakdown from "../components/analytics/SubjectBreakdown";
import ChildComparison from "../components/analytics/ChildComparison";
import TimeAnalytics from "../components/analytics/TimeAnalytics";

export default function Analytics() {
  const [children, setChildren] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedChild, setSelectedChild] = useState("all");
  const [timeRange, setTimeRange] = useState("7");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  const loadAnalyticsData = async () => {
    try {
      const [childrenData, sessionsData] = await Promise.all([
        Child.list(),
        UnlockSession.list("-created_date", 100) // Get more data for analytics
      ]);
      
      setChildren(childrenData);
      setSessions(sessionsData);
    } catch (error) {
      console.error("Error loading analytics data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredSessions = () => {
    let filtered = sessions;

    // Filter by child
    if (selectedChild !== "all") {
      filtered = filtered.filter(session => session.child_id === selectedChild);
    }

    // Filter by time range
    const daysBack = parseInt(timeRange);
    const cutoffDate = startOfDay(subDays(new Date(), daysBack));
    filtered = filtered.filter(session => 
      new Date(session.created_date) >= cutoffDate
    );

    return filtered;
  };

  const calculateOverallStats = () => {
    const filteredSessions = getFilteredSessions();
    
    const totalSessions = filteredSessions.length;
    const successfulUnlocks = filteredSessions.filter(s => s.unlock_granted).length;
    const totalQuestions = filteredSessions.reduce((sum, s) => sum + s.questions_answered, 0);
    const totalCorrect = filteredSessions.reduce((sum, s) => sum + s.correct_answers, 0);
    const totalLearningTime = filteredSessions.reduce((sum, s) => sum + (s.session_duration_seconds || 0), 0);
    
    const successRate = totalSessions > 0 ? (successfulUnlocks / totalSessions * 100).toFixed(1) : 0;
    const accuracy = totalQuestions > 0 ? (totalCorrect / totalQuestions * 100).toFixed(1) : 0;
    const avgSessionTime = totalSessions > 0 ? Math.round(totalLearningTime / totalSessions) : 0;

    return {
      totalSessions,
      successfulUnlocks,
      successRate,
      accuracy,
      avgSessionTime,
      totalLearningTime: Math.round(totalLearningTime / 60) // in minutes
    };
  };

  const stats = calculateOverallStats();
  const selectedChildData = children.find(c => c.id === selectedChild);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Learning Analytics</h1>
            <p className="text-slate-600">Track progress and insights across all learning sessions</p>
          </div>
          
          <div className="flex gap-3">
            <Select value={selectedChild} onValueChange={setSelectedChild}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Children</SelectItem>
                {children.map(child => (
                  <SelectItem key={child.id} value={child.id}>
                    {child.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="14">14 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="90">90 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Success Rate</p>
                  <p className="text-3xl font-bold text-green-600">{stats.successRate}%</p>
                  <p className="text-xs text-slate-500">{stats.successfulUnlocks}/{stats.totalSessions} unlocks</p>
                </div>
                <div className="p-4 rounded-2xl bg-gradient-to-br from-green-50 to-green-100">
                  <Target className="w-7 h-7 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Question Accuracy</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.accuracy}%</p>
                  <p className="text-xs text-slate-500">Overall correctness</p>
                </div>
                <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100">
                  <Brain className="w-7 h-7 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Total Sessions</p>
                  <p className="text-3xl font-bold text-purple-600">{stats.totalSessions}</p>
                  <p className="text-xs text-slate-500">Learning attempts</p>
                </div>
                <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100">
                  <BarChart3 className="w-7 h-7 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Learning Time</p>
                  <p className="text-3xl font-bold text-orange-600">{stats.totalLearningTime}m</p>
                  <p className="text-xs text-slate-500">Avg: {Math.round(stats.avgSessionTime / 60)}m per session</p>
                </div>
                <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-50 to-orange-100">
                  <Clock className="w-7 h-7 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Detailed Analytics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs defaultValue="performance" className="space-y-6">
            <TabsList className="grid grid-cols-2 lg:grid-cols-4 w-full">
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="subjects">Subjects</TabsTrigger>
              <TabsTrigger value="comparison">Comparison</TabsTrigger>
              <TabsTrigger value="time">Time Trends</TabsTrigger>
            </TabsList>

            <TabsContent value="performance">
              <PerformanceChart 
                sessions={getFilteredSessions()} 
                selectedChild={selectedChildData}
              />
            </TabsContent>

            <TabsContent value="subjects">
              <SubjectBreakdown 
                sessions={getFilteredSessions()}
                selectedChild={selectedChildData}
              />
            </TabsContent>

            <TabsContent value="comparison">
              <ChildComparison 
                children={children}
                sessions={sessions}
                timeRange={timeRange}
              />
            </TabsContent>

            <TabsContent value="time">
              <TimeAnalytics 
                sessions={getFilteredSessions()}
                timeRange={timeRange}
              />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}