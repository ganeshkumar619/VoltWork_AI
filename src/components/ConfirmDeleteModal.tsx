import React, { useState, useEffect } from 'react';
import { AlertTriangle, Trash2, X, RefreshCw, AlertCircle, ArrowRight, UserCheck, ShieldAlert } from 'lucide-react';

export interface DeleteConfirmOptions {
  reason: string;
  hardDelete: boolean;
  reassignToWorkerId?: string;
  archiveHistory?: boolean;
}

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (options: DeleteConfirmOptions) => Promise<void> | void;
  title: string;
  itemName: string;
  itemType: 'worker' | 'customer' | 'history' | 'bulk_history';
  itemDetails?: React.ReactNode;
  blockingWarning?: string | null;
  activeJobsCount?: number;
  availableWorkers?: Array<{ id: string; name: string; phone?: string }>;
  isBulk?: boolean;
  itemCount?: number;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  itemName,
  itemType,
  itemDetails,
  blockingWarning,
  activeJobsCount = 0,
  availableWorkers = [],
  isBulk = false,
  itemCount = 1,
}) => {
  const [reason, setReason] = useState('');
  const [hardDelete, setHardDelete] = useState(false);
  const [reassignToWorkerId, setReassignToWorkerId] = useState('');
  const [archiveHistory, setArchiveHistory] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setHardDelete(false);
      setReassignToWorkerId(availableWorkers.length > 0 ? availableWorkers[0].id : '');
      setArchiveHistory(true);
      setIsDeleting(false);
      setErrorMsg(null);
    }
  }, [isOpen, availableWorkers]);

  if (!isOpen) return null;

  const requiresReassignment = itemType === 'worker' && activeJobsCount > 0;
  const isBlocked = Boolean(blockingWarning) && (!requiresReassignment || availableWorkers.length === 0);

  const handleConfirm = async () => {
    if (isBlocked) return;
    if (requiresReassignment && !reassignToWorkerId) {
      setErrorMsg('Please select a technician to reassign the active jobs to before proceeding.');
      return;
    }

    setIsDeleting(true);
    setErrorMsg(null);
    try {
      await onConfirm({
        reason: reason.trim() || 'Deleted by Administrator',
        hardDelete,
        reassignToWorkerId: requiresReassignment ? reassignToWorkerId : undefined,
        archiveHistory,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Deletion failed. Please review system status and try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="bg-zinc-900 border border-rose-500/40 rounded-3xl max-w-lg w-full p-6 shadow-2xl text-zinc-100 relative overflow-hidden ring-1 ring-rose-500/20"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Danger Bar Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-600 via-red-500 to-amber-500" />

        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isDeleting}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition disabled:opacity-50"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with animated warning icon */}
        <div className="flex items-start gap-3.5 mb-4">
          <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 shrink-0 shadow-lg shadow-rose-500/10">
            <Trash2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              {title || `Delete ${itemName}?`}
            </h3>
            <p className="text-xs text-rose-300/90 font-medium mt-0.5">
              {hardDelete
                ? 'Warning: Permanent hard deletion. This action cannot be undone.'
                : 'Soft deletion: Record will be deactivated and marked as deleted with restore capability.'}
            </p>
          </div>
        </div>

        {/* Item Details Card */}
        {itemDetails && (
          <div className="mb-4 p-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800/90 text-xs text-zinc-300">
            {itemDetails}
          </div>
        )}

        {/* Blocking Warning Alert */}
        {blockingWarning && (
          <div className="mb-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-amber-200 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="font-bold block text-amber-300">Deletion Safety Warning:</strong>
              <p className="leading-relaxed">{blockingWarning}</p>
            </div>
          </div>
        )}

        {/* Error message if API rejected */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-600/50 flex items-start gap-2 text-rose-200 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Reassignment Dropdown if Worker has active jobs */}
        {requiresReassignment && availableWorkers.length > 0 && (
          <div className="mb-4 p-3.5 rounded-2xl bg-purple-950/30 border border-purple-500/30 text-xs space-y-2">
            <div className="flex items-center gap-2 text-purple-300 font-bold">
              <UserCheck className="w-4 h-4" />
              <span>Reassign {activeJobsCount} Active Field Job(s) to Replacement:</span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Select another certified technician to immediately take over this electrician's active dispatch tickets.
            </p>
            <select
              value={reassignToWorkerId}
              onChange={(e) => setReassignToWorkerId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-medium focus:outline-none focus:border-purple-400 text-xs"
            >
              {availableWorkers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} {w.phone ? `(${w.phone})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Deletion Form Options */}
        {!isBlocked && (
          <div className="space-y-3.5 mb-5 text-xs">
            {/* Reason */}
            <div>
              <label className="block text-zinc-300 font-bold mb-1.5">
                Reason for Deletion <span className="text-zinc-500 font-normal">(Recorded in immutable audit trail)</span>
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={
                  itemType === 'worker'
                    ? 'e.g. Resigned, employment terminated, duplicate profile'
                    : itemType === 'customer'
                    ? 'e.g. Relocated out of service area, duplicate record'
                    : 'e.g. Duplicate test order, administrative correction'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-rose-500 text-xs"
              />
            </div>

            {/* Archive history option for customer */}
            {itemType === 'customer' && (
              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={archiveHistory}
                  onChange={(e) => setArchiveHistory(e.target.checked)}
                  className="rounded border-zinc-700 text-rose-500 focus:ring-rose-500 w-4 h-4 bg-zinc-900"
                />
                <span className="text-zinc-300 font-medium text-[11px]">
                  Archive and soft-delete past service history jobs for this customer
                </span>
              </label>
            )}

            {/* Soft vs Hard Delete Toggle */}
            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hardDelete}
                  onChange={(e) => setHardDelete(e.target.checked)}
                  className="rounded border-zinc-700 text-rose-600 focus:ring-rose-500 w-4 h-4 mt-0.5 bg-zinc-900"
                />
                <div>
                  <span className="text-rose-400 font-bold block text-[11px]">
                    Permanent Hard Delete (Purge Completely)
                  </span>
                  <span className="text-zinc-400 text-[10px] block leading-relaxed">
                    By default, records are safely soft-deleted with full restore capability. Checking this permanently removes the record from the database.
                  </span>
                </div>
              </label>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs transition disabled:opacity-50"
          >
            Cancel
          </button>

          {!isBlocked ? (
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isDeleting}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-rose-600/30 disabled:opacity-50 active:scale-95"
            >
              {isDeleting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>
                    {hardDelete ? 'Permanently Purge' : isBulk ? `Delete ${itemCount} Records` : 'Delete Record'}
                  </span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-500 font-semibold text-xs cursor-not-allowed flex items-center gap-1.5"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Deletion Prevented</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
