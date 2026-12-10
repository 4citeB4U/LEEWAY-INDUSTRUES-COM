import React, { useState } from 'react';
import { X } from 'lucide-react';
import { WorldEnvironmentPreset } from '../engine/types';

interface WorldCreateModalProps {
  isOpen: boolean;
  isNested: boolean;
  parentWorldName: string;
  onClose: () => void;
  onCreate: (payload: {
    name: string;
    subtitle: string;
    department: string;
    headAgent: string;
    environment: WorldEnvironmentPreset;
    isNested: boolean;
  }) => void;
}

export const WorldCreateModal: React.FC<WorldCreateModalProps> = ({
  isOpen,
  isNested,
  parentWorldName,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState(isNested ? 'Nested Archive Realm' : 'New LeeWay World');
  const [subtitle, setSubtitle] = useState('Custom Production World & Asset Construction Zone');
  const [department, setDepartment] = useState('Creator Architecture');
  const [headAgent, setHeadAgent] = useState('Agent Lee');
  const [environment, setEnvironment] = useState<WorldEnvironmentPreset>('employment_campus');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({
      name: name.trim(),
      subtitle: subtitle.trim() || 'Custom LeeWay World',
      department: department.trim() || 'Creator Division',
      headAgent: headAgent.trim() || 'Agent Lee',
      environment,
      isNested,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isNested ? 'Create Nested World' : 'Create New World'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md studio-panel-strong border rounded-xl overflow-hidden text-slate-100 shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-700/40">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              {isNested ? 'Create Nested World' : 'Create New World'}
            </h2>
            <p className="text-[11px] text-slate-400">
              {isNested
                ? `Links a new Nested-World Entrance inside ${parentWorldName}`
                : 'Private-world creation requires Creator Master Tablet provisioning'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          <div>
            <label className="block text-xs text-slate-300 mb-1">World Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">World Description</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3 py-2 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Head Agent</label>
              <input
                type="text"
                value={headAgent}
                onChange={(e) => setHeadAgent(e.target.value)}
                className="w-full px-3 py-2 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Environment Theme</label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['motherboard_cosmos', 'Motherboard'],
                  ['employment_campus', 'Natural Campus'],
                  ['celestial_void', 'Celestial Void'],
                ] as const
              ).map(([envId, label]) => (
                <button
                  key={envId}
                  type="button"
                  onClick={() => setEnvironment(envId)}
                  className={`py-2 px-2 rounded-md text-xs border transition-colors ${
                    environment === envId
                      ? 'bg-amber-500/20 border-amber-500/60 text-amber-200 font-semibold'
                      : 'studio-surface text-slate-300 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-700/40">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md text-xs text-slate-300 hover:text-white hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 rounded-md text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400"
          >
            {isNested ? 'Create & Link Gateway' : 'Create World'}
          </button>
        </div>
      </form>
    </div>
  );
};
