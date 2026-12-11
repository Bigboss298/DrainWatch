import { useState, type FormEvent } from 'react';
import type { RecoveredMaterialInput } from '../../types/api';
import { opportunityApi } from '../../services/opportunityApi';
import { fileAsDataUrl } from '../../utils/images';
import { errorMessage } from '../../utils/errors';
import { Button } from '../ui/Button';
import { TextAreaField } from '../ui/TextField';
import { ErrorNotice } from '../ui/PageStates';

const materialOptions = [
  'Plastic',
  'Metal',
  'Paper',
  'Glass',
  'Electronic waste',
  'Textile',
  'Other recyclable materials',
];
export function EvidenceForm({
  opportunityId,
  onComplete,
  onCancel,
}: {
  opportunityId: number;
  onComplete: () => void;
  onCancel: () => void;
}) {
  const [rows, setRows] = useState<RecoveredMaterialInput[]>([
    { category: 'Plastic', quantity: 0, unit: 'kg' },
  ]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const updateRow = (index: number, patch: Partial<RecoveredMaterialInput>) =>
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const form = new FormData(event.currentTarget);
    const notes = String(form.get('completionNotes') || '');
    if (!rows.length || rows.some((row) => row.quantity <= 0)) {
      setError('Add a quantity greater than zero for every recovered material.');
      return;
    }
    setBusy(true);
    try {
      const beforeFiles = form
        .getAll('beforePhotos')
        .filter((x): x is File => x instanceof File && x.size > 0);
      const afterFiles = form
        .getAll('afterPhotos')
        .filter((x): x is File => x instanceof File && x.size > 0);
      const [beforePhotos, afterPhotos] = await Promise.all([
        Promise.all(beforeFiles.map((file) => fileAsDataUrl(file))),
        Promise.all(afterFiles.map((file) => fileAsDataUrl(file))),
      ]);
      await opportunityApi.submit(opportunityId, {
        completionNotes: notes,
        beforePhotos,
        afterPhotos,
        materials: rows,
      });
      onComplete();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };
  return (
    <form className="evidence-form form-stack" onSubmit={submit}>
      <h3>Submit cleanup evidence</h3>
      <p className="muted">
        Material totals remain provisional until a coordinator verifies the work.
      </p>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      <div className="material-entry-list">
        {rows.map((row, index) => (
          <div className="material-entry" key={index}>
            <label>
              Material
              <select
                value={row.category}
                onChange={(e) => updateRow(index, { category: e.target.value })}
              >
                {materialOptions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input
                type="number"
                min="0.001"
                step="0.001"
                value={row.quantity || ''}
                onChange={(e) => updateRow(index, { quantity: Number(e.target.value) })}
                required
              />
            </label>
            <label>
              Unit
              <select value={row.unit} onChange={(e) => updateRow(index, { unit: e.target.value })}>
                <option>kg</option>
                <option>tonnes</option>
                <option>pieces</option>
              </select>
            </label>
            <button
              type="button"
              className="remove-row"
              aria-label="Remove material"
              disabled={rows.length === 1}
              onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="secondary"
        onClick={() =>
          setRows((current) => [...current, { category: 'Plastic', quantity: 0, unit: 'kg' }])
        }
      >
        Add a material +
      </Button>
      <div className="form-grid">
        <label className="field">
          Before cleanup photos
          <input type="file" name="beforePhotos" accept="image/*" multiple />
        </label>
        <label className="field">
          After cleanup photos
          <input type="file" name="afterPhotos" accept="image/*" multiple />
        </label>
      </div>
      <TextAreaField
        label="Completion notes"
        name="completionNotes"
        rows={4}
        placeholder="Describe the cleanup and materials recovered."
        required
      />
      <div className="inline-actions">
        <Button disabled={busy}>{busy ? 'Sending evidence…' : 'Send for verification'}</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
