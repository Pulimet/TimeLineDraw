import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarPlus, ChevronDown, Layers, SlidersHorizontal } from 'lucide-react';
import { AddFlowForm } from './ControlsSection/AddFlowForm';
import { AddEventForm } from './ControlsSection/AddEventForm';
import { TimelineSettings } from './ControlsSection/TimelineSettings';
import { Modal } from './ui/Modal';
import { useTimelineStore } from '../store/timelineStore';
import { useUiStore, type AddDialog } from '../store/uiStore';
import { cn } from '../utils/cn';

export const Controls: React.FC = () => {
  const hasFlows = useTimelineStore((s) => s.flows.length > 0);
  const addDialog = useUiStore((s) => s.addDialog);
  const setAddDialog = useUiStore((s) => s.setAddDialog);
  const settingsOpen = useUiStore((s) => s.settingsOpen);
  const toggleSettings = useUiStore((s) => s.toggleSettings);

  // Keep the last dialog kind so its content stays visible during the exit animation.
  const [shown, setShown] = useState<AddDialog>(addDialog);
  if (addDialog && addDialog !== shown) setShown(addDialog);
  const close = () => setAddDialog(null);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-primary" onClick={() => setAddDialog('flow')}>
          <Layers size={16} /> New flow
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={!hasFlows}
          title={hasFlows ? 'Add an event' : 'Add a flow first'}
          onClick={() => setAddDialog('event')}
        >
          <CalendarPlus size={16} className="text-indigo-500" /> New event
        </button>
        <div className="flex-1" />
        <button
          type="button"
          className={cn('btn-secondary', settingsOpen && 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-300')}
          aria-expanded={settingsOpen}
          aria-controls="visual-settings"
          onClick={toggleSettings}
        >
          <SlidersHorizontal size={16} /> Visual settings
          <ChevronDown size={14} className={cn('transition-transform duration-200', settingsOpen && 'rotate-180')} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {settingsOpen && (
          <motion.div
            id="visual-settings"
            key="settings"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <TimelineSettings />
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={!!addDialog}
        onClose={close}
        labelledBy={shown === 'event' ? 'add-event-dialog-title' : 'add-flow-title'}
      >
        {shown === 'flow' && <AddFlowForm key="flow" onDone={close} />}
        {shown === 'event' && <AddEventForm key="event" onDone={close} />}
      </Modal>
    </div>
  );
};
