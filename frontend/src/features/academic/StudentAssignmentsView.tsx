import React, { useState, useEffect } from 'react';
import { FileText, Clock, Upload, ExternalLink } from 'lucide-react';
import { academicService } from '../../services/academic.service';
import type { AssignmentItem } from '../../types/academic.types';
import { EmptyState } from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';

interface StudentAssignmentsViewProps {
  studentId: number;
}

export const StudentAssignmentsView: React.FC<StudentAssignmentsViewProps> = ({ studentId }) => {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submissionText, setSubmissionText] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const fetchAssignments = async () => {
      setLoading(true);
      try {
        // Query assignments across active subjects (e.g. subject 1 as primary or feed)
        const data = await academicService.getAssignments(1, 0, 30);
        if (data && data.content) {
          setAssignments(data.content);
        }
      } catch (err) {
        console.error('Failed to load assignments', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, [studentId]);

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await academicService.submitAssignment(selectedAssignment.id, {
        submissionText,
        fileUrl: fileUrl || undefined,
        fileName: fileUrl ? 'submitted_document.pdf' : undefined,
      });
      setMessage({ text: 'Assignment work submitted successfully!', type: 'success' });
      setShowSubmitModal(false);
      setSubmissionText('');
      setFileUrl('');
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Error submitting assignment.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <CardSkeleton count={3} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-indigo-400" />
            Course Assignments & Laboratory Submissions
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Submit coursework, track upcoming deadlines, and view faculty evaluation feedback.
          </p>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold border ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Assignments Grid */}
      {assignments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {assignments.map((item) => {
            const isClosed = item.status === 'CLOSED';
            const deadlineDate = new Date(item.deadline);
            const isOverdue = deadlineDate < new Date();

            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {item.subjectCode || 'ACADEMIC'}
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-400">
                      {item.maxMarks} Points
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">{item.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {item.description || 'No detailed instructions provided.'}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-800/60">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Due Date:
                    </span>
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        isOverdue ? 'text-rose-400' : 'text-slate-300'
                      }`}
                    >
                      {deadlineDate.toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {item.attachmentUrl && (
                      <a
                        href={item.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:text-white text-xs transition"
                        title="Download Reference Material"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => {
                        setSelectedAssignment(item);
                        setShowSubmitModal(true);
                      }}
                      disabled={isClosed}
                      className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isClosed ? 'Submissions Closed' : 'Submit Solution'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No Open Assignments"
          description="There are currently no active assignments or project milestones pending submission."
        />
      )}

      {/* Submission Modal */}
      {showSubmitModal && selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">
              Submit Solution: {selectedAssignment.title}
            </h3>
            <p className="text-xs text-slate-400">
              Provide your solution write-up or cloud attachment URL (Google Drive / GitHub / PDF).
            </p>

            <form onSubmit={handleSubmitWork} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Submission Text / Notes
                </label>
                <textarea
                  rows={4}
                  required
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  placeholder="Summarize your work, paste code snippets, or enter answers..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Attachment / Repository URL (Optional)
                </label>
                <input
                  type="url"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="https://github.com/... or https://drive.google.com/..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="flex-1 py-2 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Confirm Submission'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
