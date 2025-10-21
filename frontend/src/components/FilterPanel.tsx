import { useState } from 'react';
import { PitchFilters, PITCH_TYPE_COLORS } from '../types/mlb';

interface FilterPanelProps {
  onFilterChange: (filters: PitchFilters) => void;
  pitchTypes: string[];
}

export default function FilterPanel({ onFilterChange, pitchTypes }: FilterPanelProps) {
  const [filters, setFilters] = useState<PitchFilters>({});

  const handleFilterChange = (key: keyof PitchFilters, value: any) => {
    const newFilters = { ...filters, [key]: value || undefined };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const resetFilters = () => {
    setFilters({});
    onFilterChange({});
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">Filters</h2>
        <button
          onClick={resetFilters}
          className="px-3 py-1 bg-gray-600 hover:bg-gray-500 rounded text-sm text-white"
        >
          Reset
        </button>
      </div>

      <div className="space-y-4">
        {/* Pitch Type Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Pitch Type
          </label>
          <select
            value={filters.pitchType || ''}
            onChange={(e) => handleFilterChange('pitchType', e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Types</option>
            {pitchTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          {/* Pitch type legend */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            {Object.entries(PITCH_TYPE_COLORS).map(([type, color]) => (
              <div key={type} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs text-gray-300">{type}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Velocity Range */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Velocity Range (mph)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.minSpeed || ''}
              onChange={(e) =>
                handleFilterChange('minSpeed', parseFloat(e.target.value))
              }
              className="w-1/2 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.maxSpeed || ''}
              onChange={(e) =>
                handleFilterChange('maxSpeed', parseFloat(e.target.value))
              }
              className="w-1/2 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Inning Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Inning
          </label>
          <input
            type="number"
            min="1"
            max="20"
            placeholder="All innings"
            value={filters.inning || ''}
            onChange={(e) =>
              handleFilterChange('inning', parseInt(e.target.value))
            }
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Result Limit */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Max Results
          </label>
          <input
            type="number"
            min="1"
            max="10000"
            value={filters.limit || 1000}
            onChange={(e) =>
              handleFilterChange('limit', parseInt(e.target.value))
            }
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>
    </div>
  );
}
