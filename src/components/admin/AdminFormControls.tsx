import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { PageBannerContent } from '../../types/siteContent';

export const SectionCard: React.FC<{
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}> = ({ title, description, children, action }) => (
  <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-soft-sm p-5 sm:p-6 space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-100">
      <div>
        <h3 className="text-base font-bold font-display text-[#0D1B3E]">{title}</h3>
        {description && <p className="text-xs text-[#64748B] mt-0.5">{description}</p>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

export const Field: React.FC<{
  label: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, hint, children }) => (
  <label className="block space-y-1">
    <span className="text-xs font-bold text-[#0D1B3E] block">{label}</span>
    {children}
    {hint && <span className="text-[11px] text-[#64748B] block">{hint}</span>}
  </label>
);

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-[#FAFDF9] text-sm text-[#0D1B3E] font-medium focus:outline-none focus:bg-white focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/15 transition-all';

export const TextInput: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: 'text' | 'url' | 'email' | 'number';
  hint?: string;
}> = ({ label, value, onChange, placeholder, type = 'text', hint }) => (
  <Field label={label} hint={hint}>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={inputClass}
    />
  </Field>
);

export const NumberInput: React.FC<{
  label: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  hint?: string;
}> = ({ label, value, onChange, min = 1, max = 60, hint }) => (
  <Field label={label} hint={hint}>
    <input
      type="number"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value) || min)}
      className={inputClass}
    />
  </Field>
);

export const TextArea: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  placeholder?: string;
  hint?: string;
}> = ({ label, value, onChange, rows = 3, placeholder, hint }) => (
  <Field label={label} hint={hint}>
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${inputClass} resize-y leading-relaxed`}
    />
  </Field>
);

export const SelectField: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
}> = ({ label, value, onChange, options, hint }) => (
  <Field label={label} hint={hint}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={inputClass}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </Field>
);

export const ImageUrlField: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  hint?: string;
  rounded?: boolean;
}> = ({ label, value, onChange, hint, rounded = false }) => (
  <div className="space-y-2">
    <TextInput
      label={label}
      value={value}
      onChange={onChange}
      placeholder="https://..."
      type="url"
      hint={hint}
    />
    {value && (
      <div className="flex items-center gap-3 p-2 rounded-xl bg-emerald-50/70 border border-emerald-100">
        <img
          src={value}
          alt={label}
          className={`w-16 h-12 object-cover border border-emerald-200 bg-white shrink-0 ${
            rounded ? 'rounded-full w-12 h-12' : 'rounded-lg'
          }`}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.opacity = '0.25';
          }}
        />
        <span className="text-[11px] text-[#334155] truncate">Aperçu de l’image</span>
      </div>
    )}
  </div>
);

export const StringListEditor: React.FC<{
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  addLabel?: string;
  placeholder?: string;
}> = ({ label, items, onChange, addLabel = 'Ajouter un élément', placeholder = 'Texte...' }) => (
  <div className="space-y-2">
    <span className="text-xs font-bold text-[#0D1B3E] block">{label}</span>
    <div className="space-y-2">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <input
            type="text"
            value={item}
            placeholder={placeholder}
            onChange={(e) => {
              const copy = [...items];
              copy[idx] = e.target.value;
              onChange(copy);
            }}
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, i) => i !== idx))}
            className="p-2.5 rounded-xl text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer shrink-0"
            title="Supprimer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
    <button
      type="button"
      onClick={() => onChange([...items, ''])}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#059669] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
    >
      <Plus className="w-3.5 h-3.5" />
      <span>{addLabel}</span>
    </button>
  </div>
);

export const ItemToolbar: React.FC<{
  index: number;
  total: number;
  label: string;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDelete: () => void;
}> = ({ index, total, label, onMoveUp, onMoveDown, onDelete }) => (
  <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-emerald-100">
    <span className="text-xs font-black uppercase tracking-wider text-[#059669]">
      {label}
    </span>
    <div className="flex items-center gap-1">
      {onMoveUp && (
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#0D1B3E] disabled:opacity-30 cursor-pointer"
          title="Monter"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      )}
      {onMoveDown && (
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === total - 1}
          className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#0D1B3E] disabled:opacity-30 cursor-pointer"
          title="Descendre"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      )}
      <button
        type="button"
        onClick={onDelete}
        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
        title="Supprimer"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
);

export const BannerEditor: React.FC<{
  title?: string;
  banner: PageBannerContent;
  onChange: (next: PageBannerContent) => void;
}> = ({ title = 'Bandeau d’en-tête de la page', banner, onChange }) => (
  <SectionCard title={title}>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <TextInput
        label="Badge"
        value={banner.badge}
        onChange={(v) => onChange({ ...banner, badge: v })}
      />
      <TextInput
        label="Titre principal"
        value={banner.title}
        onChange={(v) => onChange({ ...banner, title: v })}
      />
      <TextInput
        label="Fin du titre (en vert)"
        value={banner.titleHighlight}
        onChange={(v) => onChange({ ...banner, titleHighlight: v })}
      />
      <ImageUrlField
        label="Image de fond du bandeau"
        value={banner.bgImage}
        onChange={(v) => onChange({ ...banner, bgImage: v })}
      />
    </div>
    <TextArea
      label="Description sous le titre"
      value={banner.description}
      onChange={(v) => onChange({ ...banner, description: v })}
      rows={2}
    />
  </SectionCard>
);

export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}
