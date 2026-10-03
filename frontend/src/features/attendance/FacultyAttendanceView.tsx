import React, { useState, useEffect } from 'react';
import { CalendarCheck, Users, CheckCircle2, Save, RefreshCw } from 'lucide-react';
import { academicService } from '../../services/academic.service';
import type { Subject, AttendanceStatus } from '../../types/academic.types';

interface FacultyAttendanceViewProps {
  facultyId: number;
}

interface StudentRosterItem {
  studentId: number;
  rollNumber: string;
  name: string;
  status: AttendanceStatus;
  remarks?: string;
}

export const FacultyAttendanceView: React.FC<FacultyAttendanceViewProps> = ({ facultyId }) => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | ''>('');
  const [attendanceDate, setAttendanceDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Student roster state for current selected class
  const [roster, setRoster] = useState<StudentRosterItem[]>([
    { studentId: 101, rollNumber: 'CS-2024-001', name: 'Aarav Sharma', status: 'PRESENT' },
    { studentId: 102, rollNumber: 'CS-2024-002', name: 'Diya Patel', status: 'PRESENT' },
    { studentId: 103, rollNumber: 'CS-2024-003', name: 'Rohan Gupta', status: 'PRESENT' },
    { studentId: 104, rollNumber: 'CS-2024-004', name: 'Ananya Verma', status: 'PRESENT' },
    { studentId: 105, rollNumber: 'CS-2024-005', name: 'Ishaan Reddy', status: 'PRESENT' },
    { studentId: 106, rollNumber: 'CS-2024-006', name: 'Tanvi Joshi', status: 'PRESENT' },
  ]);

  useEffect(() => {
    const fetchAssignedSubjects = async () => {
      try {
        const data = await academicService.getSubjects(0, 50);
        if (data && data.content) {
          setSubjects(data.content);
          if (data.content.length > 0) {
            setSelectedSubjectId(data.content[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load assigned subjects', err);
      }
    };
    fetchAssignedSubjects();
  }, [facultyId]);

  const handleStatusChange = (studentId: number, status: AttendanceStatus) => {
    setRoster((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, status } : s))
    );
  };

  const handleMarkAll = (status: AttendanceStatus) => {
    setRoster((prev) => prev.map((s) => ({ ...s, status })));
  };

  const handleSubmitAttendance = async () => {
    if (!selectedSubjectId) {
      setMessage({ text: 'Please select a subject first.', type: 'error' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      // Post attendance record for each student in the roster
      await Promise.all(
        roster.map((student) =>
          academicService.markAttendance({
            studentId: student.studentId,
            subjectId: Number(selectedSubjectId),
            attendanceDate,
            status: student.status,
            remarks: student.remarks,
          })
        )
      );
      setMessage({
        text: `Attendance register successfully recorded for ${roster.length} students on ${attendanceDate}.`,
        type: 'success',
      });
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Error saving attendance records.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const presentCount = roster.filter((s) => s.status === 'PRESENT').length;
  const absentCount = roster.filter((s) => s.status === 'ABSENT').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <CalendarCheck className="w-5 h-5 text-sky-400" />
            Class Register & Attendance Marking
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Conduct manual one-by-one roll calls for scheduled lecture or laboratory periods.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleMarkAll('PRESENT')}
            className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Mark All Present
          </button>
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

      {/* Filter / Selector Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">
            Target Subject / Lecture
          </label>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
          >
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name} ({sub.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">
            Attendance Date
          </label>
          <input
            type="date"
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
          />
        </div>

        <div className="flex items-end gap-3">
          <div className="flex-1 bg-slate-950 p-2 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Present</span>
            <span className="text-sm font-bold text-emerald-400 font-mono">{presentCount}</span>
          </div>
          <div className="flex-1 bg-slate-950 p-2 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Absent</span>
            <span className="text-sm font-bold text-rose-400 font-mono">{absentCount}</span>
          </div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Enrolled Students Roster
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">{roster.length} students</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Remarks (Optional)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {roster.map((student) => (
                <tr key={student.studentId} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-mono text-slate-300 font-semibold">
                    {student.rollNumber}
                  </td>
                  <td className="py-3 px-4 font-medium text-white">{student.name}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStatusChange(student.studentId, 'PRESENT')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider transition ${
                          student.status === 'PRESENT'
                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                            : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        P
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(student.studentId, 'ABSENT')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider transition ${
                          student.status === 'ABSENT'
                            ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                            : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        A
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(student.studentId, 'LATE')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider transition ${
                          student.status === 'LATE'
                            ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                            : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        L
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(student.studentId, 'EXCUSED')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider transition ${
                          student.status === 'EXCUSED'
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                            : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        E
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="text"
                      placeholder="e.g. sports quota, medical"
                      value={student.remarks || ''}
                      onChange={(e) =>
                        setRoster((prev) =>
                          prev.map((s) =>
                            s.studentId === student.studentId
                              ? { ...s, remarks: e.target.value }
                              : s
                          )
                        )
                      }
                      className="w-full px-2.5 py-1 bg-slate-950/80 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Submit Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Confirm all attendance entries before committing to the database.
          </span>
          <button
            onClick={handleSubmitAttendance}
            disabled={saving || !selectedSubjectId}
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition shadow-lg shadow-sky-600/20 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saving ? 'Saving Records...' : 'Submit Attendance Register'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
