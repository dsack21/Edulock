import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Plus, Settings, BarChart3, BookOpen, Zap } from "lucide-react";

export default function QuickActions({ childrenCount }) {
  const actions = [
    {
      title: "Add New Child",
      description: "Set up parental controls for another child",
      icon: Plus,
      href: createPageUrl("Children"),
      color: "from-blue-500 to-blue-600",
      disabled: false
    },
    {
      title: "Configure Questions",
      description: "Customize subjects and difficulty",
      icon: Settings,
      href: createPageUrl("QuestionSettings"),
      color: "from-emerald-500 to-emerald-600",
      disabled: childrenCount === 0
    },
    {
      title: "View Analytics",
      description: "Track learning progress",
      icon: BarChart3,
      href: createPageUrl("Analytics"),
      color: "from-purple-500 to-purple-600",
      disabled: false
    },
    {
      title: "Test Unlock",
      description: "Try the child unlock experience",
      icon: BookOpen,
      href: createPageUrl("ChildUnlock"),
      color: "from-orange-500 to-orange-600",
      disabled: false
    }
  ];

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
      <CardHeader className="border-b border-slate-200/60">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-800">
          <Zap className="w-6 h-6 text-yellow-500" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {actions.map((action, index) => (
          <div key={action.title}>
            {action.disabled ? (
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 opacity-60">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-slate-200 rounded-lg">
                    <action.icon className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-600">{action.title}</p>
                    <p className="text-sm text-slate-500">{action.description}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500">Add a child first to enable this feature</p>
              </div>
            ) : (
              <Link to={action.href}>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start p-4 h-auto hover:bg-slate-50 rounded-xl border border-slate-200/60 hover:border-slate-300/60 transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-gradient-to-r ${action.color}`}>
                      <action.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-slate-800">{action.title}</p>
                      <p className="text-sm text-slate-600">{action.description}</p>
                    </div>
                  </div>
                </Button>
              </Link>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}