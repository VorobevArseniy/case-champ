import { WellData } from "./types";

export interface AggregatedData {
  byMonth: Array<{ month: string; failures: number }>;
  byCharacter: Array<{ name: string; count: number }>;
  byType: Array<{ name: string; count: number }>;
  byBrand: Array<{ name: string; count: number }>;
  byField: Array<{ name: string; count: number }>;
  byCause: Array<{ name: string; count: number }>;
  byYear: Array<{ year: number; count: number }>;
  byObject: Array<{ name: string; count: number }>;
}

// Извлекаем марку АГЗУ из "Наименование"
const extractBrandFromName = (name: string): string => {
  return name;
};

// Категоризация характера неисправности (берем как есть из данных)
const getCharacterCategory = (character: string): string => {
  // В данных уже есть категории: "Технологический", "Механический", "Электрический"
  return character || "Не указан";
};

// Извлекаем вид неисправности (берем как есть из данных)
const getFailureType = (type: string): string => {
  return type || "Не указан";
};

// Парсим дату из формата "6/1/23"
const parseDate = (dateStr: string): Date => {
  try {
    const [month, day, year] = dateStr.split("/").map(Number);
    // Предполагаем, что год 23 это 2023
    const fullYear = year < 100 ? 2000 + year : year;
    return new Date(fullYear, month - 1, day);
  } catch {
    return new Date(); // Возвращаем текущую дату при ошибке
  }
};

