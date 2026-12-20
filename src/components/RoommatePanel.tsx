import { useState, type FormEvent } from 'react';
import { UserPlus, Trash2, Pencil, Check, X, Users } from 'lucide-react';
import type { CurrencyCode } from '../config/env';
import type { Roommate, RoommateBalance } from '../types/expense';
import { formatCurrency, getInitials } from '../utils/format';
import { validateRoommateName } from '../utils/validation';

interface RoommatePanelProps {
  roommates: Roommate[];
  balances: RoommateBalance[];
  currency: CurrencyCode;
  onAdd: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => { ok: boolean; reason?: string };
}

export function RoommatePanel({
  roommates,
  balances,
  currency,
  onAdd,
  onRename,
  onRemove,
}: RoommatePanelProps) {
  const [newName, setNewName] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const balanceMap = new Map(balances.map((b) => [b.roommate.id, b]));

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const error = validateRoommateName(newName, roommates);
    if (error) {
      setAddError(error);
      return;
    }
    onAdd(newName);
    setNewName('');
    setAddError(null);
    setActionError(null);
  };

  const startEdit = (r: Roommate) => {
    setEditingId(r.id);
    setEditingName(r.name);
    setEditError(null);
    setActionError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const error = validateRoommateName(editingName, roommates, editingId);
    if (error) {
      setEditError(error);
      return;
    }
    onRename(editingId, editingName);
    setEditingId(null);
    setEditingName('');
    setEditError(null);
  };

  const handleDelete = (id: string) => {
    const result = onRemove(id);
    if (!result.ok && result.reason) {
      setActionError(result.reason);
    } else {
      setActionError(null);
    }
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-brand-600" />
          <h2 className="text-sm font-semibold text-slate-900">Roommates & Balances</h2>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          {roommates.length}
        </span>
      </div>

      {actionError && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <div className="flex items-start justify-between gap-2">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-rose-500 hover:text-rose-800"
              aria-label="Dismiss error"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {roommates.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          Add your roommates below to start splitting groceries, Wi-Fi, and bills.
        </p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {roommates.map((r) => {
            const b = balanceMap.get(r.id);
            const net = b?.netCents ?? 0;
            const isEditing = editingId === r.id;

            return (
              <li
                key={r.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-slate-200"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
                      style={{ backgroundColor: r.color }}
                    >
                      {getInitials(r.name)}
                    </span>

                    {isEditing ? (
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => {
                              setEditingName(e.target.value);
                              if (editError) setEditError(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEdit();
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm focus:border-brand-500 focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={saveEdit}
                            className="rounded-lg bg-brand-600 p-1.5 text-white hover:bg-brand-700"
                            aria-label="Save name"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
                            aria-label="Cancel edit"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {editError && <p className="mt-1 text-xs text-rose-600">{editError}</p>}
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{r.name}</p>
                        <p className="text-[11px] text-slate-500">
                          Paid {formatCurrency(b?.paidCents ?? 0, currency)} · Share{' '}
                          {formatCurrency(b?.owedCents ?? 0, currency)}
                        </p>
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          net > 0
                            ? 'bg-emerald-50 text-emerald-700'
                            : net < 0
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-slate-200/70 text-slate-600'
                        }`}
                      >
                        {net > 0
                          ? `+${formatCurrency(net, currency)}`
                          : net < 0
                            ? `-${formatCurrency(Math.abs(net), currency)}`
                            : 'Settled'}
                      </span>

                      <div className="no-print flex items-center">
                        <button
                          type="button"
                          onClick={() => startEdit(r)}
                          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
                          title={`Rename ${r.name}`}
                          aria-label={`Rename ${r.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(r.id)}
                          className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600"
                          title={`Remove ${r.name}`}
                          aria-label={`Remove ${r.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <form onSubmit={handleAdd} className="no-print mt-4 border-t border-slate-100 pt-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              if (addError) setAddError(null);
            }}
            placeholder="Add roommate (e.g., Sam)"
            className={`input-field py-2 text-sm ${addError ? 'input-error' : ''}`}
            maxLength={32}
          />
          <button
            type="submit"
            className="btn-primary shrink-0 px-3.5 py-2"
            title="Add roommate"
          >
            <UserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
        {addError && <p className="mt-1.5 text-xs text-rose-600">{addError}</p>}
      </form>
    </div>
  );
}
