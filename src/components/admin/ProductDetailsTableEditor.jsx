import React from 'react';
import { Plus, Trash2, X } from 'lucide-react';

/**
 * Splits a specification value string into an array of point strings.
 * Always returns at least one entry so single-value rows render one input.
 */
function valueToPoints(value) {
  if (Array.isArray(value)) {
    const list = value.map((v) => String(v ?? ''));
    return list.length > 0 ? list : [''];
  }
  const str = String(value ?? '');
  if (!str.includes('\n')) return [str];
  const lines = str.split(/\r?\n/);
  return lines.length > 0 ? lines : [''];
}

function pointsToValue(points) {
  return points.join('\n');
}

/**
 * Normalizes specification rows before saving: trims labels and drops empty bullet points.
 */
export function cleanSpecifications(specs) {
  return (Array.isArray(specs) ? specs : [])
    .map((s) => {
      const label = String(s?.label || s?.title || '').trim();
      const rawLines = Array.isArray(s?.value)
        ? s.value.map((v) => String(v ?? ''))
        : String(s?.value || '').split(/\r?\n/);
      const cleanedValue = rawLines
        .map((line) => line.trim())
        .filter(Boolean)
        .join('\n');
      return { label, value: cleanedValue };
    })
    .filter((s) => s.label || s.value);
}

/**
 * Normalizes incoming specification rows from API / product objects
 * (handles JSON strings, arrays, key-value objects, or fabric/fitType fallback).
 */
export function parseSpecificationsForForm(data) {
  if (!data) return [];
  let rawSpecs = data.specifications;
  if (typeof rawSpecs === 'string') {
    try {
      rawSpecs = JSON.parse(rawSpecs);
    } catch {
      rawSpecs = [];
    }
  }

  if (Array.isArray(rawSpecs) && rawSpecs.length > 0) {
    return rawSpecs.map((s) => ({
      label: String(s?.label || s?.title || ''),
      value: Array.isArray(s?.value)
        ? s.value.map((v) => String(v ?? '')).join('\n')
        : String(s?.value ?? '')
    }));
  }

  if (rawSpecs && typeof rawSpecs === 'object' && !Array.isArray(rawSpecs)) {
    const entries = Object.entries(rawSpecs);
    if (entries.length > 0) {
      return entries.map(([label, value]) => ({
        label,
        value: Array.isArray(value) ? value.map((v) => String(v ?? '')).join('\n') : String(value ?? '')
      }));
    }
  }

  return [];
}

/**
 * Shared editor for the Product Details Table (specifications) used in both
 * AddProductModal and EditProductModal. Supports single values as well as
 * multi-point bullet lists per attribute row.
 */
export default function ProductDetailsTableEditor({
  specifications = [],
  onAddRow,
  onChangeRow,
  onRemoveRow,
  onLoadPreset,
  onClearAll,
  emptyMessage = 'No additional information rows added.',
  presetButtonLabel = 'Load Standard Preset Rows',
}) {
  const rows = Array.isArray(specifications) ? specifications : [];

  const handlePointChange = (rowIdx, pointIdx, nextText) => {
    const points = valueToPoints(rows[rowIdx]?.value);
    points[pointIdx] = nextText;
    onChangeRow(rowIdx, 'value', pointsToValue(points));
  };

  const handleAddPoint = (rowIdx) => {
    const points = valueToPoints(rows[rowIdx]?.value);
    points.push('');
    onChangeRow(rowIdx, 'value', pointsToValue(points));
  };

  const handleRemovePoint = (rowIdx, pointIdx) => {
    const points = valueToPoints(rows[rowIdx]?.value);
    if (points.length <= 1) {
      onChangeRow(rowIdx, 'value', '');
      return;
    }
    const next = points.filter((_, i) => i !== pointIdx);
    onChangeRow(rowIdx, 'value', pointsToValue(next));
  };

  return (
    <div className="space-y-3 pt-3 border-t border-neutral-200/80">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
              Product Details Table
            </label>
            <span className="text-[10px] font-semibold px-2 py-0.5 bg-neutral-900 text-white rounded">
              Shown in Product Details
            </span>
          </div>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Rows shown as a table inside the "PRODUCT DETAILS" section on the product page. Use "+ Point" to add bullet points in a row's value.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onLoadPreset}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600 hover:text-black bg-neutral-100 hover:bg-neutral-200 px-2.5 py-1 rounded transition-colors cursor-pointer"
            title="Load standard luxury apparel preset rows (Fabric, Skirt hem, Closure, Lining, Top)"
          >
            Load Preset
          </button>
          {rows.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-[11px] font-semibold text-neutral-400 hover:text-rose-600 px-1 py-1 transition-colors cursor-pointer"
              title="Clear all rows"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-brand-dark hover:bg-neutral-800 px-2.5 py-1 rounded transition-colors cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> Add Row
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="p-4 bg-neutral-50 border border-dashed border-neutral-200 rounded-xl text-center">
          <p className="text-xs text-neutral-500 mb-2">{emptyMessage}</p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onLoadPreset}
              className="text-xs font-bold text-brand-dark hover:underline cursor-pointer"
            >
              {presetButtonLabel}
            </button>
            <span className="text-neutral-300">•</span>
            <button
              type="button"
              onClick={onAddRow}
              className="text-xs font-bold text-brand-dark hover:underline cursor-pointer"
            >
              + Add Custom Row
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="hidden sm:grid grid-cols-12 gap-2 px-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
            <div className="col-span-4">Attribute / Title</div>
            <div className="col-span-7">Value / Specification Detail</div>
            <div className="col-span-1 text-center">Action</div>
          </div>
          {rows.map((spec, idx) => {
            const points = valueToPoints(spec.value);
            const isMultiPoint = points.length > 1;

            return (
              <div
                key={idx}
                className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2 p-2.5 bg-neutral-50/80 rounded-lg border border-neutral-200/70"
              >
                <input
                  type="text"
                  value={spec.label}
                  onChange={(e) => onChangeRow(idx, 'label', e.target.value)}
                  placeholder="e.g. Fabric, Closure, Lining, Care"
                  className="w-full sm:w-1/3 px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs font-sans font-medium text-brand-dark focus:outline-none focus:border-brand-dark"
                />

                <div className="w-full sm:flex-1 space-y-1.5">
                  {points.map((point, pIdx) => (
                    <div key={pIdx} className="flex items-center gap-1.5">
                      {isMultiPoint && (
                        <span className="text-neutral-400 text-sm leading-none select-none pl-1">
                          •
                        </span>
                      )}
                      <input
                        type="text"
                        value={point}
                        onChange={(e) => handlePointChange(idx, pIdx, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddPoint(idx);
                          }
                        }}
                        placeholder={
                          isMultiPoint
                            ? `Point ${pIdx + 1} (e.g. Crop top)`
                            : 'e.g. Embroidered fabric with sequin detailing'
                        }
                        className="w-full flex-1 px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs font-sans text-brand-dark focus:outline-none focus:border-brand-dark"
                      />
                      {isMultiPoint && (
                        <button
                          type="button"
                          onClick={() => handleRemovePoint(idx, pIdx)}
                          className="p-1.5 text-neutral-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Remove point"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleAddPoint(idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600 hover:text-brand-dark px-1.5 py-0.5 rounded hover:bg-neutral-200/60 transition-colors cursor-pointer"
                    title="Add another bullet point to this row"
                  >
                    <Plus className="w-3 h-3 stroke-[2.5]" /> Add Point
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveRow(idx)}
                  className="self-end sm:self-start p-2 text-neutral-400 hover:text-rose-600 transition-colors cursor-pointer"
                  title="Remove row"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