// Основная функция обработки
export const processFailureData = (wells: WellData[]): AggregatedData => {
  if (!wells || wells.length === 0) {
    return {
      byMonth: [],
      byObject: [],
      byCharacter: [],
      byType: [],
      byBrand: [],
      byField: [],
      byCause: [],
      byYear: [],
    };
  }

  const failures = wells.filter(
    (well) => well["Дата"] && well["Дата"].trim() !== "",
  );

  // 1. Агрегация по месяцам
  const byMonth = failures.reduce(
    (acc, well) => {
      try {
        const date = parseDate(well["Дата"]);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        const monthName = date.toLocaleDateString("ru-RU", {
          month: "short",
          year: "numeric",
        });

        if (!acc[monthKey]) {
          acc[monthKey] = { month: monthName, failures: 0 };
        }
        acc[monthKey].failures += 1;
      } catch (e) {
        console.warn("Ошибка парсинга даты:", well["Дата"]);
      }

      return acc;
    },
    {} as Record<string, { month: string; failures: number }>,
  );

  // 2. Агрегация по характеру неисправности (как есть из данных)
  const byCharacter = failures.reduce(
    (acc, well) => {
      const character = getCharacterCategory(well["Характер_неисправности"]);
      acc[character] = (acc[character] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // 3. Агрегация по виду неисправности (как есть из данных)
  const byType = failures.reduce(
    (acc, well) => {
      const type = getFailureType(well["Вид_неисправности"]);
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // 4. Агрегация по марке АГЗУ (из Наименования)
  const byBrand = failures.reduce(
    (acc, well) => {
      const brand = extractBrandFromName(well["Наименование"]);
      acc[brand] = (acc[brand] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // 5. Агрегация по месторождениям
  const byField = failures.reduce(
    (acc, well) => {
      const field = well["Месторождение"] || "Не указано";
      acc[field] = (acc[field] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // 6. Агрегация по вероятным причинам
  const byCause = failures.reduce(
    (acc, well) => {
      const cause = well["Вероятная_причина"] || "Не указана";
      acc[cause] = (acc[cause] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // 7. Агрегация по году ввода в эксплуатацию
  const byYear = failures.reduce(
    (acc, well) => {
      const year = well["Год_ввода"] || 0;
      if (year > 0) {
        acc[year] = (acc[year] || 0) + 1;
      }
      return acc;
    },
    {} as Record<number, number>,
  );

  const byObject = failures.reduce(
    (acc, well) => {
      const object = well["Объект"] || "Не указан";
      acc[object] = (acc[object] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // Сортируем по месяцам (хронологически)
  const sortedMonths = Object.values(byMonth).sort((a, b) => {
    const [yearA, monthA] = a.month.split(" ");
    const [yearB, monthB] = b.month.split(" ");
    const dateA = new Date(`${monthA} 1, ${yearA}`);
    const dateB = new Date(`${monthB} 1, ${yearB}`);
    return dateA.getTime() - dateB.getTime();
  });

  return {
    byMonth: sortedMonths,
    byCharacter: Object.entries(byCharacter)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    byType: Object.entries(byType)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    byBrand: Object.entries(byBrand)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    byField: Object.entries(byField)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    byCause: Object.entries(byCause)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    byObject: Object.entries(byObject)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    byYear: Object.entries(byYear)
      .map(([year, count]) => ({
        year: parseInt(year),
        count,
      }))
      .sort((a, b) => a.year - b.year),
  };
};

// Дополнительные аналитические функции
export const calculateFailureStatistics = (wells: WellData[]) => {
  const totalFailures = wells.length;

  // Статистика по месторождениям
  const fields = wells.reduce(
    (acc, well) => {
      const field = well["Месторождение"];
      if (field) {
        acc[field] = (acc[field] || 0) + 1;
      }
      return acc;
    },
    {} as Record<string, number>,
  );

  const mostProblematicField = Object.entries(fields).sort(
    (a, b) => b[1] - a[1],
  )[0] || ["Нет данных", 0];

  // Статистика по характеру неисправности
  const characters = wells.reduce(
    (acc, well) => {
      const character = well["Характер_неисправности"];
      if (character) {
        acc[character] = (acc[character] || 0) + 1;
      }
      return acc;
    },
    {} as Record<string, number>,
  );

  const mostCommonCharacter = Object.entries(characters).sort(
    (a, b) => b[1] - a[1],
  )[0] || ["Нет данных", 0];

  // Список оборудования с наибольшим количеством отказов
  const equipmentFailures = wells.reduce(
    (acc, well) => {
      const equipment = `${well["Наименование"]} (${well["Инвентарный_номер"]})`;
      acc[equipment] = (acc[equipment] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const topProblematicEquipment = Object.entries(equipmentFailures)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([equipment, count]) => ({ equipment, count }));

  return {
    totalFailures,
    mostProblematicField: {
      name: mostProblematicField[0],
      count: mostProblematicField[1],
      percentage: ((mostProblematicField[1] / totalFailures) * 100).toFixed(1),
    },
    mostCommonCharacter: {
      name: mostCommonCharacter[0],
      count: mostCommonCharacter[1],
      percentage: ((mostCommonCharacter[1] / totalFailures) * 100).toFixed(1),
    },
    topProblematicEquipment,
  };
};

// Фильтрация данных
export const filterData = (
  wells: WellData[],
  filters: {
    field?: string;
    character?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
  },
) => {
  return wells.filter((well) => {
    if (filters.field && well["Месторождение"] !== filters.field) return false;
    if (
      filters.character &&
      well["Характер_неисправности"] !== filters.character
    )
      return false;
    if (filters.type && well["Вид_неисправности"] !== filters.type)
      return false;

    if (filters.startDate || filters.endDate) {
      try {
        const date = parseDate(well["Дата"]);
        const dateStr = date.toISOString().split("T")[0];

        if (filters.startDate && dateStr < filters.startDate) return false;
        if (filters.endDate && dateStr > filters.endDate) return false;
      } catch {
        return false; // Если дата не парсится, исключаем запись
      }
    }

    return true;
  });
};

// Группировка по периодам
export const groupByPeriod = (
  wells: WellData[],
  period: "day" | "week" | "month" | "year",
) => {
  const groups: Record<string, WellData[]> = {};

  wells.forEach((well) => {
    try {
      const date = parseDate(well["Дата"]);
      let key: string;

      switch (period) {
        case "day":
          key = date.toISOString().split("T")[0];
          break;
        case "week":
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = weekStart.toISOString().split("T")[0];
          break;
        case "month":
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
          break;
        case "year":
          key = date.getFullYear().toString();
          break;
      }

      if (!groups[key]) groups[key] = [];
      groups[key].push(well);
    } catch (error) {
      console.warn("Ошибка группировки по дате:", well["Дата"]);
    }
  });

  return Object.entries(groups)
    .map(([period, data]) => ({ period, data, count: data.length }))
    .sort((a, b) => a.period.localeCompare(b.period));
};
