import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, MapPin, Users, Plus } from 'lucide-react';
import { academicService } from '../../services/academic.service';
import type { EventItem, EventCategory } from '../../types/academic.types';
import { EmptyState } from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';

interface EventsViewProps {
  isAdmin?: boolean;
}

export const EventsView: React.FC<EventsViewProps> = ({ isAdmin = false }) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Form State for Admin
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [venue, setVenue] = useState('Main Auditorium');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [category, setCategory] = useState<EventCategory>('TECHNICAL');
  const [capacity, setCapacity] = useState<number>(100);
  const [creating, setCreating] = useState(false);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await academicService.getEvents({ page: 0, size: 50 });
      if (data && data.content) {
        setEvents(data.content);
      }
    } catch (err) {
      console.error('Failed to load events', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleRegisterToggle = async (event: EventItem) => {
    setActionLoading(event.id);
    setMessage(null);
    try {
      if (event.isUserRegistered) {
        await academicService.cancelEventRegistration(event.id);
        setMessage({ text: 'Event registration successfully cancelled.', type: 'success' });
        setEvents((prev) =>
          prev.map((e) =>
            e.id === event.id
              ? { ...e, isUserRegistered: false, registeredCount: Math.max(0, e.registeredCount - 1) }
              : e
          )
        );
      } else {
        await academicService.registerForEvent(event.id);
        setMessage({ text: 'Successfully registered for event!', type: 'success' });
        setEvents((prev) =>
          prev.map((e) =>
            e.id === event.id
              ? { ...e, isUserRegistered: true, registeredCount: e.registeredCount + 1 }
              : e
          )
        );
      }
    } catch (err: any) {
      setMessage({
        text: err.response?.data?.message || 'Error updating event registration.',
        type: 'error',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    const newEvent: EventItem = {
      id: Date.now(),
      title,
      description,
      venue,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime || startTime).toISOString(),
      category,
      organizer: 'Institutional Event Council',
      registrationRequired: true,
      capacity,
      registeredCount: 0,
      status: 'UPCOMING',
      createdById: 1,
      isUserRegistered: false,
    };
    setEvents((prev) => [newEvent, ...prev]);
    setMessage({ text: 'Campus event successfully announced.', type: 'success' });
    setShowCreateModal(false);
    setTitle('');
    setDescription('');
    setStartTime('');
    setEndTime('');
    setCreating(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            Campus Events, Symposiums & Workshops
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Discover hackathons, technical symposiums, guest lectures, and cultural fests.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Event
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

      {/* Events Grid */}
      {loading ? (
        <CardSkeleton count={3} />
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event) => {
            const isFull = Boolean(event.capacity && event.registeredCount >= event.capacity);
            const startDate = new Date(event.startTime);

            return (
              <div
                key={event.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                      {event.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-800 text-slate-300">
                      {event.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white leading-snug">{event.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {event.description || 'No description provided.'}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-800/60 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span className="font-mono text-[11px] text-slate-300">
                      {startDate.toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-slate-300">{event.venue}</span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      <span>
                        {event.registeredCount} {event.capacity ? `/ ${event.capacity}` : ''}{' '}
                        registered
                      </span>
                    </div>

                    <button
                      onClick={() => handleRegisterToggle(event)}
                      disabled={actionLoading === event.id || Boolean(!event.isUserRegistered && isFull)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        event.isUserRegistered
                          ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
                          : isFull
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                      }`}
                    >
                      {event.isUserRegistered ? (
                        'Cancel RSVP'
                      ) : isFull ? (
                        'Full'
                      ) : (
                        'RSVP / Register'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No Upcoming Events"
          description="Check back later for newly announced workshops, seminars, and technical festivals."
        />
      )}

      {/* Create Event Modal for Admin */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Create Campus Event</h3>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Event Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. National Hackathon 2026"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="TECHNICAL">TECHNICAL</option>
                    <option value="WORKSHOP">WORKSHOP</option>
                    <option value="SEMINAR">SEMINAR</option>
                    <option value="CULTURAL">CULTURAL</option>
                    <option value="SPORTS">SPORTS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Venue</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Start Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Capacity</label>
                  <input
                    type="number"
                    min={10}
                    max={1000}
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Outline topics, eligibility, schedule..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                >
                  {creating ? 'Announcing...' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
