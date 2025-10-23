
import React, { useState, useEffect } from "react";
import { Child, QuestionSettings as QuestionSettingsEntity } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Settings, BookOpen, Clock, Smartphone, Brain, CheckCircle, Plus, X, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SUBJECTS = [
  { id: "math", name: "Mathematics", icon: "🔢", color: "bg-blue-100 text-blue-800" },
  { id: "science", name: "Science", icon: "🧪", color: "bg-green-100 text-green-800" },
  { id: "english", name: "English", icon: "📚", color: "bg-purple-100 text-purple-800" },
  { id: "history", name: "History", icon: "🏛️", color: "bg-orange-100 text-orange-800" },
  { id: "geography", name: "Geography", icon: "🗺️", color: "bg-teal-100 text-teal-800" },
  { id: "language_arts", name: "Language Arts", icon: "✍️", color: "bg-pink-100 text-pink-800" }
];

const POPULAR_APPS = [
  "TikTok", "Instagram", "Snapchat", "YouTube", "Discord", 
  "Roblox", "Minecraft", "Fortnite", "WhatsApp", "Twitter"
];

export default function QuestionSettings() {
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState("");
  const [settings, setSettings] = useState({
    subjects: [],
    difficulty_level: "medium",
    questions_per_unlock: 3,
    time_limit_minutes: 60, // Default to 60 minutes
    blocked_apps: [],
    question_source: "mixed", // New field added
    current_topics: {
      math: [],
      science: [],
      english: [],
      history: [],
      geography: [],
      language_arts: []
    },
    custom_subjects: [], // New field for custom subjects
    learning_objectives: "",
    curriculum_notes: ""
  });
  const [customApp, setCustomApp] = useState("");
  const [newTopics, setNewTopics] = useState({
    math: "",
    science: "",
    english: "",
    history: "",
    geography: "",
    language_arts: ""
  });
  const [customSubjectTopics, setCustomSubjectTopics] = useState({}); // Stores new topic input for each custom subject
  const [newCustomSubject, setNewCustomSubject] = useState(""); // Input for new custom subject name
  const [showCustomSubjectForm, setShowCustomSubjectForm] = useState(false); // Toggle custom subject form visibility
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // State to manage the "Custom" option for questions_per_unlock
  const [selectedQuestionsOption, setSelectedQuestionsOption] = useState("3");

  useEffect(() => {
    loadChildren();
  }, []);

  useEffect(() => {
    if (selectedChild) {
      loadSettingsForChild(selectedChild);
    }
  }, [selectedChild]);

  const loadChildren = async () => {
    const data = await Child.list();
    setChildren(data);
  };

  const loadSettingsForChild = async (childId) => {
    try {
      const existingSettings = await QuestionSettingsEntity.filter({ child_id: childId });
      if (existingSettings.length > 0) {
        const loadedSettings = {
          ...existingSettings[0],
          question_source: existingSettings[0].question_source || "mixed", // Load or default
          current_topics: existingSettings[0].current_topics || {
            math: [], science: [], english: [], history: [], geography: [], language_arts: []
          },
          custom_subjects: existingSettings[0].custom_subjects || [], // Load custom subjects
          learning_objectives: existingSettings[0].learning_objectives || "",
          curriculum_notes: existingSettings[0].curriculum_notes || ""
        };
        setSettings(loadedSettings);
        // Set selectedQuestionsOption based on loaded settings
        setSelectedQuestionsOption(loadedSettings.questions_per_unlock > 10 ? "custom" : loadedSettings.questions_per_unlock.toString());
      } else {
        // Reset to defaults if no settings exist
        setSettings({
          subjects: [],
          difficulty_level: "medium",
          questions_per_unlock: 3,
          time_limit_minutes: 60,
          blocked_apps: [],
          question_source: "mixed", // Default on reset
          current_topics: {
            math: [], science: [], english: [], history: [], geography: [], language_arts: []
          },
          custom_subjects: [], // Default custom subjects
          learning_objectives: "",
          curriculum_notes: ""
        });
        // Reset selectedQuestionsOption to default
        setSelectedQuestionsOption("3");
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  const handleSubjectToggle = (subjectId) => {
    setSettings(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subjectId)
        ? prev.subjects.filter(s => s !== subjectId)
        : [...prev.subjects, subjectId]
    }));
  };

  const addTopicToSubject = (subjectId) => {
    const topicText = newTopics[subjectId].trim();
    if (topicText) {
      setSettings(prev => ({
        ...prev,
        current_topics: {
          ...prev.current_topics,
          [subjectId]: [
            ...(prev.current_topics[subjectId] || []),
            topicText
          ]
        }
      }));
      setNewTopics(prev => ({
        ...prev,
        [subjectId]: ""
      }));
    }
  };

  const removeTopic = (subjectId, topicIndex) => {
    setSettings(prev => ({
      ...prev,
      current_topics: {
        ...prev.current_topics,
        [subjectId]: prev.current_topics[subjectId].filter((_, index) => index !== topicIndex)
      }
    }));
  };

  const addCustomSubject = () => {
    const subjectName = newCustomSubject.trim();
    if (subjectName) {
      const subjectId = `custom_${Date.now()}`;
      setSettings(prev => ({
        ...prev,
        custom_subjects: [
          ...prev.custom_subjects,
          {
            id: subjectId,
            name: subjectName,
            topics: []
          }
        ]
      }));
      setNewCustomSubject("");
      setShowCustomSubjectForm(false);
    }
  };

  const removeCustomSubject = (subjectId) => {
    setSettings(prev => ({
      ...prev,
      custom_subjects: prev.custom_subjects.filter(s => s.id !== subjectId)
    }));
    // Clean up topic input state
    setCustomSubjectTopics(prev => {
      const newState = { ...prev };
      delete newState[subjectId];
      return newState;
    });
  };

  const addTopicToCustomSubject = (subjectId) => {
    const topicText = (customSubjectTopics[subjectId] || "").trim();
    if (topicText) {
      setSettings(prev => ({
        ...prev,
        custom_subjects: prev.custom_subjects.map(subject =>
          subject.id === subjectId
            ? { ...subject, topics: [...subject.topics, topicText] }
            : subject
        )
      }));
      setCustomSubjectTopics(prev => ({
        ...prev,
        [subjectId]: ""
      }));
    }
  };

  const removeTopicFromCustomSubject = (subjectId, topicIndex) => {
    setSettings(prev => ({
      ...prev,
      custom_subjects: prev.custom_subjects.map(subject =>
        subject.id === subjectId
          ? { ...subject, topics: subject.topics.filter((_, index) => index !== topicIndex) }
          : subject
      )
    }));
  };

  const handleAppToggle = (app) => {
    setSettings(prev => ({
      ...prev,
      blocked_apps: prev.blocked_apps.includes(app)
        ? prev.blocked_apps.filter(a => a !== app)
        : [...prev.blocked_apps, app]
    }));
  };

  const addCustomApp = () => {
    if (customApp && !settings.blocked_apps.includes(customApp)) {
      setSettings(prev => ({
        ...prev,
        blocked_apps: [...prev.blocked_apps, customApp]
      }));
      setCustomApp("");
    }
  };

  const removeApp = (app) => {
    setSettings(prev => ({
      ...prev,
      blocked_apps: prev.blocked_apps.filter(a => a !== app)
    }));
  };

  const handleSave = async () => {
    if (!selectedChild || (settings.subjects.length === 0 && settings.custom_subjects.length === 0)) return;

    setSaving(true);
    try {
      // Check if settings already exist
      const existingSettings = await QuestionSettingsEntity.filter({ child_id: selectedChild });
      
      const settingsData = {
        ...settings,
        child_id: selectedChild
      };

      if (existingSettings.length > 0) {
        await QuestionSettingsEntity.update(existingSettings[0].id, settingsData);
      } else {
        await QuestionSettingsEntity.create(settingsData);
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Error saving settings:", error);
    } finally {
      setSaving(false);
    }
  };

  const selectedChildData = children.find(c => c.id === selectedChild);

  const areCustomTopicsDisabled = settings.question_source === "age_appropriate";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Question Settings</h1>
          <p className="text-slate-600">Configure learning requirements for each child</p>
        </motion.div>

        {children.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-orange-50 to-amber-100 rounded-3xl mx-auto mb-6 flex items-center justify-center">
              <Settings className="w-12 h-12 text-orange-500" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">No children found</h3>
            <p className="text-slate-600 mb-6">Add children first to configure their question settings</p>
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              Add Child
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {/* Child Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-blue-600" />
                    Select Child
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={selectedChild} onValueChange={setSelectedChild}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a child to configure" />
                    </SelectTrigger>
                    <SelectContent>
                      {children.map(child => (
                        <SelectItem key={child.id} value={child.id}>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs font-bold">
                                {child.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            {child.name} (Age {child.age}, Grade {child.grade})
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            </motion.div>

            {selectedChild && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-6"
              >
                {/* Subject Selection with Curriculum Customization */}
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="w-6 h-6 text-purple-600" />
                      Learning Subjects & Curriculum
                    </CardTitle>
                    <p className="text-sm text-slate-600">
                      Select subjects and customize topics based on what {selectedChildData?.name} is learning in school
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Question Source Selection */}
                    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg p-4">
                      <Label className="text-sm font-semibold text-slate-700 mb-3 block">
                        Question Generation Method
                      </Label>
                      <div className="grid md:grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setSettings(prev => ({...prev, question_source: "custom_only"}))}
                          className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                            settings.question_source === "custom_only"
                              ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center ${
                              settings.question_source === "custom_only" ? 'border-indigo-500' : 'border-slate-300'
                            }`}>
                              {settings.question_source === "custom_only" && (
                                <div className="w-3 h-3 rounded-full bg-indigo-500" />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-slate-800 text-sm mb-1">Custom Topics Only</p>
                              <p className="text-xs text-slate-600">Questions only from topics you add below</p>
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSettings(prev => ({...prev, question_source: "age_appropriate"}))}
                          className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                            settings.question_source === "age_appropriate"
                              ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center ${
                              settings.question_source === "age_appropriate" ? 'border-indigo-500' : 'border-slate-300'
                            }`}>
                              {settings.question_source === "age_appropriate" && (
                                <div className="w-3 h-3 rounded-full bg-indigo-500" />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-slate-800 text-sm mb-1">Age-Appropriate</p>
                              <p className="text-xs text-slate-600">Random questions for their grade level</p>
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSettings(prev => ({...prev, question_source: "mixed"}))}
                          className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                            settings.question_source === "mixed"
                              ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center ${
                              settings.question_source === "mixed" ? 'border-indigo-500' : 'border-slate-300'
                            }`}>
                              {settings.question_source === "mixed" && (
                                <div className="w-3 h-3 rounded-full bg-indigo-500" />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-slate-800 text-sm mb-1">Mixed (Recommended)</p>
                              <p className="text-xs text-slate-600">Combination of both custom and general</p>
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Standard Subjects Grid */}
                    <div className="grid gap-6">
                      {SUBJECTS.map(subject => (
                        <div
                          key={subject.id}
                          className={`border-2 rounded-xl transition-all duration-200 ${
                            settings.subjects.includes(subject.id)
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-slate-200'
                          }`}
                        >
                          {/* Subject Header */}
                          <div
                            onClick={() => handleSubjectToggle(subject.id)}
                            className="p-4 cursor-pointer hover:bg-slate-50/50 transition-colors rounded-t-xl"
                          >
                            <div className="flex items-center gap-3">
                              <Checkbox
                                checked={settings.subjects.includes(subject.id)}
                                readOnly
                              />
                              <span className="text-2xl">{subject.icon}</span>
                              <div className="flex-1">
                                <p className="font-semibold text-slate-800">{subject.name}</p>
                                <p className="text-sm text-slate-600">
                                  Grade-appropriate questions
                                  {settings.current_topics[subject.id]?.length > 0 && 
                                    ` • ${settings.current_topics[subject.id].length} custom topics`
                                  }
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Subject Customization (shown when selected) */}
                          {settings.subjects.includes(subject.id) && (
                            <div className="px-4 pb-4 border-t border-slate-200/60 bg-white/50">
                              <div className="mt-4 space-y-3">
                                <div className="flex items-center gap-2 mb-2">
                                  <BookOpen className="w-4 h-4 text-slate-500" />
                                  <Label className="text-sm font-medium text-slate-700">
                                    Current School Topics
                                    {settings.question_source === "custom_only" && (
                                      <span className="ml-2 text-xs text-indigo-600 font-semibold">(Required)</span>
                                    )}
                                    {settings.question_source === "age_appropriate" && (
                                      <span className="ml-2 text-xs text-slate-500">(Optional - not used)</span>
                                    )}
                                  </Label>
                                </div>
                                
                                {/* Add Topic Input */}
                                <div className="flex gap-2">
                                  <Input
                                    placeholder={`Add ${subject.name.toLowerCase()} topic (e.g., "Fractions", "Multiplication")`}
                                    value={newTopics[subject.id] || ""}
                                    onChange={(e) => setNewTopics(prev => ({
                                      ...prev,
                                      [subject.id]: e.target.value
                                    }))}
                                    onKeyPress={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        addTopicToSubject(subject.id);
                                      }
                                    }}
                                    className="text-sm"
                                    disabled={areCustomTopicsDisabled}
                                  />
                                  <Button
                                    type="button"
                                    onClick={() => addTopicToSubject(subject.id)}
                                    disabled={!newTopics[subject.id]?.trim() || areCustomTopicsDisabled}
                                    size="sm"
                                    variant="outline"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </Button>
                                </div>

                                {/* Current Topics */}
                                {settings.current_topics[subject.id]?.length > 0 && (
                                  <div className="flex flex-wrap gap-2 pt-2">
                                    {settings.current_topics[subject.id].map((topic, index) => (
                                      <Badge
                                        key={index}
                                        variant="secondary"
                                        className="bg-white border border-slate-300 hover:bg-red-50 cursor-pointer transition-colors"
                                        onClick={() => removeTopic(subject.id, index)}
                                      >
                                        {topic}
                                        <X className="w-3 h-3 ml-1" />
                                      </Badge>
                                    ))}
                                  </div>
                                )}

                                {/* Help Text */}
                                {settings.current_topics[subject.id]?.length === 0 && (
                                  <>
                                    {settings.question_source === "custom_only" && (
                                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                                        <p className="text-xs text-amber-800 font-medium">
                                          ⚠️ You must add topics for this subject since you selected "Custom Topics Only"
                                        </p>
                                      </div>
                                    )}
                                    {areCustomTopicsDisabled && (
                                      <p className="text-xs text-slate-500 italic">
                                        Custom topics are disabled - using age-appropriate questions only
                                      </p>
                                    )}
                                    {!areCustomTopicsDisabled && settings.question_source !== "custom_only" && (
                                      <p className="text-xs text-slate-500 italic">
                                        Add topics to generate more relevant questions for {subject.name.toLowerCase()}
                                      </p>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}

                      {/* Custom Subjects */}
                      {settings.custom_subjects.map((customSubject) => (
                        <div
                          key={customSubject.id}
                          className="border-2 border-indigo-500 bg-indigo-50 rounded-xl transition-all duration-200"
                        >
                          {/* Custom Subject Header */}
                          <div className="p-4 bg-white/50">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className="text-2xl">📝</span>
                                <div className="flex-1">
                                  <p className="font-semibold text-slate-800">{customSubject.name}</p>
                                  <p className="text-sm text-slate-600">
                                    Custom subject • {customSubject.topics.length} topic{customSubject.topics.length !== 1 ? 's' : ''}
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeCustomSubject(customSubject.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          {/* Custom Subject Topics */}
                          <div className="px-4 pb-4 border-t border-indigo-200/60 bg-white/50">
                            <div className="mt-4 space-y-3">
                              <div className="flex items-center gap-2 mb-2">
                                <BookOpen className="w-4 h-4 text-slate-500" />
                                <Label className="text-sm font-medium text-slate-700">
                                  Topics for {customSubject.name}
                                  {settings.question_source === "custom_only" && (
                                    <span className="ml-2 text-xs text-indigo-600 font-semibold">(Required)</span>
                                  )}
                                  {areCustomTopicsDisabled && (
                                      <span className="ml-2 text-xs text-slate-500">(Optional - not used)</span>
                                    )}
                                </Label>
                              </div>
                              
                              {/* Add Topic Input */}
                              <div className="flex gap-2">
                                <Input
                                  placeholder={`Add topic for ${customSubject.name}`}
                                  value={customSubjectTopics[customSubject.id] || ""}
                                  onChange={(e) => setCustomSubjectTopics(prev => ({
                                    ...prev,
                                    [customSubject.id]: e.target.value
                                  }))}
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      addTopicToCustomSubject(customSubject.id);
                                    }
                                  }}
                                  className="text-sm"
                                  disabled={areCustomTopicsDisabled}
                                />
                                <Button
                                  type="button"
                                  onClick={() => addTopicToCustomSubject(customSubject.id)}
                                  disabled={!customSubjectTopics[customSubject.id]?.trim() || areCustomTopicsDisabled}
                                  size="sm"
                                  variant="outline"
                                >
                                  <Plus className="w-4 h-4" />
                                </Button>
                              </div>

                              {/* Current Topics */}
                              {customSubject.topics.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-2">
                                  {customSubject.topics.map((topic, index) => (
                                    <Badge
                                      key={index}
                                      variant="secondary"
                                      className="bg-white border border-indigo-300 hover:bg-red-50 cursor-pointer transition-colors"
                                      onClick={() => removeTopicFromCustomSubject(customSubject.id, index)}
                                    >
                                      {topic}
                                      <X className="w-3 h-3 ml-1" />
                                    </Badge>
                                  ))}
                                </div>
                              )}

                              {/* Help Text */}
                              {customSubject.topics.length === 0 && (
                                <>
                                  {settings.question_source === "custom_only" && (
                                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                                      <p className="text-xs text-amber-800 font-medium">
                                        ⚠️ Custom subjects require at least one topic to generate questions
                                      </p>
                                    </div>
                                  )}
                                  {areCustomTopicsDisabled && (
                                    <p className="text-xs text-slate-500 italic">
                                      Custom topics are disabled - not used in age-appropriate mode.
                                    </p>
                                  )}
                                  {!areCustomTopicsDisabled && settings.question_source !== "custom_only" && (
                                    <p className="text-xs text-slate-500 italic">
                                      Add topics to generate more relevant questions for {customSubject.name}
                                    </p>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Add Custom Subject Button */}
                      <AnimatePresence>
                        {showCustomSubjectForm ? (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="border-2 border-dashed border-indigo-300 bg-indigo-50/50 rounded-xl p-4 overflow-hidden"
                          >
                            <Label className="text-sm font-medium text-slate-700 mb-2 block">
                              Create Custom Subject
                            </Label>
                            <div className="flex gap-2">
                              <Input
                                placeholder="Enter subject name (e.g., Music, Art, Coding)"
                                value={newCustomSubject}
                                onChange={(e) => setNewCustomSubject(e.target.value)}
                                onKeyPress={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    addCustomSubject();
                                  }
                                }}
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                onClick={addCustomSubject}
                                disabled={!newCustomSubject.trim()}
                                className="bg-indigo-600 hover:bg-indigo-700"
                              >
                                <Plus className="w-4 h-4 mr-2" />
                                Add
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                  setShowCustomSubjectForm(false);
                                  setNewCustomSubject("");
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.button
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            type="button"
                            onClick={() => setShowCustomSubjectForm(true)}
                            className="w-full border-2 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/50 rounded-xl p-6 transition-all duration-200 group"
                          >
                            <div className="flex items-center justify-center gap-3 text-slate-600 group-hover:text-indigo-600">
                              <Plus className="w-5 h-5" />
                              <span className="font-medium">Add Custom Subject</span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              Create your own subject with custom topics
                            </p>
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* AI Enhancement Note */}
                    {(settings.subjects.length > 0 || settings.custom_subjects.length > 0) && (
                      <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex gap-3">
                          <Brain className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <h5 className="font-semibold text-blue-900 mb-1">Smart Question Generation</h5>
                            <p className="text-sm text-blue-700">
                              {settings.question_source === "custom_only" && 
                                "Questions will be generated exclusively from all custom topics you've provided (from both selected standard subjects and any custom subjects), ensuring perfect alignment with current schoolwork."
                              }
                              {settings.question_source === "age_appropriate" && 
                                "Questions will be randomly selected based on your child's age and grade level, covering a broad curriculum. All custom topics you've provided will be ignored in this mode."
                              }
                              {settings.question_source === "mixed" && 
                                "Questions will intelligently mix custom topics (from both selected standard subjects and any custom subjects you've added) with age-appropriate content, providing both focused practice and diverse learning."
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Difficulty and Settings */}
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="w-6 h-6 text-green-600" />
                      Learning Parameters
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="difficulty">Difficulty Level</Label>
                        <Select
                          value={settings.difficulty_level}
                          onValueChange={(value) => setSettings(prev => ({...prev, difficulty_level: value}))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="easy">Easy</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="hard">Hard</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="questions">Questions to Unlock</Label>
                        <div className="flex gap-2">
                          <Select
                            value={selectedQuestionsOption}
                            onValueChange={(value) => {
                              setSelectedQuestionsOption(value);
                              if (value !== "custom") {
                                setSettings(prev => ({...prev, questions_per_unlock: parseInt(value)}));
                              } else {
                                // If "Custom" is selected and current value is <= 10,
                                // set it to a reasonable default for custom input (e.g., 11)
                                // to make the input visible and show a starting value.
                                // If it's already > 10, keep it.
                                if (settings.questions_per_unlock <= 10) {
                                    setSettings(prev => ({...prev, questions_per_unlock: 11})); 
                                }
                              }
                            }}
                          >
                            <SelectTrigger className="flex-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">1 Question</SelectItem>
                              <SelectItem value="2">2 Questions</SelectItem>
                              <SelectItem value="3">3 Questions</SelectItem>
                              <SelectItem value="4">4 Questions</SelectItem>
                              <SelectItem value="5">5 Questions</SelectItem>
                              <SelectItem value="6">6 Questions</SelectItem>
                              <SelectItem value="7">7 Questions</SelectItem>
                              <SelectItem value="8">8 Questions</SelectItem>
                              <SelectItem value="9">9 Questions</SelectItem>
                              <SelectItem value="10">10 Questions</SelectItem>
                              <SelectItem value="custom">Custom</SelectItem>
                            </SelectContent>
                          </Select>
                          {selectedQuestionsOption === "custom" && (
                            <Input
                              type="number"
                              min="1"
                              max="50"
                              value={settings.questions_per_unlock}
                              onChange={(e) => setSettings(prev => ({
                                ...prev, 
                                questions_per_unlock: Math.max(1, Math.min(50, parseInt(e.target.value) || 1))
                              }))}
                              className="w-20"
                              placeholder="15"
                            />
                          )}
                        </div>
                        {selectedQuestionsOption === "custom" && (
                          <p className="text-xs text-slate-600">
                            Custom: {settings.questions_per_unlock} questions required
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="time-limit">Unlock Duration</Label>
                        <Select
                          value={settings.time_limit_minutes === -1 ? "rest_of_day" : settings.time_limit_minutes.toString()}
                          onValueChange={(value) => setSettings(prev => ({
                            ...prev, 
                            time_limit_minutes: value === "rest_of_day" ? -1 : parseInt(value)
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="15">15 minutes</SelectItem>
                            <SelectItem value="30">30 minutes</SelectItem>
                            <SelectItem value="45">45 minutes</SelectItem>
                            <SelectItem value="60">1 hour</SelectItem>
                            <SelectItem value="90">1.5 hours</SelectItem>
                            <SelectItem value="120">2 hours</SelectItem>
                            <SelectItem value="180">3 hours</SelectItem>
                            <SelectItem value="240">4 hours</SelectItem>
                            <SelectItem value="rest_of_day">Rest of the day</SelectItem>
                          </SelectContent>
                        </Select>
                        {settings.time_limit_minutes === -1 && (
                          <p className="text-xs text-slate-600 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Apps will stay unlocked until midnight
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Enhanced Learning Info */}
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
                      <div className="flex gap-3">
                        <Settings className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <h5 className="font-semibold text-green-900 mb-1">Learning Configuration</h5>
                          <p className="text-sm text-green-700">
                            {selectedChildData?.name} will need to answer {settings.questions_per_unlock} question{settings.questions_per_unlock !== 1 ? 's' : ''} correctly 
                            to unlock their selected apps for {settings.time_limit_minutes === -1 ? 'the rest of the day' : 
                            settings.time_limit_minutes >= 60 ? 
                            `${Math.floor(settings.time_limit_minutes / 60)} hour${Math.floor(settings.time_limit_minutes / 60) !== 1 ? 's' : ''}${settings.time_limit_minutes % 60 !== 0 ? ` ${settings.time_limit_minutes % 60}m` : ''}` : 
                            `${settings.time_limit_minutes} minutes`}.
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Blocked Apps */}
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Smartphone className="w-6 h-6 text-red-600" />
                      Blocked Apps
                    </CardTitle>
                    <p className="text-sm text-slate-600">
                      Select apps that require questions to unlock
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-3">
                      {POPULAR_APPS.map(app => (
                        <div
                          key={app}
                          onClick={() => handleAppToggle(app)}
                          className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                            settings.blocked_apps.includes(app)
                              ? 'border-red-300 bg-red-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Checkbox checked={settings.blocked_apps.includes(app)} readOnly />
                            <span className="font-medium">{app}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <Label>Add Custom App</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter app name"
                          value={customApp}
                          onChange={(e) => setCustomApp(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && addCustomApp()}
                        />
                        <Button onClick={addCustomApp} variant="outline">
                          Add
                        </Button>
                      </div>
                    </div>

                    {settings.blocked_apps.length > 0 && (
                      <div className="space-y-2">
                        <Label>Selected Apps ({settings.blocked_apps.length})</Label>
                        <div className="flex flex-wrap gap-2">
                          {settings.blocked_apps.map(app => (
                            <Badge
                              key={app}
                              variant="secondary"
                              className="bg-red-100 text-red-800 hover:bg-red-200 cursor-pointer"
                              onClick={() => removeApp(app)}
                            >
                              {app} ×
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Save Button */}
                <div className="flex justify-end gap-3">
                  <Button
                    onClick={handleSave}
                    disabled={saving || (settings.subjects.length === 0 && settings.custom_subjects.length === 0)}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-8"
                  >
                    {saving ? (
                      <>Saving...</>
                    ) : saved ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Saved!
                      </>
                    ) : (
                      'Save Settings'
                    )}
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
