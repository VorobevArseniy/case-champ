// import {
//   BarChart,
//   Bar,
//   CartesianGrid,
//   Cell,
//   Line,
//   LineChart,
//   ResponsiveContainer,
//   Tooltip,
//   XAxis,
//   YAxis,
//   Legend,
// } from "recharts";
// import { AggregatedData } from "../lib/data/data-processor";
// import { WellData } from "../lib/data/types";
// import { useState, useMemo, useEffect } from "react";
//
// interface DashboardProps {
//   wellData: WellData[];
//   aggregatedData: AggregatedData;
// }
//
// const Dashboard = ({ wellData, aggregatedData }: DashboardProps) => {
//   console.log("well data: ", wellData);
//   console.log("aggregated data: ", aggregatedData);
//
//   // Состояния для фильтров
//   const [selectedYears, setSelectedYears] = useState<number[]>([]);
//   const [selectedObjects, setSelectedObjects] = useState<string[]>([]);
//   const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(true);
//
//   // Извлекаем уникальные годы и объекты из данных
//   const allYears = useMemo(() => {
//     const years = wellData
//       .map((well) => {
//         try {
//           const [month, day, yearStr] = well["Дата"].split("/").map(Number);
//           const year = yearStr < 100 ? 2000 + yearStr : yearStr;
//           return year;
//         } catch {
//           return null;
//         }
//       })
//       .filter((year) => year !== null) as number[];
//     return Array.from(new Set(years)).sort((a, b) => b - a);
//   }, [wellData]);
//
//   const allObjects = useMemo(() => {
//     const objects = wellData
//       .map((well) => well["Объект"] || "Не указан")
//       .filter((obj) => obj && obj.trim() !== "");
//     return Array.from(new Set(objects)).sort();
//   }, [wellData]);
//
//   // Применяем фильтры
//   const filteredData = useMemo(() => {
//     return wellData.filter((well) => {
//       // Фильтр по году
//       if (selectedYears.length > 0) {
//         try {
//           const [month, day, yearStr] = well["Дата"].split("/").map(Number);
//           const year = yearStr < 100 ? 2000 + yearStr : yearStr;
//           if (!selectedYears.includes(year)) {
//             return false;
//           }
//         } catch {
//           return false;
//         }
//       }
//
//       // Фильтр по объекту
//       if (selectedObjects.length > 0) {
//         const object = well["Объект"] || "Не указан";
//         if (!selectedObjects.includes(object)) {
//           return false;
//         }
//       }
//
//       return true;
//     });
//   }, [wellData, selectedYears, selectedObjects]);
//
//   // Агрегируем отфильтрованные данные
//   const filteredAggregatedData = useMemo(() => {
//     const { processFailureData } = require("../lib/data/data-processor");
//     return processFailureData(filteredData);
//   }, [filteredData]);
//
//   // Инициализируем фильтры при первом рендере
//   useEffect(() => {
//     if (allYears.length > 0 && selectedYears.length === 0) {
//       setSelectedYears([...allYears]);
//     }
//     if (allObjects.length > 0 && selectedObjects.length === 0) {
//       setSelectedObjects([...allObjects]);
//     }
//   }, [allYears, allObjects]);
//
//   // Обработчики фильтров
//   const handleYearChange = (year: number) => {
//     if (selectedYears.includes(year)) {
//       setSelectedYears(selectedYears.filter((y) => y !== year));
//     } else {
//       setSelectedYears([...selectedYears, year]);
//     }
//   };
//
//   const handleObjectChange = (object: string) => {
//     if (selectedObjects.includes(object)) {
//       setSelectedObjects(selectedObjects.filter((o) => o !== object));
//     } else {
//       setSelectedObjects([...selectedObjects, object]);
//     }
//   };
//
//   const selectAllYears = () => {
//     setSelectedYears([...allYears]);
//   };
//
//   const clearAllYears = () => {
//     setSelectedYears([]);
//   };
//
//   const selectAllObjects = () => {
//     setSelectedObjects([...allObjects]);
//   };
//
//   const clearAllObjects = () => {
//     setSelectedObjects([]);
//   };
//
//   // Цвета для графиков
//   const COLORS = [
//     "#0088FE",
//     "#00C49F",
//     "#FFBB28",
//     "#FF8042",
//     "#8884D8",
//     "#82ca9d",
//     "#ffc658",
//     "#8dd1e1",
//   ];
//
//   // Функция для обрезки текста
//   const truncateText = (text: string, length: number = 100) => {
//     if (!text) return "";
//     return text.length > length ? text.substring(0, length) + "..." : text;
//   };
//
//   // Функция для сортировки данных по убыванию для bar charts
//   const sortByCountDesc = (data: Array<{ name: string; count: number }>) => {
//     if (!data || !Array.isArray(data)) return [];
//     return [...data]
//       .filter((item) => item && typeof item.count === "number")
//       .sort((a, b) => b.count - a.count);
//   };
//
//   // Используем отфильтрованные данные
//   const safeByCharacter = filteredAggregatedData?.byCharacter || [];
//   const safeByCause = filteredAggregatedData?.byCause || [];
//   const safeByBrand = filteredAggregatedData?.byBrand || [];
//   const safeByMonth = filteredAggregatedData?.byMonth || [];
//
//   console.log("Character data:", safeByCharacter);
//   console.log("Cause data:", safeByCause);
//   console.log("Brand data:", safeByBrand);
//   console.log("Month data:", safeByMonth);
//
//   // Сортируем данные для графиков
//   const sortedByCharacter = sortByCountDesc(safeByCharacter);
//   const sortedByCause = sortByCountDesc(safeByCause);
//   const sortedByBrand = sortByCountDesc(safeByBrand);
//
//   // Функция для форматирования имени
//   const formatName = (name: string, maxLength: number = 30) => {
//     if (!name) return "Не указано";
//     if (name.length > maxLength) {
//       return name.substring(0, maxLength) + "...";
//     }
//     return name;
//   };
//
//   // Подготавливаем данные для графиков с форматированием
//   const prepareChartData = (
//     data: Array<{ name: string; count: number }>,
//     limit: number = 10,
//   ) => {
//     return data.slice(0, limit).map((item) => ({
//       ...item,
//       displayName: formatName(item.name, 25),
//     }));
//   };
//
//   const characterData = prepareChartData(sortedByCharacter, 8);
//   const causeData = prepareChartData(sortedByCause, 10);
//   const brandData = prepareChartData(sortedByBrand, 999);
//
//   // Проверяем, есть ли данные для отображения
//   const hasCharacterData = characterData.length > 0;
//   const hasCauseData = causeData.length > 0;
//   const hasBrandData = brandData.length > 0;
//   const hasMonthData = safeByMonth.length > 0;
//
//   return (
//     <div className="flex flex-col lg:flex-row gap-4">
//       {/* Панель фильтров */}
//       <div
//         className={`lg:w-64 ${isFilterPanelOpen ? "block" : "hidden lg:block"}`}
//       >
//         <div className="bg-white p-4 rounded-lg shadow sticky top-4">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="font-semibold text-lg">Фильтры</h3>
//             <button
//               onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
//               className="lg:hidden text-gray-500 hover:text-gray-700"
//             >
//               {isFilterPanelOpen ? "✕" : "☰"}
//             </button>
//           </div>
//
//           {/* Фильтр по годам */}
//           <div className="mb-6">
//             <div className="flex justify-between items-center mb-2">
//               <h4 className="font-medium text-sm text-gray-700">Годы</h4>
//               <div className="flex gap-1">
//                 <button
//                   onClick={selectAllYears}
//                   className="text-xs text-blue-600 hover:text-blue-800"
//                 >
//                   Все
//                 </button>
//                 <span className="text-gray-300">|</span>
//                 <button
//                   onClick={clearAllYears}
//                   className="text-xs text-red-600 hover:text-red-800"
//                 >
//                   Сбросить
//                 </button>
//               </div>
//             </div>
//             <div className="space-y-1 max-h-48 overflow-y-auto pr-2">
//               {allYears.map((year) => (
//                 <label key={year} className="flex items-center cursor-pointer">
//                   <input
//                     type="checkbox"
//                     checked={selectedYears.includes(year)}
//                     onChange={() => handleYearChange(year)}
//                     className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
//                   />
//                   <span className="ml-2 text-sm">{year}</span>
//                   <span className="ml-auto text-xs text-gray-500">
//                     (
//                     {
//                       wellData.filter((w) => {
//                         try {
//                           const [m, d, y] = w["Дата"].split("/").map(Number);
//                           const yr = y < 100 ? 2000 + y : y;
//                           return yr === year;
//                         } catch {
//                           return false;
//                         }
//                       }).length
//                     }
//                     )
//                   </span>
//                 </label>
//               ))}
//             </div>
//           </div>
//
//           {/* Фильтр по объектам */}
//           <div className="mb-6">
//             <div className="flex justify-between items-center mb-2">
//               <h4 className="font-medium text-sm text-gray-700">Объекты</h4>
//               <div className="flex gap-1">
//                 <button
//                   onClick={selectAllObjects}
//                   className="text-xs text-blue-600 hover:text-blue-800"
//                 >
//                   Все
//                 </button>
//                 <span className="text-gray-300">|</span>
//                 <button
//                   onClick={clearAllObjects}
//                   className="text-xs text-red-600 hover:text-red-800"
//                 >
//                   Сбросить
//                 </button>
//               </div>
//             </div>
//             <div className="space-y-1 max-h-64 overflow-y-auto pr-2">
//               {allObjects.map((object) => (
//                 <label
//                   key={object}
//                   className="flex items-center cursor-pointer"
//                 >
//                   <input
//                     type="checkbox"
//                     checked={selectedObjects.includes(object)}
//                     onChange={() => handleObjectChange(object)}
//                     className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
//                   />
//                   <span className="ml-2 text-sm truncate" title={object}>
//                     {formatName(object, 20)}
//                   </span>
//                   <span className="ml-auto text-xs text-gray-500">
//                     (
//                     {
//                       wellData.filter(
//                         (w) => (w["Объект"] || "Не указан") === object,
//                       ).length
//                     }
//                     )
//                   </span>
//                 </label>
//               ))}
//             </div>
//           </div>
//
//           {/* Статистика фильтров */}
//           <div className="mt-6 pt-4 border-t">
//             <h4 className="font-medium text-sm text-gray-700 mb-2">
//               Активные фильтры
//             </h4>
//             <div className="space-y-2">
//               {selectedYears.length > 0 && (
//                 <div className="text-sm">
//                   <span className="text-gray-600">Годы: </span>
//                   <span className="font-medium">
//                     {selectedYears.length === allYears.length
//                       ? "Все"
//                       : `${selectedYears.length} из ${allYears.length}`}
//                   </span>
//                 </div>
//               )}
//               {selectedObjects.length > 0 && (
//                 <div className="text-sm">
//                   <span className="text-gray-600">Объекты: </span>
//                   <span className="font-medium">
//                     {selectedObjects.length === allObjects.length
//                       ? "Все"
//                       : `${selectedObjects.length} из ${allObjects.length}`}
//                   </span>
//                 </div>
//               )}
//               <div className="text-sm">
//                 <span className="text-gray-600">Показано записей: </span>
//                 <span className="font-medium">
//                   {filteredData.length} из {wellData.length}
//                 </span>
//               </div>
//             </div>
//           </div>
//
//           {/* Кнопка сброса всех фильтров */}
//           {(selectedYears.length !== allYears.length ||
//             selectedObjects.length !== allObjects.length) && (
//             <button
//               onClick={() => {
//                 setSelectedYears([...allYears]);
//                 setSelectedObjects([...allObjects]);
//               }}
//               className="w-full mt-4 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
//             >
//               Сбросить все фильтры
//             </button>
//           )}
//         </div>
//       </div>
//
//       {/* Основное содержимое */}
//       <div className="flex-1 space-y-4">
//         {/* Кнопка для открытия панели фильтров на мобильных */}
//         <button
//           onClick={() => setIsFilterPanelOpen(true)}
//           className="lg:hidden fixed bottom-4 right-4 z-10 px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700"
//         >
//           Фильтры
//         </button>
//
//         {/* Статистика */}
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//           <div className="bg-white p-4 rounded-lg shadow">
//             <div className="text-sm text-gray-500">Всего отказов</div>
//             <div className="text-3xl font-bold">{filteredData.length}</div>
//             <div className="text-xs text-gray-500 mt-1">
//               из {wellData.length} всего
//             </div>
//           </div>
//
//           <div className="bg-white p-4 rounded-lg shadow">
//             <div className="text-sm text-gray-500">Месторождений</div>
//             <div className="text-3xl font-bold">
//               {new Set(filteredData.map((w) => w["Месторождение"])).size}
//             </div>
//           </div>
//
//           <div className="bg-white p-4 rounded-lg shadow">
//             <div className="text-sm text-gray-500">Типов неисправностей</div>
//             <div className="text-3xl font-bold">
//               {new Set(filteredData.map((w) => w["Вид_неисправности"])).size}
//             </div>
//           </div>
//
//           <div className="bg-white p-4 rounded-lg shadow">
//             <div className="text-sm text-gray-500">Характеров</div>
//             <div className="text-3xl font-bold">
//               {
//                 new Set(filteredData.map((w) => w["Характер_неисправности"]))
//                   .size
//               }
//             </div>
//           </div>
//         </div>
//
//         {/* Основные графики */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* График 1: Отказы по месяцам */}
//           <div className="bg-white p-4 rounded-lg shadow">
//             <h3 className="font-semibold mb-4">Отказы по месяцам</h3>
//             {hasMonthData ? (
//               <ResponsiveContainer width="100%" height={300}>
//                 <LineChart
//                   data={safeByMonth}
//                   margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
//                 >
//                   <CartesianGrid strokeDasharray="3 3" />
//                   <XAxis dataKey="month" tick={{ fontSize: 12 }} />
//                   <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
//                   <Tooltip
//                     formatter={(value) => [`${value} отказов`, "Количество"]}
//                     labelStyle={{ fontWeight: "bold" }}
//                   />
//                   <Legend />
//                   <Line
//                     type="monotone"
//                     dataKey="failures"
//                     name="Количество отказов"
//                     stroke="#8884d8"
//                     strokeWidth={2}
//                     dot={{ r: 4 }}
//                     activeDot={{ r: 6 }}
//                   />
//                 </LineChart>
//               </ResponsiveContainer>
//             ) : (
//               <div className="h-[300px] flex items-center justify-center text-gray-500">
//                 Нет данных по месяцам
//               </div>
//             )}
//           </div>
//
//           {/* График 2: Характер неисправностей */}
//           <div className="bg-white p-4 rounded-lg shadow">
//             <h3 className="font-semibold mb-4">Характер неисправностей</h3>
//             {hasCharacterData ? (
//               <>
//                 <ResponsiveContainer width="100%" height={300}>
//                   <BarChart
//                     data={characterData}
//                     layout="vertical"
//                     margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
//                   >
//                     <CartesianGrid strokeDasharray="3 3" horizontal={false} />
//                     <XAxis type="number" tick={{ fontSize: 12 }} />
//                     <YAxis
//                       type="category"
//                       dataKey="displayName"
//                       width={80}
//                       tick={{ fontSize: 12 }}
//                     />
//                     <Tooltip
//                       formatter={(value) => [`${value} случаев`, "Количество"]}
//                       labelFormatter={(label, payload) => {
//                         if (payload && payload[0] && payload[0].payload) {
//                           return `Характер: ${payload[0].payload.name}`;
//                         }
//                         return label;
//                       }}
//                     />
//                     <Legend />
//                     <Bar
//                       dataKey="count"
//                       name="Количество"
//                       radius={[0, 4, 4, 0]}
//                     >
//                       {characterData.map((entry, index) => (
//                         <Cell
//                           key={`cell-${index}`}
//                           fill={COLORS[index % COLORS.length]}
//                         />
//                       ))}
//                     </Bar>
//                   </BarChart>
//                 </ResponsiveContainer>
//                 <div className="text-sm text-gray-500 mt-2">
//                   Всего: {sortedByCharacter.length} типов характера
//                 </div>
//               </>
//             ) : (
//               <div className="h-[300px] flex items-center justify-center text-gray-500">
//                 Нет данных по характеру неисправностей
//               </div>
//             )}
//           </div>
//         </div>
//
//         {/* Вторая строка графиков */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* График 3: Виды неисправностей */}
//           <div className="bg-white p-4 rounded-lg shadow">
//             <h3 className="font-semibold mb-4">Виды неисправностей (топ-10)</h3>
//             {hasCauseData ? (
//               <>
//                 <ResponsiveContainer width="100%" height={300}>
//                   <BarChart
//                     data={causeData}
//                     layout="vertical"
//                     margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
//                   >
//                     <CartesianGrid strokeDasharray="3 3" horizontal={false} />
//                     <XAxis type="number" tick={{ fontSize: 12 }} />
//                     <YAxis
//                       type="category"
//                       dataKey="displayName"
//                       width={120}
//                       tick={{ fontSize: 12 }}
//                     />
//                     <Tooltip
//                       formatter={(value) => [`${value} случаев`, "Количество"]}
//                       labelFormatter={(label, payload) => {
//                         if (payload && payload[0] && payload[0].payload) {
//                           return `Вид: ${payload[0].payload.name}`;
//                         }
//                         return label;
//                       }}
//                     />
//                     <Legend />
//                     <Bar
//                       dataKey="count"
//                       name="Количество случаев"
//                       radius={[0, 4, 4, 0]}
//                     >
//                       {causeData.map((entry, index) => (
//                         <Cell
//                           key={`cell-${index}`}
//                           fill={COLORS[(index + 2) % COLORS.length]}
//                         />
//                       ))}
//                     </Bar>
//                   </BarChart>
//                 </ResponsiveContainer>
//                 <div className="text-sm text-gray-500 mt-2">
//                   Всего: {sortedByCause.length} видов неисправностей
//                 </div>
//               </>
//             ) : (
//               <div className="h-[300px] flex items-center justify-center text-gray-500">
//                 Нет данных по видам неисправностей
//               </div>
//             )}
//           </div>
//
//           {/* График 4: Марки оборудования */}
//           <div className="bg-white p-4 rounded-lg shadow">
//             <h3 className="font-semibold mb-4">Марки оборудования (топ-8)</h3>
//             {hasBrandData ? (
//               <>
//                 <ResponsiveContainer width="100%" height={300}>
//                   <BarChart
//                     data={brandData}
//                     margin={{ top: 5, right: 30, left: 20, bottom: 50 }}
//                   >
//                     <CartesianGrid strokeDasharray="3 3" />
//                     <XAxis
//                       dataKey="displayName"
//                       angle={-45}
//                       textAnchor="end"
//                       height={80}
//                       tick={{ fontSize: 11 }}
//                     />
//                     <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
//                     <Tooltip
//                       formatter={(value) => [`${value} отказов`, "Количество"]}
//                       labelFormatter={(label, payload) => {
//                         if (payload && payload[0] && payload[0].payload) {
//                           return `Марка: ${payload[0].payload.name}`;
//                         }
//                         return label;
//                       }}
//                     />
//                     <Legend />
//                     <Bar
//                       dataKey="count"
//                       name="Количество отказов"
//                       radius={[4, 4, 0, 0]}
//                     >
//                       {brandData.map((entry, index) => (
//                         <Cell
//                           key={`cell-${index}`}
//                           fill={COLORS[(index + 4) % COLORS.length]}
//                         />
//                       ))}
//                     </Bar>
//                   </BarChart>
//                 </ResponsiveContainer>
//                 <div className="text-sm text-gray-500 mt-2">
//                   Всего: {sortedByBrand.length} марок оборудования
//                 </div>
//               </>
//             ) : (
//               <div className="h-[300px] flex items-center justify-center text-gray-500">
//                 Нет данных по маркам оборудования
//               </div>
//             )}
//           </div>
//         </div>
//
//         {/* Таблица данных */}
//         <div className="bg-white rounded-lg shadow overflow-hidden">
//           <div className="p-4 border-b">
//             <h3 className="font-semibold">
//               Исходные данные ({filteredData.length} записей)
//             </h3>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
//                     Дата
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
//                     Месторождение
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
//                     Наименование
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
//                     Характер
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
//                     Вид
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
//                     Причина
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-200">
//                 {filteredData.slice(0, 10).map((well, index) => (
//                   <tr key={index} className="hover:bg-gray-50">
//                     <td className="px-4 py-3 text-sm">{well["Дата"]}</td>
//                     <td className="px-4 py-3 text-sm">
//                       {well["Месторождение"]}
//                     </td>
//                     <td className="px-4 py-3 text-sm">
//                       <div className="max-w-xs truncate">
//                         {well["Наименование"]}
//                       </div>
//                     </td>
//                     <td className="px-4 py-3 text-sm">
//                       <span
//                         className={`px-2 py-1 text-xs rounded-full ${
//                           well["Характер_неисправности"] === "Механический"
//                             ? "bg-red-100 text-red-800"
//                             : well["Характер_неисправности"] === "Электрический"
//                               ? "bg-blue-100 text-blue-800"
//                               : well["Характер_неисправности"] ===
//                                   "Технологический"
//                                 ? "bg-green-100 text-green-800"
//                                 : "bg-gray-100 text-gray-800"
//                         }`}
//                       >
//                         {well["Характер_неисправности"] || "Не указано"}
//                       </span>
//                     </td>
//                     <td className="px-4 py-3 text-sm">
//                       <div className="max-w-xs truncate">
//                         {truncateText(well["Вид_неисправности"])}
//                       </div>
//                     </td>
//                     <td className="px-4 py-3 text-sm">
//                       <div className="max-w-xs truncate">
//                         {truncateText(well["Вероятная_причина"])}
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//             {filteredData.length > 10 && (
//               <div className="p-4 text-center text-sm text-gray-500">
//                 Показано 10 из {filteredData.length} записей
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };
//
// export default Dashboard;

