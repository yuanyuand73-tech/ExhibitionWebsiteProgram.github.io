import { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { PhotoGallery } from './components/PhotoGallery';
import { ExperimentalPublication } from './components/ExperimentalPublication';

export interface PhotoData {
  [key: string]: any;
  照片编号?: string;
}

export default function App() {
  const [excelData, setExcelData] = useState<PhotoData[]>([]);
  const [imageFiles, setImageFiles] = useState<{ [key: string]: string }>({});
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [currentView, setCurrentView] = useState<'gallery' | 'publication'>('gallery');

  const handleDataLoaded = (data: PhotoData[], images: { [key: string]: string }) => {
    setExcelData(data);
    setImageFiles(images);
    setIsDataLoaded(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {!isDataLoaded ? (
        <FileUpload onDataLoaded={handleDataLoaded} />
      ) : (
        <>
          {currentView === 'gallery' ? (
            <PhotoGallery 
              excelData={excelData} 
              imageFiles={imageFiles}
              onReset={() => setIsDataLoaded(false)}
              onSwitchView={() => setCurrentView('publication')}
            />
          ) : (
            <ExperimentalPublication
              excelData={excelData}
              imageFiles={imageFiles}
              onSwitchView={() => setCurrentView('gallery')}
            />
          )}
        </>
      )}
    </div>
  );
}