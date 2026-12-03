import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { useTimelineStore } from './timelineStore';

export type ToastKind = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  kind: ToastKind;
  message: string;
}

export type AddDialog = 'flow' | 'event' | null;

export interface ConfirmRequest {
  title: string;
  message?: string;
  confirmLabel?: string;
  danger?: boolean;
  resolve: (ok: boolean) => void;
}

interface UiState {
  toasts: Toast[];
  confirmRequest: ConfirmRequest | null;
  selectedEventId: string | null;
  editingEventId: string | null;
  searchQuery: string;
  addDialog: AddDialog;
  settingsOpen: boolean;
  archiveOpen: boolean;
  /** Flow most recently edited or touched; preselected in the New event dialog. */
  lastFlowId: string | null;
  pushToast: (message: string, kind?: ToastKind) => void;
  dismissToast: (id: string) => void;
  requestConfirm: (req: Omit<ConfirmRequest, 'resolve'>) => Promise<boolean>;
  resolveConfirm: (ok: boolean) => void;
  setSelectedEventId: (id: string | null) => void;
  setEditingEventId: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  setAddDialog: (d: AddDialog) => void;
  toggleSettings: () => void;
  toggleArchive: () => void;
}

export const useUiStore = create<UiState>()((set, get) => ({
  toasts: [],
  confirmRequest: null,
  selectedEventId: null,
  editingEventId: null,
  searchQuery: '',
  addDialog: null,
  settingsOpen: false,
  archiveOpen: false,
  lastFlowId: null,

  pushToast: (message, kind = 'info') => {
    const id = uuidv4();
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, kind, message }] }));
    setTimeout(() => get().dismissToast(id), 3500);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  requestConfirm: (req) =>
    new Promise<boolean>((resolve) => {
      get().confirmRequest?.resolve(false);
      set({ confirmRequest: { ...req, resolve } });
    }),
  resolveConfirm: (ok) => {
    get().confirmRequest?.resolve(ok);
    set({ confirmRequest: null });
  },

  setSelectedEventId: (selectedEventId) => {
    const flowId = selectedEventId
      ? useTimelineStore.getState().events.find((e) => e.id === selectedEventId)?.flowId
      : undefined;
    set(flowId ? { selectedEventId, lastFlowId: flowId } : { selectedEventId });
  },
  setEditingEventId: (editingEventId) => set({ editingEventId }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setAddDialog: (addDialog) => set({ addDialog }),
  toggleSettings: () => set((s) => ({ settingsOpen: !s.settingsOpen })),
  toggleArchive: () => set((s) => ({ archiveOpen: !s.archiveOpen })),
}));

export const toast = (message: string, kind?: ToastKind) =>
  useUiStore.getState().pushToast(message, kind);

export const confirmDialog = (req: Omit<ConfirmRequest, 'resolve'>) =>
  useUiStore.getState().requestConfirm(req);

// Track the most recently touched flow: any added/changed event or added/renamed flow.
useTimelineStore.subscribe((state, prev) => {
  let touched: string | undefined;
  if (state.events !== prev.events) {
    const before = new Map(prev.events.map((e) => [e.id, e]));
    for (const e of state.events) if (before.get(e.id) !== e) touched = e.flowId;
  }
  if (state.flows !== prev.flows) {
    const before = new Map(prev.flows.map((f) => [f.id, f.title]));
    for (const f of state.flows) if (before.get(f.id) !== f.title) touched = f.id;
  }
  if (touched) useUiStore.setState({ lastFlowId: touched });
});
