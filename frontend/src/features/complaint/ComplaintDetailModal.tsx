import React, { useState, useEffect } from 'react';
import { complaintService } from '../../services/complaint.service';
import type {
  ComplaintDetail,
  ComplaintStatus,
  ComplaintPriority,
  MessageType,
  AttachmentPayload,
} from '../../types/complaint.types';

interface ComplaintDetailModalProps {
  complaintId: number | null;
  isAdmin?: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

const STATUS_STEPS: { status: ComplaintStatus; label: string; pct: number }[] = [
  { status: 'SUBMITTED', label: 'Submitted', pct: 20 },
  { status: 'UNDER_REVIEW', label: 'Under Review', pct: 40 },
  { status: 'IN_PROGRESS', label: 'In Progress', pct: 60 },
  { status: 'RESOLVED', label: 'Resolved', pct: 80 },
  { status: 'CLOSED', label: 'Closed', pct: 100 },
];

export const ComplaintDetailModal: React.FC<ComplaintDetailModalProps> = ({
  complaintId,
  isAdmin = false,
  onClose,
  onUpdated,
}) => {
  const [detail, setDetail] = useState<ComplaintDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [msgType, setMsgType] = useState<MessageType>('PUBLIC_REPLY');
  const [replyAttachments, setReplyAttachments] = useState<AttachmentPayload[]>([]);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  // Reopen and Feedback states
  const [isReopenOpen, setIsReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState('');

  // Admin Controls
  const [newStatus, setNewStatus] = useState<ComplaintStatus | ''>('');
  const [statusSummary, setStatusSummary] = useState('');
  const [newPriority, setNewPriority] = useState<ComplaintPriority | ''>('');
  const [priorityReason, setPriorityReason] = useState('');

  const [activeTab, setActiveTab] = useState<'thread' | 'timeline'>('thread');
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    if (!complaintId) return;
    setIsLoading(true);
    setError(null);
    const fetcher = isAdmin
      ? complaintService.getAdminComplaintDetails(complaintId)
      : complaintService.getComplaintDetails(complaintId);

    fetcher
      .then((data) => {
        setDetail(data);
        setNewStatus(data.complaint.status);
        setNewPriority(data.complaint.priority);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load details.'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [complaintId]);

  if (!complaintId) return null;

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setIsSubmittingReply(true);
    setError(null);
    try {
      if (isAdmin) {
        await complaintService.postAdminMessage(complaintId, replyText.trim(), msgType, replyAttachments);
      } else {
        await complaintService.postReply(complaintId, replyText.trim(), replyAttachments);
      }
      setReplyText('');
      setReplyAttachments([]);
      loadData();
      onUpdated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!newStatus || newStatus === detail?.complaint.status) return;
    try {
      await complaintService.updateStatus(complaintId, newStatus, statusSummary);
      setStatusSummary('');
      loadData();
      onUpdated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handlePriorityUpdate = async () => {
    if (!newPriority || newPriority === detail?.complaint.priority) return;
    try {
      await complaintService.updatePriority(complaintId, newPriority, priorityReason);
      setPriorityReason('');
      loadData();
      onUpdated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update priority.');
    }
  };

  const handleReopenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenReason.trim()) return;
    try {
      await complaintService.requestReopen(complaintId, reopenReason.trim());
      setIsReopenOpen(false);
      setReopenReason('');
      loadData();
      onUpdated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit reopen request.');
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await complaintService.submitFeedback(complaintId, rating, feedbackComments.trim());
      setIsRatingOpen(false);
      loadData();
      onUpdated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit feedback.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 my-8 text-slate-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-900/60 text-blue-300 border border-blue-700/60">
                {detail?.complaint.ticketId || 'Loading...'}
              </span>
              {detail?.complaint.anonymous && (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-900/50 text-purple-300 border border-purple-700/50">
                  🕵️ Anonymous
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                detail?.complaint.priority === 'URGENT' ? 'bg-red-950 text-red-300 border border-red-800' :
                detail?.complaint.priority === 'HIGH' ? 'bg-orange-950 text-orange-300 border border-orange-800' :
                'bg-slate-800 text-slate-300'
              }`}>
                {detail?.complaint.priority} Priority
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-100 mt-2">
              {detail?.complaint.title}
            </h2>
            <p className="text-xs text-slate-400">
              Reported by <strong className="text-slate-300">{detail?.complaint.submitterDisplayName}</strong> &bull; Category: {detail?.complaint.categoryName} &bull; {detail?.complaint.createdAt ? new Date(detail.complaint.createdAt).toLocaleString() : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-2xl font-light leading-none p-1"
          >
            &times;
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 bg-red-950/60 border border-red-800 rounded-xl text-red-300 text-xs">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-16 text-slate-400 text-sm">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-3"></div>
            Loading complaint details...
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-5 pt-4 pr-1">
            {/* Progress Stepper Bar */}
            <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-300">Resolution Progress</span>
                <span className="text-xs font-bold text-blue-400">{detail?.complaint.progressPercentage}%</span>
              </div>
              <div className="w-full bg-slate-700/60 rounded-full h-2 mb-4 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${detail?.complaint.progressPercentage}%` }}
                ></div>
              </div>
              <div className="grid grid-cols-5 gap-1 text-center">
                {STATUS_STEPS.map((step) => {
                  const isCurrent = detail?.complaint.status === step.status;
                  const isPassed = (detail?.complaint.progressPercentage ?? 0) >= step.pct;
                  return (
                    <div key={step.status} className="flex flex-col items-center">
                      <div className={`w-3.5 h-3.5 rounded-full mb-1 transition ${
                        isCurrent ? 'bg-blue-400 ring-4 ring-blue-500/20' :
                        isPassed ? 'bg-indigo-500' : 'bg-slate-700'
                      }`}></div>
                      <span className={`text-[10px] leading-tight ${isCurrent ? 'text-blue-300 font-bold' : isPassed ? 'text-slate-300' : 'text-slate-500'}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Description & Metadata Box */}
            <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/50 text-xs space-y-2">
              <h4 className="font-semibold text-slate-200">Grievance Description:</h4>
              <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{detail?.complaint.description}</p>
              {detail?.complaint.resolutionSummary && (
                <div className="mt-3 p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-lg text-emerald-200">
                  <strong>Official Resolution Summary:</strong> {detail.complaint.resolutionSummary}
                </div>
              )}

              {/* Attachments */}
              {detail?.attachments && detail.attachments.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-700/60">
                  <span className="font-semibold text-slate-300 block mb-1">Uploaded Attachments:</span>
                  <div className="flex flex-wrap gap-2">
                    {detail.attachments.map((att) => (
                      <a
                        key={att.id}
                        href={att.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-xs text-blue-300 flex items-center gap-1.5 transition"
                      >
                        <span>📎</span>
                        <span className="truncate max-w-[200px]">{att.fileName}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Management Bar */}
            {isAdmin && (
              <div className="p-4 bg-indigo-950/30 border border-indigo-800/50 rounded-xl space-y-3 text-xs">
                <span className="font-bold text-indigo-300 uppercase tracking-wider block">Staff / Admin Controls</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Status Change */}
                  <div className="flex items-center gap-2">
                    <label className="text-slate-300">Status:</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                      className="px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 text-xs"
                    >
                      <option value="SUBMITTED">Submitted (20%)</option>
                      <option value="UNDER_REVIEW">Under Review (40%)</option>
                      <option value="IN_PROGRESS">In Progress (60%)</option>
                      <option value="RESOLVED">Resolved (80%)</option>
                      <option value="CLOSED">Closed (100%)</option>
                    </select>
                    <button
                      onClick={handleStatusUpdate}
                      disabled={newStatus === detail?.complaint.status}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold disabled:opacity-50"
                    >
                      Update
                    </button>
                  </div>

                  {/* Priority Change */}
                  <div className="flex items-center gap-2">
                    <label className="text-slate-300">Priority:</label>
                    <select
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as ComplaintPriority)}
                      className="px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 text-xs"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                    <button
                      onClick={handlePriorityUpdate}
                      disabled={newPriority === detail?.complaint.priority}
                      className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-semibold disabled:opacity-50"
                    >
                      Set Priority
                    </button>
                  </div>
                </div>

                {newStatus === 'RESOLVED' && (
                  <div className="mt-2">
                    <input
                      type="text"
                      placeholder="Resolution summary explanation (visible to student)..."
                      value={statusSummary}
                      onChange={(e) => setStatusSummary(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 text-xs"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Student Action Bar: Reopen or Rate */}
            {!isAdmin && (
              <div className="flex items-center gap-3">
                {detail?.complaint.canReopen && (
                  <button
                    onClick={() => setIsReopenOpen(true)}
                    className="px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500 text-amber-300 rounded-xl text-xs font-semibold transition"
                  >
                    🔄 Request to Reopen Issue
                  </button>
                )}
                {detail?.complaint.canRate && (
                  <button
                    onClick={() => setIsRatingOpen(true)}
                    className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500 text-emerald-300 rounded-xl text-xs font-semibold transition"
                  >
                    ⭐ Rate Resolution Satisfaction
                  </button>
                )}
                {detail?.feedback && (
                  <span className="text-xs text-emerald-400 font-medium">
                    Feedback recorded: {'⭐'.repeat(detail.feedback.rating)}
                  </span>
                )}
              </div>
            )}

            {/* Tabs: Conversation Thread vs Activity Timeline */}
            <div className="flex items-center border-b border-slate-800">
              <button
                onClick={() => setActiveTab('thread')}
                className={`py-2 px-4 text-xs font-semibold border-b-2 transition ${
                  activeTab === 'thread'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                💬 Messages & Responses ({detail?.messages.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('timeline')}
                className={`py-2 px-4 text-xs font-semibold border-b-2 transition ${
                  activeTab === 'timeline'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                📜 Audit Timeline ({detail?.timeline.length || 0})
              </button>
            </div>

            {/* Tab 1: Messages Thread */}
            {activeTab === 'thread' && (
              <div className="space-y-4">
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {detail?.messages && detail.messages.length > 0 ? (
                    detail.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3.5 rounded-xl text-xs border ${
                          msg.messageType === 'INTERNAL_NOTE'
                            ? 'bg-amber-950/20 border-amber-800/60 ml-4'
                            : msg.senderRole === 'STUDENT'
                            ? 'bg-slate-800/60 border-slate-700/60 ml-4'
                            : 'bg-blue-950/30 border-blue-800/60 mr-4'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] mb-1.5 text-slate-400">
                          <span className="font-bold text-slate-200 flex items-center gap-1.5">
                            {msg.senderDisplayName}
                            {msg.messageType === 'INTERNAL_NOTE' && (
                              <span className="px-1.5 py-0.2 bg-amber-900 text-amber-200 rounded text-[9px] uppercase font-mono">
                                Internal Staff Note
                              </span>
                            )}
                          </span>
                          <span>{new Date(msg.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-300 whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-slate-500 text-xs">
                      No messages yet in this conversation thread.
                    </div>
                  )}
                </div>

                {/* Reply Form */}
                <form onSubmit={handlePostReply} className="space-y-2 pt-2 border-t border-slate-800">
                  {isAdmin && (
                    <div className="flex gap-4 text-xs mb-1">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                        <input
                          type="radio"
                          name="msgType"
                          value="PUBLIC_REPLY"
                          checked={msgType === 'PUBLIC_REPLY'}
                          onChange={() => setMsgType('PUBLIC_REPLY')}
                        />
                        Public Reply to Student
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-amber-300">
                        <input
                          type="radio"
                          name="msgType"
                          value="INTERNAL_NOTE"
                          checked={msgType === 'INTERNAL_NOTE'}
                          onChange={() => setMsgType('INTERNAL_NOTE')}
                        />
                        Internal Staff Note (Hidden from Student)
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-blue-300">
                        <input
                          type="radio"
                          name="msgType"
                          value="ADDITIONAL_INFO_REQUEST"
                          checked={msgType === 'ADDITIONAL_INFO_REQUEST'}
                          onChange={() => setMsgType('ADDITIONAL_INFO_REQUEST')}
                        />
                        Request Additional Information
                      </label>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={
                        msgType === 'INTERNAL_NOTE'
                          ? 'Add internal staff notes (auditable, invisible to student)...'
                          : detail?.complaint.additionalInfoRequested
                          ? 'Provide the requested details to administration...'
                          : 'Write a reply...'
                      }
                      className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={isSubmittingReply || !replyText.trim()}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition disabled:opacity-50"
                    >
                      {isSubmittingReply ? 'Sending...' : 'Send'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tab 2: Activity Timeline */}
            {activeTab === 'timeline' && (
              <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                {detail?.timeline.map((evt) => (
                  <div key={evt.id} className="flex items-start gap-3 text-xs p-2.5 bg-slate-800/30 rounded-lg border border-slate-700/40">
                    <span className="text-base mt-0.5">🔹</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-semibold text-slate-200">{evt.actorDisplayName}</span>
                        <span>{new Date(evt.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-300 mt-0.5">{evt.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reopen Request Modal */}
        {isReopenOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="bg-slate-900 border border-amber-600 rounded-2xl p-6 max-w-md w-full text-xs space-y-3">
              <h3 className="text-sm font-bold text-amber-300">Request Reopening Grievance</h3>
              <p className="text-slate-300">Please provide a clear reason why this grievance requires reopening:</p>
              <textarea
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                rows={3}
                placeholder="Explain the recurring issue or pending requirement..."
                className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsReopenOpen(false)}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReopenSubmit}
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-lg"
                >
                  Submit Reopen Request
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Feedback / Rating Modal */}
        {isRatingOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="bg-slate-900 border border-emerald-600 rounded-2xl p-6 max-w-md w-full text-xs space-y-4">
              <h3 className="text-sm font-bold text-emerald-300">Rate Grievance Resolution</h3>
              <div>
                <label className="block text-slate-300 mb-1">Satisfaction Rating (1 to 5):</label>
                <div className="flex gap-2 text-2xl cursor-pointer">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={star <= rating ? 'text-amber-400' : 'text-slate-600'}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={feedbackComments}
                onChange={(e) => setFeedbackComments(e.target.value)}
                rows={2}
                placeholder="Optional feedback comments..."
                className="w-full p-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRatingOpen(false)}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleFeedbackSubmit}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg"
                >
                  Submit Rating
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
