import { useState, useMemo } from 'react';
import { Search, Grid3x3, RotateCcw, ChevronDown, X, Film, Layout } from 'lucide-react';
import { PhotoData } from '../App';
import { motion, AnimatePresence } from 'motion/react';

interface PhotoGalleryProps {
  excelData: PhotoData[];
  imageFiles: { [key: string]: string };
  onReset: () => void;
  onSwitchView: () => void;
}

export function PhotoGallery({ excelData, imageFiles, onReset, onSwitchView }: PhotoGalleryProps) {
  const [viewMode, setViewMode] = useState<'polaroid' | 'grid' | 'minimal'>('polaroid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedField, setSelectedField] = useState<string>('all');
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoData | null>(null);

  // 获取所有可用的字段
  const fields = useMemo(() => {
    if (excelData.length === 0) return [];
    return Object.keys(excelData[0]);
  }, [excelData]);

  // 过滤数据
  const filteredData = useMemo(() => {
    return excelData.filter((item) => {
      if (!searchTerm) return true;
      
      if (selectedField === 'all') {
        return Object.values(item).some(value => 
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        );
      } else {
        return String(item[selectedField] || '').toLowerCase().includes(searchTerm.toLowerCase());
      }
    });
  }, [excelData, searchTerm, selectedField]);

  // 统计信息
  const stats = useMemo(() => {
    return {
      total: excelData.length,
      withImages: excelData.filter(item => {
        const photoNumber = item['照片编号'] || item['photoNumber'] || item['编号'];
        return photoNumber && imageFiles[String(photoNumber)];
      }).length,
      filtered: filteredData.length
    };
  }, [excelData, imageFiles, filteredData]);

  return (
    <div className="min-h-screen bg-black">
      {/* 顶部导航 */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 py-6 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <div className="w-3 h-3 bg-white rounded-full" />
            <h1 className="text-white tracking-[0.3em] uppercase text-sm sm:text-base">Macao Wall's Unwritten Diaries</h1>
          </motion.div>
          
          <div className="flex items-center gap-3 sm:gap-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onSwitchView}
              className="px-4 sm:px-6 py-2 sm:py-3 border border-white text-white hover:bg-white hover:text-black transition-colors text-xs sm:text-sm tracking-widest uppercase"
            >
              实验出版物
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onReset}
              className="p-2 sm:p-3 border border-white/40 text-white hover:bg-white hover:text-black transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </nav>

      {/* 主标题区域 */}
      <div className="pt-24 sm:pt-32 pb-12 sm:pb-20 px-6 sm:px-12 max-w-7xl mx-auto border-b border-white/10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-5xl sm:text-7xl md:text-9xl text-white tracking-[0.2em] sm:tracking-[0.3em] mb-6 sm:mb-8 uppercase leading-none">
            ARCHIVE
          </h2>
          <p className="text-white/60 text-xs sm:text-sm tracking-[0.5em] uppercase max-w-2xl font-mono">
            A VISUAL INDEX OF {stats.withImages} PHOTOGRAPHS / 
            TOTAL {stats.total} ENTRIES IN COLLECTION
          </p>
        </motion.div>

        {/* 搜索和筛选区域 */}
        <div className="mt-8 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2 relative group">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-white transition-colors" />
            <input
              type="text"
              placeholder="SEARCH ARCHIVE..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 sm:py-4 bg-transparent border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-white transition-colors tracking-widest text-xs sm:text-sm uppercase"
            />
          </div>
          
          <div className="relative">
            <select
              value={selectedField}
              onChange={(e) => setSelectedField(e.target.value)}
              className="appearance-none w-full pl-4 pr-10 py-3 sm:py-4 bg-transparent border border-white/20 text-white focus:outline-none focus:border-white cursor-pointer tracking-widest text-xs sm:text-sm uppercase"
            >
              <option value="all" className="bg-black">ALL FIELDS</option>
              {fields.filter(field => !['上传时间', 'uploadTime', '时间'].includes(field)).map(field => (
                <option key={field} value={field} className="bg-black">{field}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/40 pointer-events-none" />
          </div>

          <div className="flex gap-2 border border-white/20 p-1">
            {[
              { mode: 'polaroid', icon: Film, label: 'POLAROID' },
              { mode: 'grid', icon: Grid3x3, label: 'GRID' },
              { mode: 'minimal', icon: Layout, label: 'MINIMAL' }
            ].map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode as any)}
                className={`flex-1 px-2 sm:px-3 py-2 sm:py-3 transition-all flex items-center justify-center gap-2 ${
                  viewMode === mode 
                    ? 'bg-white text-black' 
                    : 'text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-xs hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 统计条 */}
        {searchTerm && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 text-white/40 text-xs tracking-[0.3em] uppercase font-mono"
          >
            {stats.filtered} RESULTS FOUND
          </motion.div>
        )}
      </div>

      {/* 内容区域 */}
      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-12 sm:py-20">
        {filteredData.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 sm:py-32"
          >
            <div className="w-24 h-24 mx-auto mb-6 border-2 border-white/20 flex items-center justify-center">
              <Search className="w-12 h-12 text-white/20" />
            </div>
            <h3 className="text-white/60 tracking-[0.3em] uppercase text-sm mb-2">NO RESULTS</h3>
            <p className="text-white/40 text-xs tracking-widest uppercase">TRY DIFFERENT SEARCH TERMS</p>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={viewMode}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {viewMode === 'polaroid' && (
                <PolaroidView 
                  items={filteredData} 
                  imageFiles={imageFiles} 
                  onPhotoClick={setSelectedPhoto}
                />
              )}
              {viewMode === 'grid' && (
                <GridView 
                  items={filteredData} 
                  imageFiles={imageFiles} 
                  onPhotoClick={setSelectedPhoto}
                />
              )}
              {viewMode === 'minimal' && (
                <MinimalView 
                  items={filteredData} 
                  imageFiles={imageFiles} 
                  onPhotoClick={setSelectedPhoto}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* 详情弹窗 */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-black border-2 border-white max-w-5xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="border-b border-white/20 p-6 flex items-center justify-between">
                <h2 className="text-white tracking-[0.3em] uppercase text-sm">DETAILS</h2>
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="p-2 border border-white/40 hover:bg-white hover:text-black transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 sm:p-12">
                {(() => {
                  const photoNumber = selectedPhoto['照片编号'] || selectedPhoto['photoNumber'] || selectedPhoto['编号'];
                  const imageUrl = photoNumber ? imageFiles[String(photoNumber)] : null;
                  
                  return (
                    <>
                      {imageUrl && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mb-12"
                        >
                          <img
                            src={imageUrl}
                            alt={`照片 ${photoNumber}`}
                            className="w-full h-auto grayscale"
                          />
                          <div className="mt-4 text-white/40 text-xs tracking-[0.3em] uppercase font-mono">
                            No. {photoNumber}
                          </div>
                        </motion.div>
                      )}
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {Object.entries(selectedPhoto).map(([key, value], index) => (
                          <motion.div 
                            key={key}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="border-l-2 border-white/20 pl-4"
                          >
                            <div className="text-white/40 text-xs tracking-[0.3em] uppercase mb-2 font-mono">
                              {key}
                            </div>
                            <div className="text-white text-sm tracking-wider">
                              {String(value)}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// 拍立得风格视图
function PolaroidView({ items, imageFiles, onPhotoClick }: any) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 sm:gap-12">
      {items.map((item: PhotoData, index: number) => {
        const photoNumber = item['照片编号'] || item['photoNumber'] || item['编号'];
        const imageUrl = photoNumber ? imageFiles[String(photoNumber)] : null;
        const rotation = (index % 4 - 1.5) * 3; // -4.5 to 4.5 degrees

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 50, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: rotation }}
            transition={{ delay: index * 0.05, duration: 0.6 }}
            whileHover={{ 
              scale: 1.05,
              rotate: 0,
              zIndex: 10,
              transition: { duration: 0.3 }
            }}
            onClick={() => onPhotoClick(item)}
            className="cursor-pointer group"
          >
            <div className="bg-white p-4 sm:p-6 shadow-2xl">
              {imageUrl && (
                <div className="aspect-square bg-black mb-4 overflow-hidden">
                  <img
                    src={imageUrl}
                    alt={`${photoNumber}`}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                  />
                </div>
              )}
              
              <div className="font-mono">
                <div className="text-black text-2xl sm:text-3xl tracking-wider mb-2">
                  {item['作品名'] || item['作品名称'] || item['名称'] || item['title'] || item['标题'] || photoNumber}
                </div>
                <div className="space-y-1 text-xs text-black/60">
                  {Object.entries(item)
                    .filter(([key]) => !['照片编号', 'photoNumber', '编号'].includes(key))
                    .slice(0, 2)
                    .map(([key, value]) => (
                      <div key={key} className="truncate tracking-wide">
                        {String(value)}
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* 阴影效果 */}
            <div 
              className="absolute inset-0 bg-black/20 -z-10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ transform: `rotate(${rotation}deg)` }}
            />
          </motion.div>
        );
      })}
    </div>
  );
}

// 网格视图
function GridView({ items, imageFiles, onPhotoClick }: any) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-px bg-white/10">
      {items.map((item: PhotoData, index: number) => {
        const photoNumber = item['照片编号'] || item['photoNumber'] || item['编号'];
        const imageUrl = photoNumber ? imageFiles[String(photoNumber)] : null;

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.03 }}
            whileHover={{ scale: 1.05, zIndex: 10 }}
            onClick={() => onPhotoClick(item)}
            className="aspect-square bg-black cursor-pointer group relative overflow-hidden"
          >
            {imageUrl && (
              <>
                <img
                  src={imageUrl}
                  alt={`${photoNumber}`}
                  className="w-full h-full object-cover grayscale"
                />
                
                {/* 信息叠加层 */}
                <div className="absolute inset-0 bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 sm:p-6">
                  <div className="text-white text-3xl sm:text-5xl tracking-[0.3em] mb-2 sm:mb-4 font-mono">
                    {photoNumber}
                  </div>
                  {Object.entries(item)
                    .filter(([key]) => !['照片编号', 'photoNumber', '编号'].includes(key))
                    .slice(0, 2)
                    .map(([key, value]) => (
                      <div key={key} className="text-white/60 text-xs tracking-widest uppercase text-center truncate w-full">
                        {String(value)}
                      </div>
                    ))}
                </div>
              </>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

// 极简视图
function MinimalView({ items, imageFiles, onPhotoClick }: any) {
  return (
    <div className="space-y-px bg-white/5">
      {items.map((item: PhotoData, index: number) => {
        const photoNumber = item['照片编号'] || item['photoNumber'] || item['编号'];
        const imageUrl = photoNumber ? imageFiles[String(photoNumber)] : null;

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ x: 10 }}
            onClick={() => onPhotoClick(item)}
            className="bg-black border-l-2 border-white/0 hover:border-white transition-all cursor-pointer group"
          >
            <div className="grid grid-cols-12 gap-4 sm:gap-8 p-4 sm:p-8 items-center">
              {/* 编号 */}
              <div className="col-span-2 sm:col-span-1">
                <div className="text-white text-xl sm:text-3xl tracking-wider font-mono">
                  {photoNumber}
                </div>
              </div>

              {/* 缩略图 */}
              <div className="col-span-3 sm:col-span-2">
                {imageUrl && (
                  <div className="aspect-square overflow-hidden border border-white/20">
                    <img
                      src={imageUrl}
                      alt={`${photoNumber}`}
                      className="w-full h-full object-cover grayscale group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                )}
              </div>

              {/* 信息 */}
              <div className="col-span-7 sm:col-span-9 space-y-1 sm:space-y-2">
                {Object.entries(item)
                  .filter(([key]) => !['照片编号', 'photoNumber', '编号'].includes(key))
                  .slice(0, 3)
                  .map(([key, value]) => (
                    <div key={key} className="grid grid-cols-3 gap-2 sm:gap-4 text-xs sm:text-sm font-mono">
                      <div className="text-white/40 tracking-widest uppercase truncate">
                        {key}
                      </div>
                      <div className="col-span-2 text-white/80 tracking-wide truncate">
                        {String(value)}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}