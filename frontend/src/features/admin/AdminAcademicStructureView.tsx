import React, { useState, useEffect } from 'react';
import { Building2, Plus, BookOpen, CheckCircle2 } from 'lucide-react';
import { academicService } from '../../services/academic.service';
import type { Department, Subject } from '../../types/academic.types';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';

export const AdminAcademicStructureView: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDeptModal, setShowAddDeptModal] = useState(false);
  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');
  const [deptDesc, setDeptDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptsData, subsData] = await Promise.all([
        academicService.getDepartments(0, 50),
        academicService.getSubjects(0, 50),
      ]);
      if (deptsData && deptsData.content) setDepartments(deptsData.content);
      if (subsData && subsData.content) setSubjects(subsData.content);
    } catch (err) {
      console.error('Failed to load academic structure', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await academicService.createDepartment({
        code: deptCode.toUpperCase(),
        name: deptName,
        description: deptDesc,
      });
      setMessage({ text: 'Academic department created successfully.', type: 'success' });
      setShowAddDeptModal(false);
      setDeptCode('');
      setDeptName('');
      setDeptDesc('');
      fetchData();
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Error creating department.',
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
            <Building2 className="w-5 h-5 text-amber-400" />
            Academic Departments, Curriculum & Faculty Allocations
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure institutional colleges, departments, course syllabi, and professor allocations.
          </p>
        </div>

        <button
          onClick={() => setShowAddDeptModal(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-bold transition shadow-lg shadow-amber-600/20 flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Department
        </button>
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

      {/* Departments Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Active Departments ({departments.length})
        </h3>
        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {departments.map((dept) => (
              <div
                key={dept.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
                    {dept.code}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Active
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">{dept.name}</h4>
                <p className="text-xs text-slate-400 line-clamp-2">
                  {dept.description || 'Core institutional degree branch.'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Subjects Catalog */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl space-y-2">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-400" />
            Active Subjects & Faculty Assignment Registry
          </span>
          <span className="text-xs text-slate-400 font-mono">{subjects.length} subjects</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Subject Code</th>
                <th className="py-3 px-4">Subject Title</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Credits</th>
                <th className="py-3 px-4">Assigned Faculty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {subjects.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-mono font-semibold text-amber-400">{sub.code}</td>
                  <td className="py-3 px-4 font-medium text-white">{sub.name}</td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                    {sub.departmentName || 'Computer Science'}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">{sub.credits}</td>
                  <td className="py-3 px-4 text-slate-300">
                    {sub.facultyName || sub.facultyEmail || (
                      <span className="text-slate-500 italic">Unassigned</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Department Modal */}
      {showAddDeptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Create Academic Department</h3>

            <form onSubmit={handleAddDept} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Department Code
                </label>
                <input
                  type="text"
                  required
                  value={deptCode}
                  onChange={(e) => setDeptCode(e.target.value)}
                  placeholder="e.g. CSE, ECE, MECH"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white uppercase font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Department Full Name
                </label>
                <input
                  type="text"
                  required
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="e.g. Department of Computer Science & Engineering"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Description / Focus
                </label>
                <textarea
                  rows={3}
                  value={deptDesc}
                  onChange={(e) => setDeptDesc(e.target.value)}
                  placeholder="Primary areas of instruction, labs, specializations..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDeptModal(false)}
                  className="flex-1 py-2 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-bold transition shadow-lg shadow-amber-600/20 disabled:opacity-50"
                >
                  {saving ? 'Creating...' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
