import React, { useRef } from 'react';
import { ChevronDown, FileCode, FileImage, FileJson, Upload } from 'lucide-react';
import { useTimelineStore } from '../../store/timelineStore';
import { toast, useUiStore } from '../../store/uiStore';
import { Popover, MenuItem } from '../ui/Popover';
import { TIMELINE_EXPORT_ID } from '../../constants/layout';
import { parseImport } from '../../utils/importData';

const fileStamp = () => new Date().toISOString().split('T')[0];

const download = (href: string, filename: string) => {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const DataExportImport: React.FC = () => {
  const importData = useTimelineStore((s) => s.importData);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJson = () => {
    const { flows, events, archivedFlows, archivedEvents, maxDuration, zoom, rowHeight, textScale, showDuration, showRange } =
      useTimelineStore.getState();
    const json = JSON.stringify(
      { flows, events, archivedFlows, archivedEvents, maxDuration, zoom, rowHeight, textScale, showDuration, showRange },
      null,
      2
    );
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    download(url, `timeline-data-${fileStamp()}.json`);
    URL.revokeObjectURL(url);
  };

  const handleExportImage = async (format: 'png' | 'svg') => {
    const node = document.getElementById(TIMELINE_EXPORT_ID);
    if (!node) return;
    useUiStore.getState().setSelectedEventId(null);
    try {
      const { toPng, toSvg } = await import('html-to-image');
      const options = {
        pixelRatio: 2,
        backgroundColor: document.documentElement.classList.contains('dark') ? '#0f172a' : '#ffffff',
        filter: (el: HTMLElement) => !(el instanceof HTMLElement && el.dataset?.exportIgnore !== undefined),
      };
      const dataUrl = format === 'png' ? await toPng(node, options) : await toSvg(node, options);
      download(dataUrl, `timeline-${fileStamp()}.${format}`);
      toast(`Exported ${format.toUpperCase()} image`, 'success');
    } catch (err) {
      console.error('Image export failed:', err);
      toast('Image export failed.', 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseImport(JSON.parse(String(reader.result)));
        if (!parsed) {
          toast('Invalid file: expected "flows" and "events" arrays.', 'error');
        } else {
          const { added, replaced } = importData(parsed);
          useUiStore.getState().setSelectedEventId(null);
          toast(`Imported ${added} new and ${replaced} replaced flows`, 'success');
        }
      } catch (error) {
        console.error('Error parsing JSON:', error);
        toast('Failed to parse JSON file.', 'error');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <>
      <Popover
        trigger={({ toggle, open }) => (
          <button onClick={toggle} aria-expanded={open} className="btn-secondary h-9 px-3">
            File <ChevronDown size={14} className={open ? 'rotate-180 transition' : 'transition'} />
          </button>
        )}
      >
        {(close) => (
          <>
            <MenuItem icon={<Upload size={16} />} onClick={() => { close(); fileInputRef.current?.click(); }}>
              Import & merge JSON…
            </MenuItem>
            <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
            <MenuItem icon={<FileJson size={16} />} onClick={() => { close(); handleExportJson(); }}>
              Export JSON
            </MenuItem>
            <MenuItem icon={<FileImage size={16} />} onClick={() => { close(); void handleExportImage('png'); }}>
              Export PNG image
            </MenuItem>
            <MenuItem icon={<FileCode size={16} />} onClick={() => { close(); void handleExportImage('svg'); }}>
              Export SVG image
            </MenuItem>
          </>
        )}
      </Popover>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json,application/json" className="hidden" />
    </>
  );
};
