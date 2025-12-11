import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Award, CheckCircle, XCircle, Clock, HeartPulse, GraduationCap, Code } from 'lucide-react';
import { QUESTIONS, MOTIVATIONAL_QUOTES } from './data';
import { Question, Section, QuizState, SECTIONS } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<QuizState>({
    status: 'menu',
    currentSectionId: null,
    currentQuestionIndex: 0,
    score: 0,
    selectedAnswer: null,
    isCorrect: null,
    history: []
  });
  const [timeLeft, setTimeLeft] = useState(30);
  const [randomQuote, setRandomQuote] = useState("");
  const timerRef = useRef<number | null>(null);

  // Filter questions based on current section
  const currentSectionQuestions = gameState.currentSectionId 
    ? QUESTIONS.filter(q => q.sectionId === gameState.currentSectionId) 
    : [];
  
  const currentQuestion = currentSectionQuestions[gameState.currentQuestionIndex];

  // Timer Logic
  useEffect(() => {
    if (gameState.status === 'playing' && timeLeft > 0) {
      timerRef.current = window.setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && gameState.status === 'playing') {
      handleTimeUp();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timeLeft, gameState.status]);

  const handleTimeUp = () => {
    setGameState(prev => ({
      ...prev,
      status: 'feedback',
      selectedAnswer: "TIME_UP",
      isCorrect: false,
      history: [...prev.history, { questionId: currentQuestion.id, isCorrect: false }]
    }));
  };

  const startGame = (sectionId: number) => {
    setGameState({
      status: 'playing',
      currentSectionId: sectionId,
      currentQuestionIndex: 0,
      score: 0,
      selectedAnswer: null,
      isCorrect: null,
      history: []
    });
    setTimeLeft(30);
  };

  const handleAnswer = (answer: string) => {
    if (gameState.status !== 'playing') return;
    
    const correct = answer === currentQuestion.correctAnswer;
    
    if (correct) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ef4444', '#ffffff', '#22c55e'] // Red, White, Green
      });
      setRandomQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
    }

    setGameState(prev => ({
      ...prev,
      score: correct ? prev.score + 1 : prev.score,
      status: 'feedback',
      selectedAnswer: answer,
      isCorrect: correct,
      history: [...prev.history, { questionId: currentQuestion.id, isCorrect: correct }]
    }));
  };

  const nextQuestion = () => {
    if (gameState.currentQuestionIndex < currentSectionQuestions.length - 1) {
      setGameState(prev => ({
        ...prev,
        status: 'playing',
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        selectedAnswer: null,
        isCorrect: null
      }));
      setTimeLeft(30);
    } else {
      setGameState(prev => ({ ...prev, status: 'finished' }));
    }
  };

  const resetGame = () => {
    setGameState({
      status: 'menu',
      currentSectionId: null,
      currentQuestionIndex: 0,
      score: 0,
      selectedAnswer: null,
      isCorrect: null,
      history: []
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-red-100 selection:text-red-900">
      <div className="max-w-4xl mx-auto px-4 py-8 min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex justify-between items-center mb-8 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-600 rounded-lg text-white shadow-lg shadow-red-200">
              <HeartPulse size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Boss Pharma</h1>
              <p className="text-xs text-red-600 font-medium uppercase tracking-wider">Professional Quiz Suite</p>
            </div>
          </div>
          {gameState.status !== 'menu' && (
            <button onClick={resetGame} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
              <RotateCcw size={20} />
            </button>
          )}
        </header>

        {/* Main Content Area */}
        <main className="flex-grow flex flex-col relative z-10">
          <AnimatePresence mode="wait">
            
            {/* Menu View */}
            {gameState.status === 'menu' && (
              <motion.div
                key="menu"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="md:col-span-2 mb-6 text-center">
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">Select a Module</h2>
                  <p className="text-slate-500">210 Expert Questions • 7 Sections • Timed Challenge</p>
                </div>
                {SECTIONS.map((section) => (
                  <motion.button
                    whileHover={{ scale: 1.02, boxShadow: "0 10px 25px -5px rgba(220, 38, 38, 0.15)" }}
                    whileTap={{ scale: 0.98 }}
                    key={section.id}
                    onClick={() => startGame(section.id)}
                    className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-red-500 hover:ring-1 hover:ring-red-500 transition-all text-left group"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="bg-red-50 text-red-700 text-xs font-bold px-2 py-1 rounded">SEC {section.id}</span>
                      <Play size={16} className="text-slate-300 group-hover:text-red-600 transition-colors" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-red-700 transition-colors">{section.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{section.description}</p>
                    <div className="mt-4 flex items-center text-xs text-slate-400 font-medium">
                      <Clock size={12} className="mr-1" /> 30s per question
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            )}

            {/* Playing View */}
            {(gameState.status === 'playing' || gameState.status === 'feedback') && currentQuestion && (
              <motion.div
                key="game"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full max-w-2xl mx-auto"
              >
                {/* Progress Bar */}
                <div className="w-full bg-slate-200 h-2 rounded-full mb-6 overflow-hidden">
                  <motion.div 
                    className="h-full bg-red-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${((gameState.currentQuestionIndex) / 30) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>

                <div className="flex justify-between items-center mb-6">
                  <span className="text-slate-400 font-medium">Question {gameState.currentQuestionIndex + 1} / 30</span>
                  <div className={`flex items-center gap-2 font-mono font-bold text-lg ${timeLeft < 10 ? 'text-red-600 animate-pulse' : 'text-slate-700'}`}>
                    <Clock size={20} />
                    00:{timeLeft.toString().padStart(2, '0')}
                  </div>
                </div>

                <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
                  <div className="p-8">
                    <h2 className="text-xl md:text-2xl font-bold text-slate-900 leading-relaxed mb-8">
                      {currentQuestion.question}
                    </h2>

                    <div className="space-y-3">
                      {currentQuestion.options.map((option, idx) => (
                        <button
                          key={idx}
                          disabled={gameState.status === 'feedback'}
                          onClick={() => handleAnswer(option)}
                          className={`w-full p-4 text-left rounded-xl border-2 transition-all duration-200 flex items-center justify-between group
                            ${gameState.status === 'feedback' && option === currentQuestion.correctAnswer 
                              ? 'border-green-500 bg-green-50 text-green-900' 
                              : gameState.status === 'feedback' && option === gameState.selectedAnswer && option !== currentQuestion.correctAnswer
                                ? 'border-red-500 bg-red-50 text-red-900'
                                : 'border-slate-100 hover:border-red-200 hover:bg-slate-50 text-slate-700'
                            }
                          `}
                        >
                          <span className="flex items-center gap-3">
                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border
                              ${gameState.status === 'feedback' && option === currentQuestion.correctAnswer
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'bg-white border-slate-200 text-slate-500 group-hover:border-red-400 group-hover:text-red-600'
                              }
                            `}>
                              {String.fromCharCode(65 + idx)}
                            </span>
                            {option}
                          </span>
                          
                          {gameState.status === 'feedback' && option === currentQuestion.correctAnswer && (
                            <CheckCircle size={20} className="text-green-600" />
                          )}
                          {gameState.status === 'feedback' && option === gameState.selectedAnswer && option !== currentQuestion.correctAnswer && (
                            <XCircle size={20} className="text-red-600" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Feedback Section */}
                  <AnimatePresence>
                    {gameState.status === 'feedback' && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className={`border-t ${gameState.isCorrect ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}
                      >
                        <div className="p-8">
                          <div className="flex items-start gap-4 mb-4">
                            <div className={`p-3 rounded-full ${gameState.isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                              {gameState.isCorrect ? <Award size={24} /> : <HeartPulse size={24} />}
                            </div>
                            <div>
                              <h3 className={`text-lg font-bold mb-1 ${gameState.isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                                {gameState.isCorrect ? 'Correct Answer!' : 'Incorrect'}
                              </h3>
                              {gameState.isCorrect && (
                                <p className="text-lg text-green-700 arabic-text font-semibold mb-2">{randomQuote}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="bg-white/50 p-4 rounded-xl border border-black/5 mb-6">
                            <p className="text-slate-700 text-sm leading-relaxed">
                              <span className="font-bold text-slate-900 block mb-1">Explanation:</span>
                              {currentQuestion.explanation}
                            </p>
                          </div>

                          <button 
                            onClick={nextQuestion}
                            className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-red-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10 hover:shadow-red-600/20"
                          >
                            {gameState.currentQuestionIndex === 29 ? 'Finish Quiz' : 'Next Question'} <Play size={18} />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* Results View */}
            {gameState.status === 'finished' && (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md mx-auto text-center"
              >
                <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-slate-100">
                  <div className="w-24 h-24 bg-gradient-to-tr from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white shadow-lg shadow-red-200">
                    <GraduationCap size={40} />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">Quiz Completed!</h2>
                  <p className="text-slate-500 mb-8">You have finished Section {gameState.currentSectionId}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <div className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Score</div>
                      <div className="text-3xl font-bold text-slate-900">{gameState.score}</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <div className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Accuracy</div>
                      <div className="text-3xl font-bold text-slate-900">{Math.round((gameState.score / 30) * 100)}%</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button 
                      onClick={() => startGame(gameState.currentSectionId!)}
                      className="w-full py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
                    >
                      Retry This Section
                    </button>
                    <button 
                      onClick={resetGame}
                      className="w-full py-3 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                    >
                      Choose Another Section
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>
        
        {/* Footer Credit */}
        <footer className="mt-12 py-6 text-center border-t border-slate-200/60">
           <div className="flex items-center justify-center gap-2 text-slate-400 text-sm font-medium">
             <Code size={16} />
             <span>Designed & Developed by</span>
             <span className="text-slate-900 font-black tracking-wide flex items-center gap-1">TheBoss</span>
           </div>
        </footer>
      </div>
    </div>
  );
};

export default App;