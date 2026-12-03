import { motion, MotionConfig } from 'motion/react';
import { TimelineContainer } from './components/TimelineContainer';
import { Controls } from './components/Controls';
import { DataExportImport } from './components/ControlsSection/DataExportImport';
import { UndoRedoControls } from './components/ControlsSection/UndoRedoControls';
import { ClearAllButton } from './components/ControlsSection/ClearAllButton';
import { ThemeToggle } from './components/ControlsSection/ThemeToggle';
import { SearchBox } from './components/ControlsSection/SearchBox';
import { ShortcutsHelp } from './components/ControlsSection/ShortcutsHelp';
import { EventEditDialog } from './components/EventEditDialog';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { Toaster } from './components/ui/Toaster';
import { ArchiveToggle } from './components/ControlsSection/ArchiveToggle';
import { ArchivedFlows } from './components/ArchivedFlows';
import { AppTitle } from './components/AppTitle';
import { useTheme } from './hooks/useTheme';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { BookOpen } from 'lucide-react';

const Divider = () => <div className="mx-1 h-6 w-px bg-slate-200 dark:bg-slate-800" />;

const section = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay, ease: 'easeOut' as const },
});

function App() {
  useTheme();
  useKeyboardShortcuts();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,var(--color-indigo-100),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--color-indigo-500)_12%,transparent),transparent_55%)]">
        <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl dark:border-slate-800/70 dark:bg-slate-950/90">
          <div className="flex h-16 items-center gap-3 px-4 md:px-8">
            <AppTitle />
            <a
              href="https://pulimet.github.io/TimeLineDraw/docs/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Documentation"
              title="Documentation"
              className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
            >
              <BookOpen size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Docs</span>
            </a>
            <div className="flex flex-1 justify-center px-2">
              <SearchBox />
            </div>
            <UndoRedoControls />
            <Divider />
            <ArchiveToggle />
            <DataExportImport />
            <ShortcutsHelp />
            <ClearAllButton />
            <Divider />
            <ThemeToggle />
          </div>
        </header>

        <main className="space-y-4 px-4 py-6 md:px-8">
          <motion.div {...section(0)}><Controls /></motion.div>
          <motion.div {...section(0.05)}><TimelineContainer /></motion.div>
          <ArchivedFlows />
          <p className="text-center text-xs text-slate-400 dark:text-slate-500">
            Double-click empty row space to add an event · drag a row's bottom edge to resize all rows
          </p>
        </main>
      </div>
      <EventEditDialog />
      <ConfirmDialog />
      <Toaster />
    </MotionConfig>
  );
}

export default App;
