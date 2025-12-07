import { ImageOff } from 'lucide-react';
import { PhotoData } from '../App';

interface PhotoCardProps {
  data: PhotoData;
  imageFiles: { [key: string]: string };
  viewMode: 'grid' | 'list';
  onClick: () => void;
}

export function PhotoCard({ data, imageFiles, viewMode, onClick }: PhotoCardProps) {
  // 尝试获取照片编号（支持多种可能的字段名）
  const photoNumber = data['照片编号'] || data['photoNumber'] || data['编号'] || data['ID'];
  const imageUrl = photoNumber ? imageFiles[String(photoNumber)] : null;

  if (viewMode === 'grid') {
    return (
      <div
        onClick={onClick}
        className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow cursor-pointer overflow-hidden group"
      >
        <div className="aspect-square bg-slate-100 relative overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`照片 ${photoNumber}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <ImageOff className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">暂无图片</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4">
          {photoNumber && (
            <div className="text-slate-500 text-sm mb-2">编号: {photoNumber}</div>
          )}
          
          <div className="space-y-1">
            {Object.entries(data)
              .filter(([key]) => !['照片编号', 'photoNumber', '编号', 'ID'].includes(key))
              .slice(0, 3)
              .map(([key, value]) => (
                <div key={key} className="text-sm">
                  <span className="text-slate-500">{key}: </span>
                  <span className="text-slate-700">{String(value)}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    );
  }

  // List view
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow cursor-pointer overflow-hidden flex gap-4 p-4 group"
    >
      <div className="w-32 h-32 flex-shrink-0 bg-slate-100 rounded-lg overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`照片 ${photoNumber}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageOff className="w-8 h-8 text-slate-300" />
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        {photoNumber && (
          <div className="text-slate-500 mb-2">编号: {photoNumber}</div>
        )}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
          {Object.entries(data)
            .filter(([key]) => !['照片编号', 'photoNumber', '编号', 'ID'].includes(key))
            .map(([key, value]) => (
              <div key={key} className="text-sm truncate">
                <span className="text-slate-500">{key}: </span>
                <span className="text-slate-700">{String(value)}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
