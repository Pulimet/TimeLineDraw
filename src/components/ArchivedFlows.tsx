import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArchiveRestore, Trash2 } from 'lucide-react';
import { useTimelineStore } from '../store/timelineStore';
import { confirmDialog, toast, useUiStore } from '../store/uiStore';

export const ArchivedFlows: React.FC = () => {
  const open = useUiStore((s) => s.archiveOpen);
  const flows = useTimelineStore((s) => s.archivedFlows);
  const events = useTimelineStore((s) => s.archivedEvents);
  const unarchiveFlow = useTimelineStore((s) => s.unarchiveFlow);
  const deleteArchivedFlow = useTimelineStore((s) => s.deleteArchivedFlow);

  const handleDelete = async (id: string, title: string) => {
    const ok = await confirmDialog({
      title: `Delete "${title}"?`,
      message: 'This archived flow and its events will be removed. You can undo this.',
      confirmLabel: 'Delete flow',
      danger: true,
    });
    if (ok) deleteArchivedFlow(id);
  };

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.section
          key="archive"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="overflow-hidden"
          aria-label="Archived flows"
        >
          <div className="card p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              Archived flows ({flows.length})
            </h2>
            {flows.length === 0 ? (
              <p className="text-sm text-slate-400 dark:text-slate-500">No archived flows.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {flows.map((flow) => {
                  const count = events.filter((e) => e.flowId === flow.id).length;
                  return (
                    <li key={flow.id} className="flex items-center gap-2 py-2">
                      <span className="min-w-0 flex-1 truncate text-sm text-slate-700 dark:text-slate-200">{flow.title}</span>
                      <span className="text-xs text-slate-400">{count} event{count === 1 ? '' : 's'}</span>
                      <button
                        onClick={() => { unarchiveFlow(flow.id); toast(`Restored "${flow.title}"`, 'success'); }}
                        className="icon-btn size-8 hover:text-emerald-600"
                        title="Unarchive flow"
                      >
                        <ArchiveRestore size={16} />
                      </button>
                      <button
                        onClick={() => void handleDelete(flow.id, flow.title)}
                        className="icon-btn size-8 hover:text-rose-600"
                        title="Delete flow"
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
