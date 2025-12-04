import { useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { readFile } from "@tauri-apps/plugin-fs";
import * as XLSX from "xlsx";
import { WellData } from "../lib/data/types";

interface FileUploaderProps {
  onDataLoaded: (data: WellData[]) => void;
  onLoadingChange: (loading: boolean) => void;
}

const FileUploader = ({ onDataLoaded, onLoadingChange }: FileUploaderProps) => {
  const [fileName, setFileName] = useState<string>("");

  const handleFileSelect = async () => {
    try {
      onLoadingChange(true);

      // 1. Открываем диалог выбора файла ТОЛЬКО для Excel
      const selected = await open({
        filters: [
          {
            name: "Excel Files",
            extensions: ["xlsx", "xls"],
          },
        ],
        multiple: false,
        title: "Выберите Excel файл с данными",
      });

      if (selected === null || Array.isArray(selected)) {
        onLoadingChange(false);
        return;
      }

      setFileName(selected);

      // 2. Читаем файл как бинарные данные (для Excel)
      const fileData = await readFile(selected);

      // 3. Конвертируем Uint8Array в ArrayBuffer
      const arrayBuffer = fileData.buffer.slice(
        fileData.byteOffset,
        fileData.byteOffset + fileData.byteLength,
      );

      // 4. Читаем Excel файл
      const workbook = XLSX.read(arrayBuffer, { type: "array" });

      // 5. Получаем первый лист
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      // 6. Конвертируем в JSON
      const jsonData = XLSX.utils.sheet_to_json<any>(worksheet, {
        header: 1, // Получаем массив массивов
        raw: false, // Получаем строки как есть
        defval: "", // Значение по умолчанию для пустых ячеек
      });

      // 7. Проверяем, что есть данные
      if (!jsonData || jsonData.length < 2) {
        throw new Error("Файл не содержит данных или имеет неверный формат");
      }

      // 8. Извлекаем заголовки (первая строка)
      const headers = jsonData[0] as string[];

      // 9. Преобразуем данные в наш формат
      const parsedData: WellData[] = [];

      for (let i = 1; i < jsonData.length; i++) {
        const row = jsonData[i] as any[];

        // Создаем объект с данными строки
        const rowData: Record<string, any> = {};
        headers.forEach((header, index) => {
          if (header && row[index] !== undefined) {
            rowData[header] = row[index];
          }
        });

        // Преобразуем год в число
        let yearValue = 0;
        const yearInput = rowData["Год ввода в эксплуатацию"];
        if (yearInput) {
          if (typeof yearInput === "number") {
            yearValue = yearInput;
          } else if (typeof yearInput === "string") {
            yearValue = parseInt(yearInput.replace(/\D/g, "")) || 0;
          }
        }

        // Создаем объект WellData
        const well: WellData = {
          Дата: String(rowData["Дата"] || "").trim(),
          Месторождение: String(rowData["Месторождение"] || "").trim(),
          Наименование: String(rowData["Наименование"] || "").trim(),
          Инвентарный_номер: String(rowData["Инвентарный номер"] || "").trim(),
          Год_ввода: yearValue,
          Объект: String(rowData["Объект"] || "").trim(),
          Куст: String(rowData["Куст"] || "").trim(),
          Позиция: String(rowData["Позиция"] || "").trim(),
          Скважина: String(rowData["Скважина"] || "").trim(),
          Вид_неисправности: String(rowData["Вид неисправности"] || "").trim(),
          Характер_неисправности: String(
            rowData["Характер неисправности"] || "",
          ).trim(),
          Вероятная_причина: String(rowData["Вероятная причина"] || "").trim(),
          Мероприятия: String(rowData["Мероприятия"] || "").trim(),
          Номер_акта: String(rowData["№ акта об отказае НО"] || "").trim(),
        };

        // Добавляем только если есть основные поля
        if (well["Дата"] && well["Месторождение"] && well["Наименование"]) {
          parsedData.push(well);
        }
      }

      console.log(`Успешно загружено ${parsedData.length} записей из Excel`);
      console.log("Пример первой записи:", parsedData[0]);

      onDataLoaded(parsedData);
    } catch (error) {
      console.error("Ошибка загрузки Excel файла:", error);
      alert(
        `Ошибка: ${error instanceof Error ? error.message : "Неизвестная ошибка"}\n\nУбедитесь, что файл имеет правильный формат Excel (.xlsx) и содержит все необходимые колонки.`,
      );
    } finally {
      onLoadingChange(false);
    }
  };

  // Функция для предварительного просмотра шапки файла

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">
            Загрузка данных отказов АГЗУ
          </h3>
          <p className="text-sm text-gray-500">
            Загрузите Excel файл (.xlsx) с данными отказов оборудования
          </p>
        </div>

        <button
          onClick={handleFileSelect}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
        >
          Выбрать Excel файл
        </button>
      </div>

      {fileName && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
          <div className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            <p className="text-green-700">
              <span className="font-medium">Загружен файл:</span> {fileName}
            </p>
          </div>
        </div>
      )}

      <div className="mt-6">
        <details className="text-sm text-gray-600">
          <summary className="font-medium cursor-pointer">
            Требования к Excel файлу
          </summary>
          <div className="mt-2 p-3 bg-gray-50 rounded">
            <p className="mb-2 font-medium">
              Файл должен содержать следующие колонки:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              {[
                {
                  name: "Дата",
                  required: true,
                  format: "Дата (например: 6/1/23)",
                },
                { name: "Месторождение", required: true, format: "Текст" },
                {
                  name: "Наименование",
                  required: true,
                  format: "Текст (оборудования)",
                },
                {
                  name: "Инвентарный номер",
                  required: true,
                  format: "Текст/Число",
                },
                {
                  name: "Год ввода в эксплуатацию",
                  required: true,
                  format: "Число",
                },
                {
                  name: "Объект",
                  required: true,
                  format: "Текст (например: ДНС-17)",
                },
                { name: "Куст", required: true, format: "Текст/Число" },
                { name: "Позиция", required: false, format: "Текст/Число" },
                { name: "Скважина", required: true, format: "Текст/Число" },
                { name: "Вид неисправности", required: true, format: "Текст" },
                {
                  name: "Характер неисправности",
                  required: true,
                  format: "Текст (Механический/Электрический/Технологический)",
                },
                { name: "Вероятная причина", required: true, format: "Текст" },
                { name: "Мероприятия", required: true, format: "Текст" },
                {
                  name: "№ акта об отказае НО",
                  required: true,
                  format: "Текст/Число",
                },
              ].map((col, index) => (
                <div
                  key={index}
                  className={`p-2 rounded border ${col.required ? "bg-white border-gray-300" : "bg-gray-100 border-gray-200"}`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{col.name}</span>
                    {col.required && (
                      <span className="text-xs px-1 bg-red-100 text-red-800 rounded">
                        обязательно
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{col.format}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 text-xs">
              <p className="font-medium mb-1">Важные примечания:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Формат: <code>.xlsx</code> или <code>.xls</code>
                </li>
                <li>Первая строка должна содержать заголовки колонок</li>
                <li>Дата в формате д/м/гг (например: 6/1/23)</li>
                <li>Все обязательные поля должны быть заполнены</li>
                <li>Поддерживается кириллица и специальные символы</li>
              </ul>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
};

export default FileUploader;
