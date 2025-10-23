
import React, { useState, useEffect } from "react";
import { InvokeLLM } from "@/api/integrations";
import { Child, QuestionSettings, UnlockSession } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, CheckCircle, XCircle, Clock, Unlock, Lock, User } from "lucide-react";

export default function ChildUnlock() {
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState("");
  const [childSettings, setChildSettings] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState(Date.now());
  const [askedQuestions, setAskedQuestions] = useState([]);
  const [currentSubject, setCurrentSubject] = useState("");

  useEffect(() => {
    loadChildren();
  }, []);

  useEffect(() => {
    if (selectedChildId) {
      loadChildSettings();
    }
  }, [selectedChildId]);

  const loadChildren = async () => {
    const data = await Child.list();
    setChildren(data);
  };

  const loadChildSettings = async () => {
    try {
      const settings = await QuestionSettings.filter({ child_id: selectedChildId });
      if (settings.length > 0) {
        setChildSettings(settings[0]);
      } else {
        setChildSettings(null);
      }
    } catch (error) {
      console.error("Error loading child settings:", error);
    }
  };

  const getRandomSubject = () => {
    if (!childSettings) return "math";
    
    // Combine standard subjects and custom subjects
    const allSubjects = [...childSettings.subjects];
    
    // Add custom subjects to the pool
    if (childSettings.custom_subjects && childSettings.custom_subjects.length > 0) {
      childSettings.custom_subjects.forEach(cs => allSubjects.push(cs.id));
    }
    
    if (allSubjects.length === 0) return "math";
    
    return allSubjects[Math.floor(Math.random() * allSubjects.length)];
  };

  const generateQuestion = async () => {
    if (!childSettings) return;
    
    setIsLoading(true);
    try {
      const subject = currentSubject || getRandomSubject();
      setCurrentSubject(subject);
      
      const selectedChild = children.find(c => c.id === selectedChildId);
      
      // Check if this is a custom subject
      const customSubject = childSettings.custom_subjects?.find(cs => cs.id === subject);
      const isCustomSubject = !!customSubject;
      
      // Get topics for this subject
      let topics = [];
      let subjectName = subject;
      
      if (isCustomSubject) {
        topics = customSubject.topics || [];
        subjectName = customSubject.name;
      } else {
        topics = childSettings.current_topics?.[subject] || [];
        // Convert subject ID to readable name
        const subjectMap = {
          math: "Mathematics",
          science: "Science",
          english: "English",
          history: "History",
          geography: "Geography",
          language_arts: "Language Arts"
        };
        subjectName = subjectMap[subject] || subject;
      }
      
      // Build topic context based on question_source setting
      let topicContext = "";
      
      if (childSettings.question_source === "custom_only") {
        // Only use custom topics
        if (topics.length > 0) {
          topicContext = `REQUIRED: Generate questions ONLY about these specific topics: ${topics.join(", ")}. `;
        } else if (isCustomSubject) {
          topicContext = `Generate questions about ${subjectName}. `;
        } else {
          topicContext = `Generate general ${subjectName} questions appropriate for the grade level. `;
        }
      } else if (childSettings.question_source === "age_appropriate") {
        // Random age-appropriate questions, ignore custom topics
        topicContext = `Generate random age-appropriate ${subjectName} questions for a ${selectedChild?.age}-year-old in grade ${selectedChild?.grade}. `;
      } else {
        // Mixed: use custom topics when available, otherwise age-appropriate
        if (topics.length > 0) {
          topicContext = `Focus on these topics: ${topics.join(", ")}, but you can also include related ${subjectName} concepts appropriate for the grade level. `;
        } else {
          topicContext = `Generate ${subjectName} questions appropriate for a ${selectedChild?.age}-year-old in grade ${selectedChild?.grade}. `;
        }
      }
      
      // Build context of previously asked questions to avoid repeats
      const previousQuestionsContext = askedQuestions.length > 0
        ? `\n\nIMPORTANT: Do NOT repeat any of these previously asked questions in this session:\n${askedQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\nMake sure to generate a completely different question with different content.`
        : "";

      const difficultyContext = childSettings.difficulty_level === "easy" 
        ? "Make the question relatively simple and straightforward. "
        : childSettings.difficulty_level === "hard"
        ? "Make the question more challenging and thought-provoking. "
        : "Make the question moderately challenging. ";

      const prompt = `Generate a ${subjectName} question for a ${selectedChild?.age}-year-old student (grade ${selectedChild?.grade}).
      ${topicContext}${difficultyContext}Make it engaging and appropriate for their age.
      Include the question and 4 multiple choice options (A, B, C, D) with the correct answer clearly marked.
      ${previousQuestionsContext}
      
      ${childSettings.learning_objectives ? `Learning objectives: ${childSettings.learning_objectives}` : ''}`;

      const result = await InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            question: { type: "string" },
            options: {
              type: "object",
              properties: {
                A: { type: "string" },
                B: { type: "string" },
                C: { type: "string" },
                D: { type: "string" }
              }
            },
            correct_answer: { type: "string" },
            explanation: { type: "string" }
          }
        }
      });

      // Add this question to the list of asked questions
      setAskedQuestions(prev => [...prev, result.question]);
      setCurrentQuestion(result);
      setUserAnswer("");
    } catch (error) {
      console.error("Error generating question:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSubmit = async () => {
    if (!userAnswer || !currentQuestion || !childSettings) return;

    const isCorrect = userAnswer === currentQuestion.correct_answer;
    setQuestionsAnswered(prev => prev + 1);
    
    if (isCorrect) {
      setCorrectAnswers(prev => prev + 1);
    }

    const requiredQuestions = childSettings.questions_per_unlock || 3;
    const requiredCorrect = requiredQuestions; // Must answer ALL questions correctly

    // Check if we've answered enough questions
    if (questionsAnswered + 1 >= requiredQuestions) {
      const finalCorrect = correctAnswers + (isCorrect ? 1 : 0);
      const success = finalCorrect >= requiredCorrect;
      
      // Save session
      await UnlockSession.create({
        child_id: selectedChildId,
        questions_answered: requiredQuestions,
        correct_answers: finalCorrect,
        subject: currentSubject,
        unlock_granted: success,
        session_duration_seconds: Math.round((Date.now() - sessionStartTime) / 1000)
      });

      setUnlocked(success);
      setSessionComplete(true);
    } else {
      // Generate next question after a short delay
      setTimeout(() => {
        generateQuestion();
      }, 2000);
    }
  };

  const resetSession = () => {
    setCurrentQuestion(null);
    setUserAnswer("");
    setQuestionsAnswered(0);
    setCorrectAnswers(0);
    setSessionComplete(false);
    setUnlocked(false);
    setSessionStartTime(Date.now());
    setAskedQuestions([]);
    setCurrentSubject("");
  };

  const startSession = () => {
    resetSession();
    generateQuestion();
  };

  const selectedChild = children.find(c => c.id === selectedChildId);
  const requiredQuestions = childSettings?.questions_per_unlock || 3;
  const requiredCorrect = requiredQuestions; // Must answer ALL questions correctly

  // Show child selection if no child selected
  if (!selectedChildId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full"
        >
          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-2xl">
            <CardContent className="p-8">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="w-20 h-20 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full mx-auto mb-6 flex items-center justify-center"
              >
                <User className="w-10 h-10 text-white" />
              </motion.div>

              <h1 className="text-3xl font-bold text-slate-800 mb-4 text-center">
                Who's Learning Today?
              </h1>
              <p className="text-slate-600 mb-6 text-center">
                Select your profile to start unlocking your apps
              </p>

              {children.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-600 mb-4">No children profiles found</p>
                  <p className="text-sm text-slate-500">Ask your parent to add your profile first</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {children.map((child) => (
                    <Button
                      key={child.id}
                      onClick={() => setSelectedChildId(child.id)}
                      variant="outline"
                      className="w-full h-auto p-4 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                    >
                      <div className="flex items-center gap-4 w-full">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-lg">
                            {child.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="text-left flex-1">
                          <p className="font-bold text-slate-800 text-lg">{child.name}</p>
                          <p className="text-sm text-slate-600">Age {child.age} • Grade {child.grade}</p>
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Show setup required if no settings
  if (!childSettings) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full"
        >
          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-red-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                <BookOpen className="w-10 h-10 text-orange-600" />
              </div>

              <h2 className="text-2xl font-bold text-slate-800 mb-4">
                Settings Required
              </h2>
              <p className="text-slate-600 mb-6">
                Hi {selectedChild?.name}! Your parent needs to configure your learning settings first.
              </p>

              <Button
                onClick={() => setSelectedChildId("")}
                variant="outline"
                className="px-6"
              >
                Choose Different Profile
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (sessionComplete) {
    const unlockDuration = childSettings.time_limit_minutes === -1 
      ? "the rest of the day" 
      : childSettings.time_limit_minutes >= 60 
        ? `${Math.floor(childSettings.time_limit_minutes / 60)} hour${Math.floor(childSettings.time_limit_minutes / 60) !== 1 ? 's' : ''}${childSettings.time_limit_minutes % 60 !== 0 ? ` ${childSettings.time_limit_minutes % 60}m` : ''}`
        : `${childSettings.time_limit_minutes} minutes`;

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full"
        >
          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-2xl">
            <CardContent className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${
                  unlocked ? 'bg-green-100' : 'bg-red-100'
                }`}
              >
                {unlocked ? (
                  <Unlock className="w-10 h-10 text-green-600" />
                ) : (
                  <Lock className="w-10 h-10 text-red-600" />
                )}
              </motion.div>

              <h2 className={`text-3xl font-bold mb-4 ${
                unlocked ? 'text-green-700' : 'text-red-700'
              }`}>
                {unlocked ? 'Apps Unlocked!' : 'Keep Trying!'}
              </h2>

              <p className="text-slate-600 mb-6">
                You answered {correctAnswers} out of {questionsAnswered} questions correctly.
                {unlocked
                  ? ` Great job! You can now access your apps for ${unlockDuration}.`
                  : ` You need to answer all ${requiredCorrect} questions correctly to unlock your apps.`
                }
              </p>

              <div className="flex gap-3 justify-center">
                <Button
                  onClick={resetSession}
                  variant="outline"
                  className="px-6"
                >
                  Try Again
                </Button>
                <Button
                  onClick={() => setSelectedChildId("")}
                  variant="outline"
                  className="px-6"
                >
                  Switch Profile
                </Button>
                {unlocked && (
                  <Button
                    className="bg-green-600 hover:bg-green-700 px-6"
                    onClick={() => window.close()}
                  >
                    Continue to Apps
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        {!currentQuestion ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-white/95 backdrop-blur-sm border-none shadow-2xl">
              <CardContent className="p-8 text-center">
                <div className="flex items-center justify-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">
                      {selectedChild?.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-800 text-lg">{selectedChild?.name}</p>
                    <p className="text-sm text-slate-600">Age {selectedChild?.age} • Grade {selectedChild?.grade}</p>
                  </div>
                </div>

                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className="w-20 h-20 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full mx-auto mb-6 flex items-center justify-center"
                >
                  <BookOpen className="w-10 h-10 text-white" />
                </motion.div>

                <h1 className="text-4xl font-bold text-slate-800 mb-4">
                  Ready to Learn?
                </h1>
                <p className="text-xl text-slate-600 mb-8">
                  Answer {requiredQuestions} questions correctly to unlock your apps!
                </p>

                <div className="flex items-center justify-center gap-4 mb-8">
                  <Badge className="bg-blue-100 text-blue-800 px-4 py-2">
                    {requiredQuestions} Questions
                  </Badge>
                  <Badge className="bg-green-100 text-green-800 px-4 py-2">
                    {requiredCorrect} Correct Needed
                  </Badge>
                  <Badge className="bg-purple-100 text-purple-800 px-4 py-2">
                    {childSettings.difficulty_level.charAt(0).toUpperCase() + childSettings.difficulty_level.slice(1)} Level
                  </Badge>
                </div>

                <Button
                  onClick={startSession}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg px-8 py-3"
                  disabled={isLoading}
                >
                  {isLoading ? 'Preparing Questions...' : 'Start Learning'}
                </Button>

                <Button
                  onClick={() => setSelectedChildId("")}
                  variant="ghost"
                  className="mt-4"
                >
                  Switch Profile
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={questionsAnswered}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <Card className="bg-white/95 backdrop-blur-sm border-none shadow-2xl">
                <CardHeader className="border-b border-slate-200">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold">
                          {selectedChild?.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <CardTitle className="text-2xl font-bold text-slate-800">
                        Question {questionsAnswered + 1} of {requiredQuestions}
                      </CardTitle>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">
                      {currentSubject}
                    </Badge>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-4">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${((questionsAnswered + 1) / requiredQuestions) * 100}%` }}
                    />
                  </div>
                </CardHeader>

                <CardContent className="p-8">
                  <h3 className="text-xl font-semibold text-slate-800 mb-6 leading-relaxed">
                    {currentQuestion.question}
                  </h3>

                  <div className="grid gap-3 mb-8">
                    {Object.entries(currentQuestion.options).map(([key, value]) => (
                      <motion.button
                        key={key}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setUserAnswer(key)}
                        className={`p-4 rounded-xl text-left transition-all duration-200 border-2 ${
                          userAnswer === key
                            ? 'border-blue-500 bg-blue-50 text-blue-800'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-semibold mr-3">{key}.</span>
                        {value}
                      </motion.button>
                    ))}
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4 text-sm text-slate-600">
                      <div className="flex items-center gap-1">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        {correctAnswers} correct
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-slate-500" />
                        Question {questionsAnswered + 1}
                      </div>
                    </div>

                    <Button
                      onClick={handleAnswerSubmit}
                      disabled={!userAnswer || isLoading}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-8"
                    >
                      Submit Answer
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
