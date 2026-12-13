'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JobCard, { type JobDTO } from '@/components/JobCard';
import Modal from '@/components/Modal';
import CameraCapture from '@/components/CameraCapture';
import InventoryPanel from '@/components/InventoryPanel';
import { useToast } from '@/components/Toast';

const PRESETS = [
  { value: 'studio_white', label: 'Studio White' },
  { value: 'studio_gray', label: 'Studio Gray' },
  { value: 'showroom', label: 'Showroom' },
  { value: 'outdoor', label: 'Outdoor Lot' },
  { value: 'ai_showroom', label: 'Luxury Showroom' },
  { value: 'ai_outdoor', label: 'Outdoor (Photoreal)' },
  { value: 'ai_luxury', label: 'Marble Luxury' },
  { value: 'mainland_branded', label: 'Mainland — Pearl Studio' },
  { value: 'mainland_concrete', label: 'Mainland — Concrete Studio' },
  { value: 'mainland_graphite', label: 'Mainland — Graphite Studio' },
  { value: 'mainland_gallery', label: 'Mainland — Gallery Studio' },
];

type Filter = 'all' | 'approved' | 'rejected' | 'failed';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'failed', label: 'Failed' },
];

const EMPTY_COPY: Record<Filter, string> = {
  all: 'No jobs yet. Upload some photos above to get started.',
  approved: 'No approved jobs yet.',
  rejected: 'No rejected jobs yet.',
  failed: 'No failed jobs — nice.',
};

