import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, XCircle, Brain, BookOpen } from "lucide-react";
import { format } from "date-fns";

const subjectColors = {
  math: "bg-blue-100 text-blue-800",
  science: "bg-green-100 text-green-800",
  english: "bg-purple-100 text-purple-800",
  history: "bg-orange-100 text-orange-800",
  geography: "bg-teal-100 text-teal-800",
  language_arts: "bg-pink-100 text-pink-800"
};

export default function RecentActivity({ sessions, children }) {
  const getChildName = (childId) => {
    const child = children.find(c => c.id === childId);
    return child?.name || "Unknown";
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
      <CardHeader className="border-b border-slate-200/60">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-800">
          <Brain className="w-6 h-6 text-blue-600" />
          Recent Learning Sessions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {sessions.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <BookOpen className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-600 font-medium">No learning sessions yet</p>
            <p className="text-sm text-slate-500 mt-1">Sessions will appear here once children start answering questions</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/60">
            {sessions.slice(0, 5).map((session, index) => (
              <div key={session.id || index} className="p-6 hover:bg-slate-50/50 transition-colors duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      session.unlock_granted ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {session.unlock_granted ? (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">
                        {getChildName(session.child_id)}
                      </p>
                      <p className="text-sm text-slate-600">
                        {session.correct_answers}/{session.questions_answered} correct
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col gap-2">
                    <Badge className={subjectColors[session.subject] || "bg-gray-100 text-gray-800"}>
                      {session.subject}
                    </Badge>
                    <div className="flex items-center gap-1 text-sm text-slate-500">
                      <Clock className="w-4 h-4" />
                      {format(new Date(session.created_date), "MMM d, HH:mm")}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}