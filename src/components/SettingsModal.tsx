import { useEffect, useRef, useState, type FormEvent } from 'react';
import { X, Download, Upload, RotateCcw, Trash2 } from 'lucide-react';
import { SUPPORTED_CURRENCIES, type CurrencyCode } from '../config/env';
import type { AppSettings } from '../types/expense';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onSave: (patch: Partial<AppSettings>) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => { ok: boolean; error?: string };
  onLoadSampleData: () => void;
  onClearAll: () => void;
}

export function SettingsModal({
  open,
  settings,
  onClose,
  onSave,
  onExportJson,
  onImportJson,
  onLoadSampleData,
  onClearAll,
}: SettingsModalProps) {
  const [householdName, setHouseholdName] = useState(settings.householdName);
  const [currency, setCurrency] = useState<CurrencyCode>(settings.currency);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setHouseholdName(settings.householdName);
      setCurrency(settings.currency);
      setImportError(null);
    }
  }, [open, settings]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      householdName: householdName.trim() || 'Our Household',
      currency,
    });
    onClose();
  };

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const result = onImportJson(text);
      if (!result.ok && result.error) {
        setImportError(result.error);
      } else {
        onClose();
      }
    } catch {
      setImportError('Failed to read the selected file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="settings-modal-title" className="text-base font-bold text-slate-900">
            Household Settings & Data
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          <div>
            <label htmlFor="household-name" className="label">
              Household Name
            </label>
            <input
              id="household-name"
              type="text"
              value={householdName}
              onChange={(e) => setHouseholdName(e.target.value)}
              placeholder="e.g., Apartment 4B"
              className="input-field"
              maxLength={40}
            />
          </div>

          <div>
            <label htmlFor="currency-select" className="label">
              Display Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="input-field"
            >
              {Object.values(SUPPORTED_CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="label">Backup & Restore (JSON)</p>
            <p className="mb-3 text-xs text-slate-500">
              Your data is stored locally in your browser. Export a backup to share or move devices.
            </p>

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={onExportJson} className="btn-secondary py-2 text-xs">
                <Download className="h-3.5 w-3.5" />
                <span>Export Backup</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-secondary py-2 text-xs"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Import Backup</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
            </div>
            {importError && <p className="mt-2 text-xs text-rose-600">{importError}</p>}
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="label">Quick Actions</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onLoadSampleData();
                  onClose();
                }}
                className="btn-secondary py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Load Sample Data</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear All Data</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