export default function DashboardPage() {
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [preset, setPreset] = useState(PRESETS[0].value);
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('medium');
  const [shotType, setShotType] = useState<'exterior' | 'interior' | 'detail' | 'interior_white'>('exterior');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [jobs, setJobs] = useState<JobDTO[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [inventoryUrls, setInventoryUrls] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch('/api/jobs', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list: JobDTO[] = Array.isArray(data) ? data : data.jobs ?? [];
      setJobs(list);
      setJobsError(null);
    } catch (e: any) {
      setJobsError(e.message ?? 'Could not load jobs — check your connection and click Refresh.');
    } finally {
      setJobsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    const needsPoll = jobs.some((j) => j.status === 'queued' || j.status === 'processing');
    if (needsPoll && !pollRef.current) {
      pollRef.current = setInterval(fetchJobs, 2000);
    } else if (!needsPoll && pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    return () => {
      if (pollRef.current && !needsPoll) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [jobs, fetchJobs]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list).filter((f) => f.type.startsWith('image/'));
    if (incoming.length === 0) return;
    setFiles((prev) => [...prev, ...incoming]);
  }

  function handleCapture(file: File) {
    setFiles((prev) => [...prev, file]);
  }

  // Object URLs for instant thumbnail previews; revoked on unmount or removal.
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => {
    return () => previews.forEach((u) => URL.revokeObjectURL(u));
  }, [previews]);

  function removeFile(i: number) {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleUpload() {
    if (files.length === 0) return;
    const count = files.length;
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      fd.append('preset', preset);
      fd.append('quality', quality);
      fd.append('shot_type', shotType);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (!res.ok) throw new Error(await res.text());
      setFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      await fetchJobs();
      toast({
        kind: 'success',
        title: 'Upload received',
        description: `${count} ${count === 1 ? 'job' : 'jobs'} queued for processing.`,
      });
    } catch (e: any) {
      const description = e.message
        ? `Upload failed — ${e.message}`
        : 'Upload failed — check that each file is a JPG or PNG under 25MB and try again.';
      setUploadError(description);
      toast({ kind: 'error', title: 'Upload failed', description });
    } finally {
      setUploading(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch('/api/export', { method: 'POST' });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lotstudio-export-${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({
        kind: 'success',
        title: 'Export ready',
        description: 'ZIP downloaded to your device.',
      });
    } catch (e: any) {
      toast({
        kind: 'error',
        title: 'Export failed',
        description: `${e.message ?? e}. Try again in a moment, or refresh the page.`,
      });
    } finally {
      setExporting(false);
    }
  }

  const stats = useMemo(() => {
    const total = jobs.length;
    const processing = jobs.filter(
      (j) => j.status === 'queued' || j.status === 'processing'
    ).length;
    const approved = jobs.filter((j) => j.approved === 1).length;
    const rejected = jobs.filter((j) => j.rejected === 1).length;
    return { total, processing, approved, rejected };
  }, [jobs]);

  const filtered = useMemo(() => {
    switch (filter) {
      case 'approved':
        return jobs.filter((j) => j.approved === 1);
      case 'rejected':
        return jobs.filter((j) => j.rejected === 1);
      case 'failed':
        return jobs.filter((j) => j.status === 'failed');
      default:
        return jobs;
    }
  }, [jobs, filter]);

  const toggleSelect = useCallback((id: string, on: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  function exitSelectMode() {
    setSelectMode(false);
    setSelectedIds(new Set());
  }

  async function handleBulkDelete() {
    const ids = [...selectedIds];
    if (!ids.length) return;
    setDeleting(true);
    let failed = 0;
    // Reuse the per-job DELETE endpoint so file cleanup stays in one place.
    // Small batches keep the request count sane without hammering the server.
    for (let i = 0; i < ids.length; i += 4) {
      const batch = ids.slice(i, i + 4);
      const results = await Promise.all(
        batch.map((id) =>
          fetch(`/api/jobs/${id}`, { method: 'DELETE' })
            .then((r) => r.ok)
            .catch(() => false)
        )
      );
      failed += results.filter((ok) => !ok).length;
    }
    setDeleting(false);
    setConfirmDelete(false);
    exitSelectMode();
    await fetchJobs();
    const deleted = ids.length - failed;
    if (failed) {
      toast({
        kind: 'error',
        title: `Deleted ${deleted} of ${ids.length}`,
        description: `${failed} ${failed === 1 ? 'photo' : 'photos'} couldn’t be deleted — please try again.`,
      });
    } else {
      toast({
        kind: 'success',
        title: `Deleted ${deleted} ${deleted === 1 ? 'photo' : 'photos'}`,
        description: 'The images and their audit files have been removed.',
      });
    }
  }

  return (
    <div className="shell space-y-10 py-10 pb-28 md:py-14">
      <header>
        <span className="eyebrow">Workspace</span>
        <h1 className="h2 mt-3 font-display font-semibold tracking-tight text-slate-900">
          Inventory dashboard
        </h1>
      </header>

      {/* Stats strip — equal cells split by 1px hairlines. */}
      <section className="border-y border-slate-200">
        <dl className="grid grid-cols-2 sm:grid-cols-4">
          {[
            { label: 'Total', value: stats.total },
            { label: 'Processing', value: stats.processing },
            { label: 'Approved', value: stats.approved },
            { label: 'Rejected', value: stats.rejected },
          ].map((tile, i) => (
            <div
              key={tile.label}
              className={`py-6 ${i % 2 === 1 ? 'border-l border-slate-200 pl-6' : ''} ${
                i > 1 ? 'border-t border-slate-200 sm:border-t-0' : ''
              } ${i > 0 ? 'sm:border-l sm:border-slate-200 sm:pl-6' : ''} ${
                i < 3 ? 'sm:pr-6' : ''
              }`}
            >
              <dt className="sr-only">{tile.label}</dt>
              <dd>
                <div className="font-display text-3xl font-semibold leading-none text-slate-900">
                  {tile.value}
                </div>
                <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                  {tile.label}
                </div>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Upload panel */}
      <section className="card p-6 md:p-8">
        <span className="eyebrow">Upload</span>
        <h2 className="h3 mt-3 font-display font-semibold text-slate-900">
          Upload inventory photos
        </h2>
        <p className="measure mt-3 text-sm text-slate-600">
          Replace the background — your vehicle pixels stay untouched. JPG or PNG, up to 25MB
          per file.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            addFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-6 cursor-pointer border border-dashed p-8 text-center transition md:p-12 ${
            dragOver
              ? 'border-indigo-700 bg-indigo-50'
              : 'border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100'
          }`}
        >
          <div className="mx-auto h-8 w-8 text-indigo-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 16l-4-4-4 4" />
              <path d="M12 12v9" />
              <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
              <path d="M16 16l-4-4-4 4" />
            </svg>
          </div>
          <p className="mt-5 text-sm font-medium text-slate-800">
            Drag and drop images here, or tap to browse
          </p>
          <p className="mt-2 text-xs text-slate-600">
            Showroom-ready backgrounds applied automatically.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setCameraOpen(true)}
            className="btn-secondary btn-sm"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-2 h-4 w-4"
              aria-hidden
            >
              <path d="M3 8h3l2-2h8l2 2h3v11H3z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Take photo
          </button>
          <span className="text-xs text-slate-600">
            Frame the vehicle inside the on-screen guide.
          </span>
        </div>

        {files.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {files.map((f, i) => (
              <div
                key={`${f.name}-${i}`}
                className="group relative aspect-[4/3] overflow-hidden border border-slate-200 bg-slate-100"
              >
                <img
                  src={previews[i]}
                  alt={f.name}
                  className="h-full w-full object-cover"
                />
                {uploading && (
                  <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center">
                    <span className="h-6 w-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  disabled={uploading}
                  aria-label="Remove file"
                  className="absolute right-0 top-0 h-7 w-7 bg-slate-900/80 text-xs leading-none text-white opacity-0 transition group-hover:opacity-100 disabled:opacity-0"
                >
                  ×
                </button>
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent px-2 py-1">
                  <p className="truncate text-[11px] text-white">{f.name}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4">
          <div className="eyebrow mb-3">Photo type — applied to every photo in this upload</div>
          <div className="snap-rail -mx-5 flex gap-0 overflow-x-auto px-5 sm:mx-0 sm:inline-flex sm:flex-wrap sm:px-0 border-slate-300 text-sm sm:border">
            {([
              { v: 'exterior', label: 'Exterior', sub: 'Replace background' },
              { v: 'interior', label: 'Interior', sub: 'Clean distractions only' },
              { v: 'interior_white', label: 'Interior — white bg', sub: 'White through the glass' },
              { v: 'detail', label: 'Detail', sub: 'Clean distractions only' },
            ] as const).map((opt) => {
              const active = shotType === opt.v;
              return (
                <button
                  key={opt.v}
                  type="button"
                  onClick={() => setShotType(opt.v)}
                  className={`min-h-[48px] shrink-0 border border-slate-300 px-5 py-3 text-left transition sm:border-0 ${
                    active
                      ? 'bg-indigo-700 text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-medium">{opt.label}</div>
                  <div className={`text-[11px] ${active ? 'text-indigo-100' : 'text-slate-600'}`}>
                    {opt.sub}
                  </div>
                </button>
              );
            })}
          </div>
          {shotType === 'interior_white' && (
            <p className="measure mt-3 border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Interior — white background — the cabin is left intact; only what is visible outside through the windows and windshield is replaced with a clean white background.
            </p>
          )}
          {(shotType === 'interior' || shotType === 'detail') && (
            <p className="measure mt-3 border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {shotType === 'interior' ? 'Interior mode' : 'Detail mode'} — the vehicle and surroundings will be left intact; only distractions are cleaned up. No background is replaced.
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          {shotType === 'exterior' && (
            <label className="block">
              <span className="eyebrow mb-2">Studio background</span>
              <select
                value={preset}
                onChange={(e) => setPreset(e.target.value)}
                className="field w-full sm:w-auto sm:min-w-[14rem]"
              >
                {PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            onClick={handleUpload}
            disabled={uploading || files.length === 0}
            className="btn-primary btn-sm w-full justify-center sm:w-auto disabled:opacity-40"
          >
            {uploading ? 'Uploading…' : `Upload ${files.length || ''}`.trim()}
          </button>
          {uploadError && <span className="text-sm text-red-600">{uploadError}</span>}
        </div>
      </section>

      {/* Filter tabs */}
      <section>
        <div className="flex items-center justify-between gap-4 border-b border-slate-200">
          <div className="snap-rail -mx-1 flex gap-1 overflow-x-auto px-1">
            {FILTERS.map((f) => {
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className={`-mb-px min-h-[44px] shrink-0 whitespace-nowrap border-b-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition md:px-4 ${
                    active
                      ? 'border-indigo-700 text-indigo-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
          <div className="flex shrink-0 items-center gap-4 pb-2">
            <button
              onClick={() => (selectMode ? exitSelectMode() : setSelectMode(true))}
              className={`whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                selectMode ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {selectMode ? 'Cancel' : 'Select'}
            </button>
            <button
              onClick={fetchJobs}
              className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 transition-colors hover:text-slate-900"
            >
              Refresh
            </button>
          </div>
        </div>

        {selectMode && (
          <div className="mt-6 flex flex-col items-start justify-between gap-3 border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="text-sm text-slate-700">
              <span className="font-semibold text-slate-900">{selectedIds.size}</span> selected
              <span className="text-slate-500"> of {filtered.length}</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => setSelectedIds(new Set(filtered.map((j) => j.id)))}
                disabled={filtered.length === 0 || selectedIds.size === filtered.length}
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 transition-colors hover:text-slate-900 disabled:opacity-40"
              >
                Select all
              </button>
              <button
                onClick={() => setSelectedIds(new Set())}
                disabled={selectedIds.size === 0}
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 transition-colors hover:text-slate-900 disabled:opacity-40"
              >
                Clear
              </button>
              <button
                onClick={() => {
                  setInventoryUrls(
                    jobs
                      .filter((j) => selectedIds.has(j.id) && j.status === 'done')
                      .map((j) => j.public_url)
                      .filter((u): u is string => Boolean(u)),
                  );
                  setInventoryOpen(true);
                }}
                disabled={selectedIds.size === 0}
                className="btn-primary btn-sm disabled:opacity-40"
              >
                Send to inventory
              </button>
              <button
                onClick={() => setConfirmDelete(true)}
                disabled={selectedIds.size === 0}
                className="btn btn-sm border border-red-600 bg-white text-red-700 transition hover:bg-red-50 disabled:opacity-40"
              >
                Delete selected
              </button>
            </div>
          </div>
        )}

        <div className="mt-8">
          {jobsLoading ? (
            <div className="text-sm text-slate-600">Loading jobs…</div>
          ) : jobsError ? (
            <div className="text-sm text-red-600">Couldn’t load jobs: {jobsError}</div>
          ) : filtered.length === 0 ? (
            <div className="border border-dashed border-slate-300 p-16 text-center text-sm text-slate-600">
              {EMPTY_COPY[filter]}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onChange={fetchJobs}
                  selectable={selectMode}
                  selected={selectedIds.has(job.id)}
                  onSelectChange={toggleSelect}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal
        open={confirmDelete}
        onClose={() => (deleting ? undefined : setConfirmDelete(false))}
        title="Delete selected photos?"
      >
        <p className="measure text-sm text-slate-700">
          {selectedIds.size} {selectedIds.size === 1 ? 'photo' : 'photos'} will be permanently
          deleted, along with the processed image, thumbnail, and audit file. This cannot be
          undone.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={handleBulkDelete}
            disabled={deleting}
            className="btn btn-sm bg-red-600 text-white transition hover:bg-red-700 disabled:opacity-40"
          >
            {deleting ? 'Deleting…' : `Delete ${selectedIds.size}`}
          </button>
          <button
            onClick={() => setConfirmDelete(false)}
            disabled={deleting}
            className="btn-secondary btn-sm disabled:opacity-40"
          >
            Cancel
          </button>
        </div>
      </Modal>

      <InventoryPanel
        open={inventoryOpen}
        onClose={() => setInventoryOpen(false)}
        publicUrls={inventoryUrls}
      />

      {cameraOpen && (
        <CameraCapture onCapture={handleCapture} onClose={() => setCameraOpen(false)} />
      )}

      {/* Sticky export bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white shadow-[0_-4px_12px_-4px_rgba(15,23,42,0.08)]">
        <div className="shell flex flex-col items-stretch gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="text-center text-sm text-slate-600 sm:text-left">
            <span className="font-semibold text-slate-900">{stats.approved}</span> approved
            {jobs.length > 0 && (
              <span className="text-slate-500"> of {jobs.length}</span>
            )}
            <span className="text-slate-500"> · ready to export</span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <button
              onClick={() => {
                setInventoryUrls(
                  jobs
                    .filter((j) => j.approved === 1 && j.status === 'done')
                    .map((j) => j.public_url)
                    .filter((u): u is string => Boolean(u)),
                );
                setInventoryOpen(true);
              }}
              disabled={stats.approved === 0}
              className="btn-secondary btn-compact w-full shrink-0 justify-center whitespace-nowrap sm:w-auto disabled:opacity-40"
            >
              Send approved to inventory
            </button>
            <button
              onClick={handleExport}
              disabled={exporting || stats.approved === 0}
              className="btn-primary btn-compact w-full shrink-0 justify-center whitespace-nowrap sm:w-auto disabled:opacity-40"
            >
              {exporting ? 'Preparing ZIP…' : 'Export approved as ZIP'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
