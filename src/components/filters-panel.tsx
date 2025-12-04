// components/FiltersPanel.tsx
import React from "react";

interface FiltersPanelProps {
  filters: {
    field: string;
    character: string;
    type: string;
    brand: string;
    startDate: string;
    endDate: string;
  };
  uniqueValues: {
    fields: string[];
    characters: string[];
    types: string[];
    brands: string[];
  };
  activeFilters: string[];
  filteredCount: number;
  totalCount: number;
  onFilterChange: (key: string, value: string) => void;
  onResetFilters: () => void;
  onQuickFilter: (character: string) => void;
  showFilters: boolean;
  onToggleFilters: () => void;
}

const FiltersPanel: React.FC<FiltersPanelProps> = ({
  filters,
  uniqueValues,
  activeFilters,
  filteredCount,
  totalCount,
  onFilterChange,
  onResetFilters,
  onQuickFilter,
  showFilters,
  onToggleFilters,
}) => {
  const truncateText = (text: string, length: number = 30) => {
    if (!text) return "";
    return text.length > length ? text.substring(0, length) + "..." : text;
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 sticky top-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-lg">Фильтры</h3>
        <button
          onClick={onToggleFilters}
          className="lg:hidden text-gray-500 hover:text-gray-700"
        >
          {showFilters ? "✕" : "☰"}
        </button>
      </div>

      <div className="space-y-4">
        {/* Статистика фильтров */}
        <div className="p-3 bg-blue-50 rounded border border-blue-200">
          <div className="flex justify-between items-center">
            <span className="text-sm text-blue-800">Найдено записей:</span>
            <span className="font-bold text-blue-900">{filteredCount}</span>
          </div>
          {totalCount !== filteredCount && (
            <div className="text-xs text-blue-700 mt-1">
              из {totalCount} ({Math.round((filteredCount / totalCount) * 100)}
              %)
            </div>
          )}
          {activeFilters.length > 0 && (
            <div className="mt-2 pt-2 border-t border-blue-200">
              <p className="text-xs text-blue-700 mb-1">Активные фильтры:</p>
              {activeFilters.map((filter, idx) => (
                <span
                  key={idx}
                  className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded mr-1 mb-1"
                >
                  {filter}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Фильтр по месторождению */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Месторождение
          </label>
          <select
            value={filters.field}
            onChange={(e) => onFilterChange("field", e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm"
          >
            <option value="">Все месторождения</option>
            {uniqueValues.fields.map((field) => (
              <option key={field} value={field}>
                {field}
              </option>
            ))}
          </select>
        </div>

        {/* Фильтр по характеру неисправности */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Характер неисправности
          </label>
          <select
            value={filters.character}
            onChange={(e) => onFilterChange("character", e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm"
          >
            <option value="">Все характеры</option>
            {uniqueValues.characters.map((char) => (
              <option key={char} value={char}>
                {char}
              </option>
            ))}
          </select>
        </div>

        {/* Фильтр по типу неисправности */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Тип неисправности
          </label>
          <select
            value={filters.type}
            onChange={(e) => onFilterChange("type", e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm"
          >
            <option value="">Все типы</option>
            {uniqueValues.types.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Фильтр по марке оборудования */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Марка оборудования
          </label>
          <select
            value={filters.brand}
            onChange={(e) => onFilterChange("brand", e.target.value)}
            className="w-full p-2 border border-gray-300 rounded text-sm"
          >
            <option value="">Все марки</option>
            {uniqueValues.brands.map((brand) => (
              <option key={brand} value={brand}>
                {truncateText(brand, 30)}
              </option>
            ))}
          </select>
        </div>

        {/* Фильтр по дате */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Дата с
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => onFilterChange("startDate", e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Дата по
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => onFilterChange("endDate", e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm"
            />
          </div>
        </div>

        {/* Кнопки управления фильтрами */}
        <div className="pt-4 border-t border-gray-200">
          <button
            onClick={onResetFilters}
            className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded text-sm font-medium transition-colors"
          >
            Сбросить все фильтры
          </button>
        </div>

        {/* Быстрые фильтры */}
        <div className="pt-2">
          <p className="text-sm font-medium text-gray-700 mb-2">
            Быстрые фильтры:
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onQuickFilter("Механический")}
              className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 text-xs rounded-full transition-colors"
            >
              Механические
            </button>
            <button
              onClick={() => onQuickFilter("Электрический")}
              className="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-800 text-xs rounded-full transition-colors"
            >
              Электрические
            </button>
            <button
              onClick={() => onQuickFilter("Технологический")}
              className="px-3 py-1 bg-green-100 hover:bg-green-200 text-green-800 text-xs rounded-full transition-colors"
            >
              Технологические
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FiltersPanel;
