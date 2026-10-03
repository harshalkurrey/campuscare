import React, { useState, useEffect } from 'react';
import { CalendarCheck, AlertTriangle, CheckCircle2, XCircle, ShieldAlert } from 'lucide-react';
import { academicService } from '../../services/academic.service';
import type { OverallAttendanceAnalytics, AttendanceRecord, AttendanceStatus } from '../../types/academic.types';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';

interface StudentAttendanceViewProps {
  studentId: number;
}

export const StudentAttendanceView: React.FC<StudentAttendanceViewProps> = ({ studentId }) => {
  const [analytics, setAnalytics] = useState<OverallAttendanceAnalytics | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [correctionReason, setCorrectionReason] = useState('');
  const [requestedStatus, setRequestedStatus] = useState<AttendanceStatus>('PRESENT');
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsData, recordsData] = await Promise.all([
        academicService.getAttendanceAnalytics(studentId),
        academicService.getStudentAttendance(studentId),
      ]);
      setAnalytics(analyticsData);
      setRecords(recordsData);
    } catch (err) {
      console.error('Error fetching attendance data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [studentId]);

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    setActionLoading(true);
    setMessage(null);
    try {
      await academicService.submitAttendanceCorrection({
        attendanceRecordId: selectedRecord.id,
        requestedStatus,
        reason: correctionReason,
      });
      setMessage({ text: 'Attendance correction request submitted to faculty.', type: 'success' });
      setShowCorrectionModal(false);
      setCorrectionReason('');
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Failed to submit correction request.',
        type: 'error',
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton count={3} />
      </div>
    );
  }

  const overallPercent = analytics?.attendancePercentage ?? 0;
  const isLowAttendance = overallPercent < 75;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <CalendarCheck className="w-5 h-5 text-indigo-400" />
            Attendance & Eligibility Overview
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time semester attendance tracked per subject. 75% minimum recommended for exam eligibility.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              Overall Status
            </span>
            <span
              className={`text-2xl font-black font-mono ${
                overallPercent >= 75
                  ? 'text-emerald-400'
                  : overallPercent >= 65
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {overallPercent.toFixed(1)}%
            </span>
          </div>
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

      {/* Warning Notice if Low Attendance */}
      {isLowAttendance && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">Attendance Advisory: Below 75% Threshold</span>
            <span>
              Your aggregate attendance is currently {overallPercent.toFixed(1)}%. Please consult with your course faculty or submit correction requests if you were marked absent erroneously.
            </span>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-medium">Classes Attended</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-black text-white font-mono">
            {analytics?.presentCount ?? 0}
          </span>
          <span className="text-[11px] text-slate-500 block mt-1">
            out of {analytics?.totalClasses ?? 0} conducted
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-medium">Absences</span>
            <XCircle className="w-4 h-4 text-rose-400" />
          </div>
          <span className="text-2xl font-black text-rose-400 font-mono">
            {analytics?.absentCount ?? 0}
          </span>
          <span className="text-[11px] text-slate-500 block mt-1">Recorded class absences</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-medium">Exam Eligibility</span>
            <ShieldAlert className="w-4 h-4 text-indigo-400" />
          </div>
          <span
            className={`text-base font-bold uppercase tracking-wider ${
              overallPercent >= 75 ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {overallPercent >= 75 ? 'ELIGIBLE' : 'CONDITIONAL'}
          </span>
          <span className="text-[11px] text-slate-500 block mt-1">
            Subject to minimum departmental rules
          </span>
        </div>
      </div>

      {/* Subject-Wise Attendance Progress */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Subject-Wise Attendance Breakdown
        </h3>
        {analytics?.subjectAnalytics && analytics.subjectAnalytics.length > 0 ? (
          <div className="space-y-4">
            {analytics.subjectAnalytics.map((subj) => (
              <div key={subj.subjectId} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-white">{subj.subjectName}</span>
                    <span className="text-slate-500 ml-2 font-mono text-[11px]">
                      ({subj.subjectCode})
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-[11px]">
                      {subj.presentCount}/{subj.totalClasses} classes
                    </span>
                    <span
                      className={`font-bold font-mono ${
                        subj.attendancePercentage >= 75
                          ? 'text-emerald-400'
                          : subj.attendancePercentage >= 65
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {subj.attendancePercentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
                {/* Progress Bar */}
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      subj.attendancePercentage >= 75
                        ? 'bg-emerald-500'
                        : subj.attendancePercentage >= 65
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, subj.attendancePercentage))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Attendance Data Yet"
            description="Attendance records will populate once course faculty begin class registers."
          />
        )}
      </div>

      {/* Detailed Attendance History Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Recent Attendance Log
          </h3>
          <span className="text-xs text-slate-500">{records.length} records</span>
        </div>

        {records.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Subject</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Remarks</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {records.slice(0, 15).map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-3 text-slate-300 font-mono">{rec.attendanceDate}</td>
                    <td className="py-3 px-3 text-white font-medium">
                      {rec.subjectName}{' '}
                      <span className="text-[10px] text-slate-500 font-mono">
                        ({rec.subjectCode})
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
                          rec.status === 'PRESENT'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : rec.status === 'ABSENT'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-400 text-[11px]">
                      {rec.remarks || '—'}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {rec.status === 'ABSENT' && (
                        <button
                          onClick={() => {
                            setSelectedRecord(rec);
                            setShowCorrectionModal(true);
                          }}
                          className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-indigo-400 text-[10px] font-semibold transition"
                        >
                          Request Correction
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No Attendance History"
            description="No individual attendance entries have been recorded yet."
          />
        )}
      </div>

      {/* Attendance Correction Modal */}
      {showCorrectionModal && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Request Attendance Correction</h3>
            <p className="text-xs text-slate-400">
              Submit a formal discrepancy correction request for{' '}
              <span className="text-white font-semibold">{selectedRecord.subjectName}</span> on{' '}
              <span className="text-white font-mono">{selectedRecord.attendanceDate}</span>.
            </p>

            <form onSubmit={handleSubmitCorrection} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Requested Status
                </label>
                <select
                  value={requestedStatus}
                  onChange={(e) => setRequestedStatus(e.target.value as AttendanceStatus)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="PRESENT">PRESENT (Attended class)</option>
                  <option value="EXCUSED">EXCUSED (Medical / Authorized leave)</option>
                  <option value="LATE">LATE (Arrived with permission)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Correction Reason / Justification
                </label>
                <textarea
                  required
                  rows={3}
                  value={correctionReason}
                  onChange={(e) => setCorrectionReason(e.target.value)}
                  placeholder="Explain why you were marked absent (e.g. attended college symposium, medical leave slip submitted)..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCorrectionModal(false)}
                  className="flex-1 py-2 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                >
                  {actionLoading ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
