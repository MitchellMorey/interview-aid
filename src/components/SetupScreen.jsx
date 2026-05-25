import { useState } from 'react';
import { Mic, Plus, X, ChevronRight, Lightbulb } from 'lucide-react';

const JOURNALISTIC_TEMPLATES = {
  'Personal History': [
    'Tell me about where you grew up and what that was like.',
    'What was a turning point in your life that shaped who you are today?',
    'What are you most proud of in your life so far?',
    'Is there anything you wish you had done differently?',
    'What do you hope people will remember about you?',
  ],
  'Professional Story': [
    'How did you get into this field, and what drew you to it?',
    'What has been the biggest challenge you\'ve faced in your work?',
    'Can you walk me through a decision that had major consequences?',
    'Who has been the most influential person in your career?',
    'Where do you see this field heading in the next decade?',
  ],
  'Current Events': [
    'Can you give me some background on how this situation developed?',
    'Who are the key players, and what are their interests?',
    'What do most people misunderstand about this issue?',
    'What would you say to critics of your position?',
    'What outcome are you hoping for, and why?',
  ],
};

export function SetupScreen({ onStart }) {
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [questions, setQuestions] = useState(['']);
  const [selectedTemplate, setSelectedTemplate] = useState('');

  const addQuestion = () => setQuestions(q => [...q, '']);

  const updateQuestion = (i, val) => {
    setQuestions(q => q.map((item, idx) => idx === i ? val : item));
  };

  const removeQuestion = (i) => {
    setQuestions(q => q.filter((_, idx) => idx !== i));
  };

  const applyTemplate = (name) => {
    setSelectedTemplate(name);
    setQuestions(JOURNALISTIC_TEMPLATES[name]);
  };

  const handleStart = () => {
    const validQuestions = questions.filter(q => q.trim());
    onStart({
      subject: subject.trim(),
      topic: topic.trim(),
      questions: validQuestions,
      startedAt: new Date().toISOString(),
      id: `interview_${Date.now()}`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Hero */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-500 rounded-2xl shadow-lg mb-4">
            <Mic className="text-white" size={26} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800">New Interview</h1>
          <p className="text-slate-500 mt-2">Set up your subject and starter questions, then go live.</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          {/* Subject & Topic */}
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">About this interview</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subject's name</label>
                <input
                  type="text"
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder="e.g. Jane Smith"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Topic / focus</label>
                <input
                  type="text"
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="e.g. Community activism, 1980s"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Templates */}
          <div className="p-6 border-b border-slate-100">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb size={15} className="text-amber-500" />
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Question templates</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.keys(JOURNALISTIC_TEMPLATES).map(name => (
                <button
                  key={name}
                  onClick={() => applyTemplate(name)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    selectedTemplate === name
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-brand-400'
                  }`}
                >
                  {name}
                </button>
              ))}
              <span className="px-3 py-1.5 text-xs text-slate-400">or write your own below</span>
            </div>
          </div>

          {/* Questions */}
          <div className="p-6">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Starter questions</h2>
            <div className="space-y-2">
              {questions.map((q, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="mt-2.5 text-xs font-mono text-slate-300 w-5 flex-shrink-0 text-right">{i + 1}</span>
                  <input
                    type="text"
                    value={q}
                    onChange={e => updateQuestion(i, e.target.value)}
                    placeholder={`Question ${i + 1}...`}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  {questions.length > 1 && (
                    <button
                      onClick={() => removeQuestion(i)}
                      className="mt-2 text-slate-300 hover:text-red-400 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={addQuestion}
              className="mt-3 inline-flex items-center gap-1.5 text-sm text-brand-600 hover:text-brand-700 font-medium"
            >
              <Plus size={16} /> Add question
            </button>
          </div>

          {/* Start button */}
          <div className="px-6 pb-6">
            <button
              onClick={handleStart}
              className="w-full inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-semibold py-3.5 rounded-xl transition-colors shadow-md shadow-brand-100"
            >
              Start Recording <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
