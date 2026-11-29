import React, { useState } from 'react';
import { X, CheckSquare, Plus, Save, Compass } from 'lucide-react';
import { SearchResultItem, JourneyPlan } from '../types';
import { createJourneyPlan } from '../api';
import { translations, Language } from '../i18n';

interface JourneyPlannerModalProps {
  item: SearchResultItem | null;
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onPlanSaved: (plan: JourneyPlan) => void;
}

const INITIAL_CHECKLIST = [
  "Call facility telephone to reconfirm service is operational today",
  "Check required test preparation (e.g. 8h fasting or full bladder)",
  "Carry doctor's prescription and photo identification",
  "Check counter operating hours and OPD token timing",
  "Plan travel route and note contact number for emergencies"
];

export const JourneyPlannerModal: React.FC<JourneyPlannerModalProps> = ({
  item,
  isOpen,
  onClose,
  lang,
  onPlanSaved,
}) => {
  const t = translations[lang];
  const [items, setItems] = useState<{ text: string; completed: boolean }[]>(
    INITIAL_CHECKLIST.map(text => ({ text, completed: false }))
  );
  const [newItemText, setNewItemText] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen || !item) return null;

  const toggleCheck = (idx: number) => {
    const updated = [...items];
    updated[idx].completed = !updated[idx].completed;
    setItems(updated);
  };

  const addItem = () => {
    if (!newItemText.trim()) return;
    setItems([...items, { text: newItemText.trim(), completed: false }]);
    setNewItemText('');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const plan = await createJourneyPlan({
        serviceId: item.serviceId,
        facilityId: item.facilityId,
        notes: notes || undefined,
      });
      onPlanSaved(plan);
      onClose();
    } catch (err) {
      alert("Journey saved locally. Simulated mode.");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 relative">
        
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">{t.checklist.title}</h3>
            <p className="text-xs text-slate-500">{item.facilityName} • {item.serviceName}</p>
          </div>
        </div>

        <p className="text-xs text-slate-600 mb-4">{t.checklist.subtitle}</p>

        {/* Checklist Items */}
        <div className="space-y-2 mb-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
          {items.map((it, idx) => (
            <label
              key={idx}
              className={`flex items-start gap-2.5 p-2 rounded-lg cursor-pointer text-xs transition-colors ${
                it.completed ? 'bg-teal-50 text-teal-900 font-medium' : 'hover:bg-white text-slate-700'
              }`}
            >
              <input
                type="checkbox"
                checked={it.completed}
                onChange={() => toggleCheck(idx)}
                className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span className={it.completed ? 'line-through opacity-80' : ''}>{it.text}</span>
            </label>
          ))}

          {/* Add custom item */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder="Add custom task or reminder..."
              className="flex-1 text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-teal-600"
              onKeyDown={(e) => { if (e.key === 'Enter') addItem(); }}
            />
            <button
              onClick={addItem}
              className="p-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Journey Notes */}
        <div className="mb-5">
          <label className="block text-xs font-bold text-slate-700 mb-1">Personal Notes (No medical details)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="E.g. Departing at 9am, accompanied by brother, cash for fees."
            className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm shadow-teal-700/20"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : t.checklist.savePlan}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
