import React, { useState, useEffect } from 'react';
import { Award, Save, RefreshCw } from 'lucide-react';
import { academicService } from '../../services/academic.service';
import type { Subject, AssessmentType } from '../../types/academic.types';

interface FacultyMarksViewProps {
  facultyId: number;
}

interface StudentMarkRow {
  studentId: number;
  rollNumber: string;
  name: string;
  obtainedMarks: number;
  remarks?: string;
}

export const FacultyMarksView: React.FC<FacultyMarksViewProps> = ({ facultyId }) => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | ''>('');
  const [assessmentType, setAssessmentType] = useState<AssessmentType>('INTERNAL_1');
  const [maxMarks, setMaxMarks] = useState<number>(30);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const [roster, setRoster] = useState<StudentMarkRow[]>([
    { studentId: 101, rollNumber: 'CS-2024-001', name: 'Aarav Sharma', obtainedMarks: 26 },
    { studentId: 102, rollNumber: 'CS-2024-002', name: 'Diya Patel', obtainedMarks: 28 },
    { studentId: 103, rollNumber: 'CS-2024-003', name: 'Rohan Gupta', obtainedMarks: 24 },
    { studentId: 104, rollNumber: 'CS-2024-004', name: 'Ananya Verma', obtainedMarks: 29 },
    { studentId: 105, rollNumber: 'CS-2024-005', name: 'Ishaan Reddy', obtainedMarks: 22 },
  ]);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await academicService.getSubjects(0, 50);
        if (data && data.content && data.content.length > 0) {
          setSubjects(data.content);
          setSelectedSubjectId(data.content[0].id);
        }
      } catch (err) {
        console.error('Failed to load subjects', err);
      }
    };
    fetchSubjects();
  }, [facultyId]);

  const handleMarkChange = (studentId: number, val: number) => {
    const clamped = Math.max(0, Math.min(maxMarks, isNaN(val) ? 0 : val));
    setRoster((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, obtainedMarks: clamped } : s))
    );
  };

  const handleSubmitMarks = async () => {
    if (!selectedSubjectId) {
      setMessage({ text: 'Please select a subject first.', type: 'error' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await Promise.all(
        roster.map((row) =>
          academicService.recordMark({
            subjectId: Number(selectedSubjectId),
            studentId: row.studentId,
            assessmentType,
            maxMarks,
            obtainedMarks: row.obtainedMarks,
            remarks: row.remarks,
          })
        )
      );
      setMessage({
        text: `Marks successfully entered and committed for ${roster.length} students.`,
        type: 'success',
      });
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Error saving student marks.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Award className="w-5 h-5 text-sky-400" />
            Evaluation & Marks Entry
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Publish continuous assessments, internal tests, and lab assignment scores.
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

      {/* Configuration Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">
            Target Subject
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
            Assessment Scheme
          </label>
          <select
            value={assessmentType}
            onChange={(e) => setAssessmentType(e.target.value as AssessmentType)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="INTERNAL_1">INTERNAL 1 (Theory Test)</option>
            <option value="INTERNAL_2">INTERNAL 2 (Mid-Term Test)</option>
            <option value="PRACTICAL">PRACTICAL / LAB EXAM</option>
            <option value="ASSIGNMENT">ASSIGNMENT / SEMINAR</option>
            <option value="END_SEMESTER">END SEMESTER UNIVERSITY EXAM</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">
            Maximum Marks
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={maxMarks}
            onChange={(e) => setMaxMarks(Number(e.target.value))}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
          />
        </div>
      </div>

      {/* Marks Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Student Marks Registry ({assessmentType})
          </span>
          <span className="text-xs text-slate-400 font-mono">Max: {maxMarks} pts</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Obtained Marks (/{maxMarks})</th>
                <th className="py-3 px-4">Percentage</th>
                <th className="py-3 px-4">Evaluation Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {roster.map((s) => {
                const pct = maxMarks > 0 ? (s.obtainedMarks / maxMarks) * 100 : 0;
                return (
                  <tr key={s.studentId} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4 font-mono text-slate-300 font-semibold">
                      {s.rollNumber}
                    </td>
                    <td className="py-3 px-4 font-medium text-white">{s.name}</td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        min={0}
                        max={maxMarks}
                        value={s.obtainedMarks}
                        onChange={(e) => handleMarkChange(s.studentId, Number(e.target.value))}
                        className="w-24 px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                      />
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-300">
                      <span
                        className={
                          pct >= 75
                            ? 'text-emerald-400'
                            : pct >= 50
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }
                      >
                        {pct.toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        placeholder="e.g. good theoretical analysis"
                        value={s.remarks || ''}
                        onChange={(e) =>
                          setRoster((prev) =>
                            prev.map((item) =>
                              item.studentId === s.studentId
                                ? { ...item, remarks: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-full px-2.5 py-1 bg-slate-950/80 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Committing marks will update students' academic dashboards immediately.
          </span>
          <button
            onClick={handleSubmitMarks}
            disabled={saving || !selectedSubjectId}
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition shadow-lg shadow-sky-600/20 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Publishing Marks...' : 'Publish Marks'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
