'use client';

import { useCallback, useEffect, useState } from 'react';
import Modal from './Modal';
import { useToast } from './Toast';

type Destination = { id: string; label: string };

/**
 * Push approved photos onto a vehicle on a dealership site, then arrange or
 * remove what is already there.
 *
 * Ordering is the array order on the vehicle row — index 0 is the primary
 * photo. Reorders are sent as a compare-and-swap against the array we last
 * read, so an edit made on the website in the meantime is reported rather than
 * silently overwritten.
 */
export default function InventoryPanel({
  open,
  onClose,
  publicUrls = [],
}: {
  open: boolean;
  onClose: () => void;
  /**
   * Signed, publicly reachable URLs for the processed photos. The site API
   * writes the images field and does not accept image bytes, so the dealership
   * site loads each photo from this link itself. See lib/photo-links.ts.
   */
  publicUrls?: string[];
}) {
  const { toast } = useToast();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [destination, setDestination] = useState('');
  const [stock, setStock] = useState('');
  const [vehicle, setVehicle] = useState<{ description: string; images: string[] } | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    fetch('/api/inventory')
      .then((r) => r.json())
      .then((d) => {
        const list: Destination[] = d.destinations ?? [];
        setDestinations(list);
        setDestination((prev) => prev || list[0]?.id || '');
      })
      .catch(() => setDestinations([]));
  }, [open]);

  const reset = useCallback(() => {
    setVehicle(null);
    setImages([]);
    setError(null);
  }, []);

  async function call(payload: Record<string, unknown>) {
    const res = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ destination, stock_number: stock.trim(), ...payload }),
    });
    return { status: res.status, body: await res.json().catch(() => ({})) };
  }

  async function lookup() {
    if (!destination || !stock.trim()) return;
    setBusy('lookup');
    setError(null);
    const { status, body } = await call({ action: 'lookup' });
    setBusy(null);
    if (status === 404) {
      setVehicle(null);
      setError(`No vehicle with stock number ${stock.trim()} on this site.`);
      return;
    }
    if (status !== 200) {
      setVehicle(null);
      setError(body?.error ? `Lookup failed: ${body.error}` : 'Lookup failed.');
      return;
    }
    setVehicle({ description: body.description ?? 'Vehicle', images: body.images ?? [] });
    setImages(body.images ?? []);
  }

  async function attachAll() {
    if (!vehicle || !publicUrls.length) return;
    setBusy('attach');
    const { status, body } = await call({ action: 'attach', urls: publicUrls });
    setBusy(null);
    if (status === 200 && Array.isArray(body.images)) {
      setImages(body.images);
      toast({
        kind: 'success',
        title: `Sent ${publicUrls.length} to ${stock.trim()}`,
        description: vehicle.description,
      });
      return;
    }
    if (status === 409) {
      setImages(body.images ?? images);
      toast({
        kind: 'error',
        title: 'Photos changed on the website',
        description: 'The listing was edited elsewhere. Current photos reloaded — try again.',
      });
      return;
    }
    toast({ kind: 'error', title: 'Send failed', description: body?.error ?? 'Try again.' });
  }

  async function persistOrder(next: string[]) {
    const previous = images;
    setImages(next);
    setBusy('reorder');
    const { status, body } = await call({
      action: 'reorder',
      images: next,
      expected_images: previous,
    });
    setBusy(null);
    if (status === 409) {
      setImages(body.images ?? previous);
      toast({
        kind: 'error',
        title: 'Photos changed on the website',
        description: 'Someone edited this vehicle. The current order has been reloaded.',
      });
      return;
    }
    if (status !== 200) {
      setImages(previous);
      toast({ kind: 'error', title: 'Reorder failed', description: body?.error ?? 'Try again.' });
    }
  }

  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    void persistOrder(next);
  }

  function makePrimary(index: number) {
    if (index === 0) return;
    const next = [...images];
    const [item] = next.splice(index, 1);
    next.unshift(item);
    void persistOrder(next);
  }

  async function remove(url: string) {
    if (!window.confirm('Remove this photo from the website listing?')) return;
    setBusy('remove');
    const { status, body } = await call({ action: 'remove', url });
    setBusy(null);
    if (status === 200 && Array.isArray(body.images)) {
      setImages(body.images);
      toast({ kind: 'success', title: 'Photo removed from the listing' });
    } else {
      toast({ kind: 'error', title: 'Remove failed', description: body?.error ?? 'Try again.' });
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Send to inventory">
      {destinations.length === 0 ? (
        <p className="measure text-sm text-slate-700">
          No inventory destinations are configured. Set the destination URL and key in the
          environment, then reload.
        </p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="field-label">Website</span>
              <select
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  reset();
                }}
                className="field"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">Stock number</span>
              <div className="flex gap-2">
                <input
                  value={stock}
                  onChange={(e) => {
                    setStock(e.target.value);
                    reset();
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && lookup()}
                  placeholder="A4821"
                  className="field"
                />
                <button
                  onClick={lookup}
                  disabled={!stock.trim() || busy === 'lookup'}
                  className="btn-secondary btn-sm shrink-0 disabled:opacity-40"
                >
                  {busy === 'lookup' ? 'Finding…' : 'Find'}
                </button>
              </div>
            </label>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          {vehicle && (
            <>
              <div className="border border-slate-200 bg-slate-50 p-4">
                <div className="eyebrow">Matched vehicle</div>
                <div className="mt-2 font-display text-lg font-semibold text-slate-900">
                  {vehicle.description}
                </div>
                <div className="mt-1 text-sm text-slate-600">
                  Stock {stock.trim()} · {images.length} photo{images.length === 1 ? '' : 's'} on
                  the listing
                </div>
              </div>

              {publicUrls.length > 0 ? (
                <button
                  onClick={attachAll}
                  disabled={busy === 'attach'}
                  className="btn-primary btn-sm w-full justify-center disabled:opacity-40"
                >
                  {busy === 'attach'
                    ? 'Sending…'
                    : `Send ${publicUrls.length} photo${publicUrls.length === 1 ? '' : 's'} to this vehicle`}
                </button>
              ) : (
                <p className="measure border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  No photos ready to send. Approved photos get a shareable link once
                  PHOTO_LINK_SECRET is set and the app is running on its public address —
                  the dealership site loads the photo from that link, so it cannot be
                  localhost. Reordering and removing existing photos below works either way.
                </p>
              )}

              {images.length > 0 && (
                <div>
                  <div className="eyebrow mb-3">Photos on the listing</div>
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {images.map((url, i) => (
                      <li key={`${url}-${i}`} className="border border-slate-200">
                        <div className="relative aspect-[4/3] bg-slate-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Listing photo ${i + 1}`}
                            className="h-full w-full object-cover"
                          />
                          {i === 0 && (
                            <span className="absolute left-0 top-0 bg-indigo-700 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                              Primary
                            </span>
                          )}
                        </div>
                        <div className="flex items-stretch border-t border-slate-200">
                          <button
                            onClick={() => move(i, -1)}
                            disabled={i === 0 || !!busy}
                            aria-label="Move earlier"
                            className="min-h-[44px] flex-1 border-r border-slate-200 text-sm text-slate-700 transition hover:bg-slate-50 disabled:opacity-30"
                          >
                            ←
                          </button>
                          <button
                            onClick={() => makePrimary(i)}
                            disabled={i === 0 || !!busy}
                            className="min-h-[44px] flex-1 border-r border-slate-200 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-700 transition hover:bg-slate-50 disabled:opacity-30"
                          >
                            1st
                          </button>
                          <button
                            onClick={() => move(i, 1)}
                            disabled={i === images.length - 1 || !!busy}
                            aria-label="Move later"
                            className="min-h-[44px] flex-1 border-r border-slate-200 text-sm text-slate-700 transition hover:bg-slate-50 disabled:opacity-30"
                          >
                            →
                          </button>
                          <button
                            onClick={() => remove(url)}
                            disabled={!!busy}
                            aria-label="Remove from listing"
                            className="min-h-[44px] flex-1 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-30"
                          >
                            ✕
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