import {
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { AggregatedData } from "../lib/data/data-processor";
import { WellData } from "../lib/data/types";

interface DashboardProps {
  wellData: WellData[];
  aggregatedData: AggregatedData;
}

const Dashboard = ({ wellData, aggregatedData }: DashboardProps) => {
  console.log("well data: ", wellData);
  console.log("aggregated data: ", aggregatedData);

  // Используем хук для фильтрации

  // Цвета для графиков
  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8884D8",
    "#82ca9d",
    "#ffc658",
    "#8dd1e1",
  ];

  // Функция для обрезки текста
  const truncateText = (text: string, length: number = 100) => {
    if (!text) return "";
    return text.length > length ? text.substring(0, length) + "..." : text;
  };

  // Функция для сортировки данных по убыванию для bar charts
  const sortByCountDesc = (data: Array<{ name: string; count: number }>) => {
    if (!data || !Array.isArray(data)) return [];
    return [...data]
      .filter((item) => item && typeof item.count === "number")
      .sort((a, b) => b.count - a.count);
  };

  // Проверяем наличие данных и добавляем дефолтные значения
  const safeByCharacter = aggregatedData?.byCharacter || [];
  const safeByCause = aggregatedData?.byType || [];
  const safeByBrand = aggregatedData?.byBrand || [];
  const safeByMonth = aggregatedData?.byMonth || [];

  console.log("Character data:", safeByCharacter);
  console.log("Cause data:", safeByCause);
  console.log("Brand data:", safeByBrand);
  console.log("Month data:", safeByMonth);

  // Сортируем данные для графиков
  const sortedByCharacter = sortByCountDesc(safeByCharacter);
  const sortedByCause = sortByCountDesc(safeByCause);
  const sortedByBrand = sortByCountDesc(safeByBrand);

  // Функция для форматирования имени (убираем слишком длинные строки)
  const formatName = (name: string, maxLength: number = 30) => {
    if (!name) return "Не указано";
    if (name.length > maxLength) {
      return name.substring(0, maxLength) + "...";
    }
    return name;
  };

  // Подготавливаем данные для графиков с форматированием
  const prepareChartData = (
    data: Array<{ name: string; count: number }>,
    limit: number = 10,
  ) => {
    return data.slice(0, limit).map((item) => ({
      ...item,
      displayName: formatName(item.name, 25),
    }));
  };

  const characterData = prepareChartData(sortedByCharacter, 8);
  const causeData = prepareChartData(sortedByCause, 10);
  const brandData = prepareChartData(sortedByBrand, 999);

  // Проверяем, есть ли данные для отображения
  const hasCharacterData = characterData.length > 0;
  const hasCauseData = causeData.length > 0;
  const hasBrandData = brandData.length > 0;
  const hasMonthData = safeByMonth.length > 0;

  return (
    <div className="space-y-4">
      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-500">Всего отказов</div>
          <div className="text-3xl font-bold">{wellData.length}</div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-500">Месторождений</div>
          <div className="text-3xl font-bold">
            {new Set(wellData.map((w) => w["Месторождение"])).size}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-500">Типов неисправностей</div>
          <div className="text-3xl font-bold">
            {new Set(wellData.map((w) => w["Вид_неисправности"])).size}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-500">Характеров</div>
          <div className="text-3xl font-bold">
            {new Set(wellData.map((w) => w["Характер_неисправности"])).size}
          </div>
        </div>
      </div>

      {/* Основные графики */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Отказы по месяцам</h3>
          {hasMonthData ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={safeByMonth}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  formatter={(value) => [`${value} отказов`, "Количество"]}
                  labelStyle={{ fontWeight: "bold" }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="failures"
                  name="Количество отказов"
                  stroke="#8884d8"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              Нет данных по месяцам
            </div>
          )}
        </div>

        {/* График 2: Характер неисправностей (горизонтальный бар чарт) */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Характер неисправностей</h3>
          {hasCharacterData ? (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={characterData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="displayName"
                    width={80}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} случаев`, "Количество"]}
                    labelFormatter={(label, payload) => {
                      if (payload && payload[0] && payload[0].payload) {
                        return `Характер: ${payload[0].payload.name}`;
                      }
                      return label;
                    }}
                  />
                  <Legend />
                  <Bar dataKey="count" name="Количество" radius={[0, 4, 4, 0]}>
                    {characterData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="text-sm text-gray-500 mt-2">
                Всего: {sortedByCharacter.length} типов характера
              </div>
            </>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              Нет данных по характеру неисправностей
            </div>
          )}
        </div>
      </div>

      {/* Вторая строка графиков */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* График 3: Виды неисправностей (горизонтальный бар чарт) */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Виды неисправностей (топ-10)</h3>
          {hasCauseData ? (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={causeData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="displayName"
                    width={120}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} случаев`, "Количество"]}
                    labelFormatter={(label, payload) => {
                      if (payload && payload[0] && payload[0].payload) {
                        return `Вид: ${payload[0].payload.name}`;
                      }
                      return label;
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="count"
                    name="Количество случаев"
                    radius={[0, 4, 4, 0]}
                  >
                    {causeData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[(index + 2) % COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="text-sm text-gray-500 mt-2">
                Всего: {sortedByCause.length} видов неисправностей
              </div>
            </>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              Нет данных по видам неисправностей
            </div>
          )}
        </div>

        {/* График 4: Марки оборудования (вертикальный бар чарт) */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Марки оборудования (топ-8)</h3>
          {hasBrandData ? (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={brandData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 50 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="displayName"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip
                    formatter={(value) => [`${value} отказов`, "Количество"]}
                    labelFormatter={(label, payload) => {
                      if (payload && payload[0] && payload[0].payload) {
                        return `Марка: ${payload[0].payload.name}`;
                      }
                      return label;
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="count"
                    name="Количество отказов"
                    radius={[4, 4, 0, 0]}
                  >
                    {brandData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[(index + 4) % COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="text-sm text-gray-500 mt-2">
                Всего: {sortedByBrand.length} марок оборудования
              </div>
            </>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              Нет данных по маркам оборудования
            </div>
          )}
        </div>
      </div>

      {/* Таблица данных */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="font-semibold">
            Исходные данные ({wellData.length} записей)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                  Дата
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                  Месторождение
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                  Наименование
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                  Характер
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                  Вид
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                  Причина
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {wellData.slice(0, 10).map((well, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{well["Дата"]}</td>
                  <td className="px-4 py-3 text-sm">{well["Месторождение"]}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="max-w-xs truncate">
                      {well["Наименование"]}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        well["Характер_неисправности"] === "Механический"
                          ? "bg-red-100 text-red-800"
                          : well["Характер_неисправности"] === "Электрический"
                            ? "bg-blue-100 text-blue-800"
                            : well["Характер_неисправности"] ===
                                "Технологический"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {well["Характер_неисправности"] || "Не указано"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="max-w-xs truncate">
                      {truncateText(well["Вид_неисправности"])}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="max-w-xs truncate">
                      {truncateText(well["Вероятная_причина"])}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {wellData.length > 10 && (
            <div className="p-4 text-center text-sm text-gray-500">
              Показано 10 из {wellData.length} записей
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
