import React, { useMemo, useState } from "react";
import "./styles.css";
import FileUploader from "./components/file-uploader";
import Dashboard from "./components/dashboard";
import { WellData } from "./lib/data/types";
import { processFailureData } from "./lib/data/data-processor";

const App: React.FC = () => {
  const [wellData, setWellData] = useState<WellData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const aggregatedData = useMemo(
    () => processFailureData(wellData),
    [wellData],
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Дашборд отказов АГЗУ
          </h1>
          <p className="text-gray-600 mt-2">
            Загрузите данные для анализа статистики отказов оборудования
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Загрузчик файлов */}
          <FileUploader
            onDataLoaded={setWellData}
            onLoadingChange={setIsLoading}
          />

          {/* Индикатор загрузки */}
          {isLoading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              <p className="mt-4 text-gray-600">Обработка данных...</p>
            </div>
          )}

          {/* Дашборд */}
          {!isLoading && (
            <Dashboard wellData={wellData} aggregatedData={aggregatedData} />
          )}

          {/* Сообщение при отсутствии данных */}
          {!isLoading && wellData.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Данные не загружены
              </h3>
              <p className="text-gray-500">
                Загрузите файл с данными скважин для начала анализа
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
