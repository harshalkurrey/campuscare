import React, { useState, useEffect } from 'react';
import { Award, BookOpen, TrendingUp, BarChart3 } from 'lucide-react';
import { academicService } from '../../services/academic.service';
import type { AcademicSummary } from '../../types/academic.types';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';

interface StudentAcademicsViewProps {
  studentId: number;
}

export const StudentAcademicsView: React.FC<StudentAcademicsViewProps> = ({ studentId }) => {
  const [summary, setSummary] = useState<AcademicSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMarksSummary = async () => {
      setLoading(true);
      try {
        const data = await academicService.getStudentAcademicSummary(studentId);
        setSummary(data);
      } catch (err) {
        console.error('Failed to load academic summary', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMarksSummary();
  }, [studentId]);

  if (loading) {
    return <CardSkeleton count={3} />;
  }

  const gpa = summary?.estimatedGpa ?? 0;
  const aggregate = summary?.aggregatePercentage ?? 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Award className="w-5 h-5 text-indigo-400" />
            Academic Performance & Gradebook
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Continuous internal assessments, lab evaluations, and estimated semester GPA.
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              Aggregate Score
            </span>
            <span className="text-2xl font-black text-indigo-400 font-mono">
              {aggregate.toFixed(1)}%
            </span>
          </div>
          <div className="text-right pl-6 border-l border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              Estimated GPA
            </span>
            <span className="text-2xl font-black text-emerald-400 font-mono">
              {gpa.toFixed(2)} / 10.0
            </span>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-medium">Total Marks Secured</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <span className="text-2xl font-black text-white font-mono">
            {summary?.totalObtainedMarks ?? 0}
          </span>
          <span className="text-[11px] text-slate-500 block mt-1">
            out of {summary?.totalMaxMarks ?? 0} maximum points
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-medium">Courses Evaluated</span>
            <BookOpen className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-black text-emerald-400 font-mono">
            {summary?.subjects?.length ?? 0}
          </span>
          <span className="text-[11px] text-slate-500 block mt-1">Active semester subjects</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-medium">Academic Standing</span>
            <BarChart3 className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-base font-bold text-white uppercase tracking-wider">
            {aggregate >= 75 ? 'DISTINCTION' : aggregate >= 60 ? 'FIRST CLASS' : 'SECOND CLASS'}
          </span>
          <span className="text-[11px] text-slate-500 block mt-1">Based on university grading criteria</span>
        </div>
      </div>

      {/* Subjects Detail Cards */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Subject-Wise Evaluation
        </h3>

        {summary?.subjects && summary.subjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {summary.subjects.map((subj) => (
              <div
                key={subj.subjectId}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-white">{subj.subjectName}</h4>
                    <span className="text-xs text-slate-400 font-mono">
                      {subj.subjectCode} · {subj.credits} Credits
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-bold text-indigo-400 font-mono">
                      {subj.percentage.toFixed(1)}%
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      {subj.obtainedMarks} / {subj.maxMarks}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, subj.percentage))}%` }}
                  />
                </div>

                {/* Assessments list */}
                <div className="space-y-1.5 pt-1 border-t border-slate-800/60">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                    Assessment Breakdown
                  </span>
                  {subj.assessments && subj.assessments.length > 0 ? (
                    subj.assessments.map((ass) => (
                      <div
                        key={ass.id}
                        className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-slate-950/40"
                      >
                        <span className="text-slate-300 font-medium">{ass.assessmentType}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-white font-semibold">
                            {ass.obtainedMarks} / {ass.maxMarks}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            ({((ass.obtainedMarks / ass.maxMarks) * 100).toFixed(0)}%)
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500 italic block">
                      No individual assessments recorded yet.
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Marks Published Yet"
            description="Evaluated marks and examination scores will appear here once published by faculty."
          />
        )}
      </div>
    </div>
  );
};
