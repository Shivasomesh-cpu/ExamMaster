import { useMemo, useState } from 'react';
import { ArrowRight, BrainCircuit, CheckCircle2, CircleHelp, Filter, Lightbulb, Search, Sparkles, Target, X } from 'lucide-react';
import type { MockTest, Question } from '../types';

type MapNode = {
  id: string;
  kind: 'subject' | 'concept' | 'question' | 'test';
  label: string;
  x: number;
  y: number;
  subject?: string;
  question?: Question;
  test?: MockTest;
  weak?: boolean;
  size?: number;
};

type KnowledgeMapViewProps = {
  questions: Question[];
  tests: MockTest[];
  onNavigate: (view: string) => void;
  onAskDoubt: (question: Question) => void;
};

const STOP_WORDS = new Set('the and for with from this that what when where which into about your their have has are was were will can how why use using used than then also these those each exam question choose correct answer following'.split(' '));

function conceptsFor(question: Question) {
  return `${question.subject} ${question.text}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length >= 5 && !STOP_WORDS.has(word));
}

function nodeColor(kind: MapNode['kind'], weak = false) {
  if (weak) return '#f97316';
  if (kind === 'subject') return '#4f46e5';
  if (kind === 'concept') return '#0891b2';
  if (kind === 'test') return '#7c3aed';
  return '#64748b';
}

export default function KnowledgeMapView({ questions, tests, onNavigate, onAskDoubt }: KnowledgeMapViewProps) {
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const subjects = useMemo(() => [...new Set(questions.map(question => question.subject).filter(Boolean))].sort(), [questions]);
  const weakQuestionIds = useMemo(() => {
    const weak = new Set<string>();
    tests.forEach(test => {
      if (!test.selectedAnswers) return;
      test.questions.forEach(question => {
        if (test.selectedAnswers?.[question.id] !== question.correctOptionIndex) weak.add(question.id);
      });
    });
    return weak;
  }, [tests]);

  const visibleQuestions = useMemo(() => questions.filter(question => {
    const matchesSubject = subjectFilter === 'all' || question.subject === subjectFilter;
    const text = `${question.subject} ${question.text} ${question.explanation}`.toLowerCase();
    return matchesSubject && (!query.trim() || text.includes(query.trim().toLowerCase()));
  }), [questions, query, subjectFilter]);

  const map = useMemo(() => {
    const width = 1120;
    const subjectNodes: MapNode[] = subjects.map((subject, index) => ({
      id: `subject-${subject}`,
      kind: 'subject',
      label: subject,
      x: 90 + (index * 940) / Math.max(1, subjects.length - 1),
      y: 72,
      subject,
      size: 22
    }));

    const conceptCounts = new Map<string, number>();
    visibleQuestions.forEach(question => conceptsFor(question).forEach(concept => conceptCounts.set(concept, (conceptCounts.get(concept) || 0) + 1)));
    const concepts = [...conceptCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, Math.max(6, Math.min(18, visibleQuestions.length))).map(([label]) => label);
    const conceptNodes: MapNode[] = concepts.map((label, index) => ({
      id: `concept-${label}`,
      kind: 'concept',
      label,
      x: 55 + ((index % 9) * 125),
      y: 190 + Math.floor(index / 9) * 52,
      size: Math.min(17, 10 + (conceptCounts.get(label) || 1)),
    }));

    const questionNodes: MapNode[] = visibleQuestions.map((question, index) => ({
      id: `question-${question.id}`,
      kind: 'question',
      label: `Q${index + 1}`,
      x: 70 + ((index % 14) * 74),
      y: 340 + Math.floor(index / 14) * 58,
      subject: question.subject,
      question,
      weak: weakQuestionIds.has(question.id),
      size: weakQuestionIds.has(question.id) ? 11 : 8
    }));

    const testNodes: MapNode[] = tests.slice(0, 8).map((test, index) => ({
      id: `test-${test.id}`,
      kind: 'test',
      label: test.title.length > 18 ? `${test.title.slice(0, 18)}…` : test.title,
      x: 890,
      y: 350 + index * 45,
      test,
      size: 13
    }));

    const nodes = [...subjectNodes, ...conceptNodes, ...questionNodes, ...testNodes];
    const edges: { from: MapNode; to: MapNode; weak?: boolean }[] = [];
    questionNodes.forEach(questionNode => {
      const subjectNode = subjectNodes.find(node => node.subject === questionNode.subject);
      if (subjectNode) edges.push({ from: subjectNode, to: questionNode, weak: questionNode.weak });
      conceptsFor(questionNode.question!).forEach(concept => {
        const conceptNode = conceptNodes.find(node => node.label === concept);
        if (conceptNode) edges.push({ from: conceptNode, to: questionNode, weak: questionNode.weak });
      });
      testNodes.filter(node => node.test?.questions.some(testQuestion => testQuestion.id === questionNode.question?.id)).forEach(testNode => {
        edges.push({ from: questionNode, to: testNode, weak: questionNode.weak });
      });
    });
    return { width, height: Math.max(590, 420 + Math.ceil(questionNodes.length / 14) * 58), nodes, edges, subjectNodes, conceptNodes, questionNodes, testNodes };
  }, [subjects, visibleQuestions, tests, weakQuestionIds]);

  const selectedNode = map.nodes.find(node => node.id === selectedId);
  const weakCount = visibleQuestions.filter(question => weakQuestionIds.has(question.id)).length;
  const completedTests = tests.filter(test => test.isCompleted).length;

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-100">
            <BrainCircuit className="h-3.5 w-3.5" />
            Learn by connection
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">Your Knowledge Map</h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">See how your subjects, recurring concepts, questions, and practice sessions fit together. Orange nodes are areas that need another look.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
          <span className="px-3 py-2 rounded-xl bg-white border border-slate-200"><strong className="text-slate-900">{visibleQuestions.length}</strong> questions</span>
          <span className="px-3 py-2 rounded-xl bg-white border border-slate-200"><strong className="text-orange-600">{weakCount}</strong> review areas</span>
          <span className="px-3 py-2 rounded-xl bg-white border border-slate-200"><strong className="text-violet-600">{completedTests}</strong> tests completed</span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <label className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search your map by topic, question, or explanation" className="w-full pl-9 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
            {query && <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" aria-label="Clear search"><X className="h-4 w-4" /></button>}
          </label>
          <div className="flex items-center gap-2 text-xs text-slate-500"><Filter className="h-4 w-4" /> Filter subject</div>
          <select value={subjectFilter} onChange={event => setSubjectFilter(event.target.value)} className="py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:border-indigo-400">
            <option value="all">All subjects</option>
            {subjects.map(subject => <option key={subject} value={subject}>{subject}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 self-center mr-1">Legend</span>
          {[['#4f46e5', 'Subject'], ['#0891b2', 'Concept'], ['#64748b', 'Question'], ['#7c3aed', 'Practice test'], ['#f97316', 'Review area']].map(([color, label]) => <span key={label} className="inline-flex items-center gap-1.5 text-xs text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />{label}</span>)}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div><h2 className="font-bold text-slate-900">Explore connections</h2><p className="text-xs text-slate-500 mt-0.5">Select any node to reveal what it represents.</p></div>
          <span className="text-xs text-slate-400">{map.nodes.length} connected items</span>
        </div>
        <div className="overflow-x-auto">
          <svg role="img" aria-label="Interactive knowledge map of subjects, concepts, questions, and practice tests" viewBox={`0 0 ${map.width} ${map.height}`} className="w-full min-w-[760px] h-[560px] bg-slate-50/60">
            <title>Interactive knowledge map</title>
            <desc>Subjects connect to recurring concepts and questions. Questions connect to practice tests. Orange nodes represent questions answered incorrectly.</desc>
            {map.edges.map((edge, index) => <line key={`${edge.from.id}-${edge.to.id}-${index}`} x1={edge.from.x} y1={edge.from.y} x2={edge.to.x} y2={edge.to.y} stroke={edge.weak ? '#fdba74' : '#cbd5e1'} strokeWidth={edge.weak ? 1.8 : 1} opacity={edge.weak ? 0.65 : 0.42} />)}
            {map.nodes.map(node => {
              const selected = selectedId === node.id;
              const fill = nodeColor(node.kind, node.weak);
              return <g key={node.id} onClick={() => setSelectedId(node.id)} className="cursor-pointer" role="button" aria-label={`Select ${node.kind} ${node.label}`}>
                <circle cx={node.x} cy={node.y} r={(node.size || 10) + (selected ? 5 : 0)} fill={selected ? '#fff' : fill} stroke={fill} strokeWidth={selected ? 4 : 2} opacity={selected ? 1 : 0.92} />
                {node.kind === 'subject' && <circle cx={node.x} cy={node.y} r={(node.size || 10) - 7} fill={fill} opacity="0.2" />}
                <text x={node.x} y={node.y + (node.kind === 'question' ? 25 : 37)} textAnchor="middle" fontSize={node.kind === 'subject' ? 13 : node.kind === 'test' ? 10 : 11} fontWeight={node.kind === 'subject' ? 700 : 600} fill="#334155">{node.label}</text>
              </g>;
            })}
            {!map.nodes.length && <text x={map.width / 2} y={map.height / 2} textAnchor="middle" fill="#64748b" fontSize="16">Generate questions to begin building your map.</text>}
          </svg>
        </div>
      </div>

      {selectedNode ? <div className="bg-indigo-950 text-white rounded-3xl p-5 sm:p-6 shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-widest text-indigo-300 font-bold">Selected {selectedNode.kind}</div>
          <h2 className="mt-1 text-xl font-bold truncate">{selectedNode.label}</h2>
          {selectedNode.question && <p className="mt-2 text-sm leading-relaxed text-indigo-100 max-w-3xl">{selectedNode.question.text}</p>}
          {selectedNode.test && <p className="mt-2 text-sm text-indigo-100">{selectedNode.test.questions.length} questions · {selectedNode.test.isCompleted ? `${selectedNode.test.score ?? 0}% score` : 'Ready to practise'}</p>}
          {selectedNode.kind === 'concept' && <p className="mt-2 text-sm text-indigo-100">This concept appears across several questions in your current map. Select a question node nearby to study it in context.</p>}
          {selectedNode.kind === 'subject' && <p className="mt-2 text-sm text-indigo-100">{visibleQuestions.filter(question => question.subject === selectedNode.subject).length} questions are grouped under this subject.</p>}
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          {selectedNode.question && <>
            <button onClick={() => onAskDoubt(selectedNode.question!)} className="px-4 py-2.5 rounded-xl bg-white text-indigo-900 text-sm font-bold inline-flex items-center gap-2 hover:bg-indigo-50"><Sparkles className="h-4 w-4" /> Ask AI Tutor</button>
            <button onClick={() => onNavigate('qbank')} className="px-4 py-2.5 rounded-xl bg-indigo-800 text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-indigo-700">Practice it <ArrowRight className="h-4 w-4" /></button>
          </>}
          {selectedNode.test && <button onClick={() => onNavigate('progress')} className="px-4 py-2.5 rounded-xl bg-white text-indigo-900 text-sm font-bold inline-flex items-center gap-2 hover:bg-indigo-50">View progress <ArrowRight className="h-4 w-4" /></button>}
        </div>
      </div> : <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-cyan-50 border border-cyan-100 rounded-2xl p-4"><Lightbulb className="h-5 w-5 text-cyan-600" /><p className="mt-2 text-sm font-bold text-cyan-950">Concepts emerge from your content</p><p className="mt-1 text-xs text-cyan-800">The map groups repeated terms across your questions.</p></div>
        <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4"><Target className="h-5 w-5 text-orange-600" /><p className="mt-2 text-sm font-bold text-orange-950">Review where you miss</p><p className="mt-1 text-xs text-orange-800">Orange links connect questions you answered incorrectly.</p></div>
        <div className="bg-violet-50 border border-violet-100 rounded-2xl p-4"><CheckCircle2 className="h-5 w-5 text-violet-600" /><p className="mt-2 text-sm font-bold text-violet-950">Practice has context</p><p className="mt-1 text-xs text-violet-800">Tests connect back to the exact questions they contain.</p></div>
      </div>}

      {visibleQuestions.length === 0 && <div className="text-center py-10 text-slate-500"><CircleHelp className="h-8 w-8 mx-auto mb-2 text-slate-300" /><p className="font-semibold">No matching study content yet.</p><button onClick={() => onNavigate('upload')} className="mt-3 text-sm font-bold text-indigo-600 hover:text-indigo-800">Upload material and generate questions <ArrowRight className="inline h-4 w-4" /></button></div>}
    </div>
  );
}
