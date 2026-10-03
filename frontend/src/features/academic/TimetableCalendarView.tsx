import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, User, Plus } from 'lucide-react';
import { academicService } from '../../services/academic.service';
import type { TimetableSlot, DayOfWeek, Subject, Department } from '../../types/academic.types';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

interface TimetableCalendarViewProps {
  isAdmin?: boolean;
}

const DAYS: DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

export const TimetableCalendarView: React.FC<TimetableCalendarViewProps> = ({
  isAdmin = false,
}) => {
  const [activeDay, setActiveDay] = useState<DayOfWeek>('MONDAY');
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Add Slot Form State
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState<number | ''>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | ''>('');
  const [facultyId, setFacultyId] = useState<number>(1);
  const [semester, setSemester] = useState<number>(3);
  const [section, setSection] = useState('A');
  const [slotDay, setSlotDay] = useState<DayOfWeek>('MONDAY');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [roomNumber, setRoomNumber] = useState('LH-101');
  const [creating, setCreating] = useState(false);

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      // Query timetable for department 1, sem 3, sec A as default view
      const data = await academicService.getClassTimetable(1, 3, 'A');
      if (data) {
        setSlots(data);
      }
    } catch (err) {
      console.error('Failed to load class timetable', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
    if (isAdmin) {
      const loadMetadata = async () => {
        try {
          const [deptsData, subsData] = await Promise.all([
            academicService.getDepartments(0, 50),
            academicService.getSubjects(0, 50),
          ]);
          if (deptsData && deptsData.content) {
            setDepartments(deptsData.content);
            if (deptsData.content.length > 0) setSelectedDeptId(deptsData.content[0].id);
          }
          if (subsData && subsData.content) {
            setSubjects(subsData.content);
            if (subsData.content.length > 0) setSelectedSubjectId(subsData.content[0].id);
          }
        } catch (err) {
          console.error('Failed to load timetable metadata', err);
        }
      };
      loadMetadata();
    }
  }, [isAdmin]);

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeptId || !selectedSubjectId) return;
    setCreating(true);
    setMessage(null);
    try {
      await academicService.createTimetableEntry({
        departmentId: Number(selectedDeptId),
        subjectId: Number(selectedSubjectId),
        facultyId,
        semester,
        section,
        dayOfWeek: slotDay,
        startTime,
        endTime,
        roomNumber,
      });
      setMessage({ text: 'Timetable lecture slot successfully added.', type: 'success' });
      setShowAddModal(false);
      fetchTimetable();
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Error creating timetable entry.',
        type: 'error',
      });
    } finally {
      setCreating(false);
    }
  };

  const daySlots = slots.filter((s) => s.dayOfWeek === activeDay);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-indigo-400" />
            Weekly Academic Timetable
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Section schedule, lecture theaters, lab sessions, and assigned course faculty.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Lecture Slot
          </button>
        )}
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

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-800">
        {DAYS.map((day) => (
          <button
            key={day}
            onClick={() => setActiveDay(day)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              activeDay === day
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Slots List / Grid */}
      {loading ? (
        <LoadingSkeleton type="cards" count={3} />
      ) : daySlots.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {daySlots.map((slot) => (
            <div
              key={slot.id}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4 hover:border-slate-700 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                    {slot.subjectCode}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-1.5">{slot.subjectName}</h3>
                </div>
                <div className="text-right font-mono text-xs text-indigo-400 font-semibold bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                  {slot.startTime} – {slot.endTime}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/60 space-y-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>Room:</span>
                  <span className="font-semibold text-white font-mono">{slot.roomNumber}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>Faculty:</span>
                  <span className="font-medium text-slate-300">
                    {slot.facultyEmail || 'Assigned Professor'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title={`No Classes Scheduled for ${activeDay}`}
          description="There are no lectures or laboratory sessions listed for this day."
        />
      )}

      {/* Add Slot Modal for Admin */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Add Timetable Lecture Slot</h3>

            <form onSubmit={handleAddSlot} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Department
                  </label>
                  <select
                    value={selectedDeptId}
                    onChange={(e) => setSelectedDeptId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Subject / Course
                  </label>
                  <select
                    value={selectedSubjectId}
                    onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Faculty ID</label>
                  <input
                    type="number"
                    min={1}
                    value={facultyId}
                    onChange={(e) => setFacultyId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Section</label>
                  <input
                    type="text"
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Day</label>
                  <select
                    value={slotDay}
                    onChange={(e) => setSlotDay(e.target.value as DayOfWeek)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Room / Hall
                  </label>
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="LH-201"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                >
                  {creating ? 'Saving...' : 'Create Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
