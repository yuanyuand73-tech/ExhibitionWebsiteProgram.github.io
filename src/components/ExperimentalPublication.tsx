import { useState, useMemo } from 'react';
import { ArrowLeft, Camera, Circle } from 'lucide-react';
import { PhotoData } from '../App';
import { motion, AnimatePresence } from 'motion/react';

interface ExperimentalPublicationProps {
  excelData: PhotoData[];
  imageFiles: { [key: string]: string };
  onSwitchView: () => void;
}

// 情绪分类配置
const MOODS = [
  {
    id: 'warm',
    name: '温暖',
    nameEn: 'WARM',
    color: 'bg-orange-500',
    textColor: 'text-white',
    keywords: ['温暖', '阳光', '活力', '快乐', '明亮', '热情', '欢乐', '愉悦', '喜悦']
  },
  {
    id: 'nostalgic',
    name: '怀旧',
    nameEn: 'NOSTALGIC',
    color: 'bg-gradient-to-br from-gray-800 to-gray-600',
    textColor: 'text-white',
    keywords: ['怀旧', '回忆', '过去', '记忆', '往事', '旧时光', '复古', '岁月', '时光']
  },
  {
    id: 'calm',
    name: '冷静',
    nameEn: 'CALM',
    color: 'bg-blue-500',
    textColor: 'text-white',
    keywords: ['冷静', '平静', '宁静', '安静', '沉着', '理性', '清醒', '淡定']
  },
  {
    id: 'melancholic',
    name: '忧郁',
    nameEn: 'MELANCHOLIC',
    color: 'bg-indigo-900',
    textColor: 'text-white',
    keywords: ['忧郁', '悲伤', '孤独', '寂寞', '惆怅', '哀愁', '感伤', '忧伤']
  },
  {
    id: 'romantic',
    name: '浪漫',
    nameEn: 'ROMANTIC',
    color: 'bg-pink-400',
    textColor: 'text-white',
    keywords: ['浪漫', '爱情', '温柔', '甜蜜', '柔和', '美好', '梦幻', '唯美']
  },
  {
    id: 'mysterious',
    name: '神秘',
    nameEn: 'MYSTERIOUS',
    color: 'bg-purple-700',
    textColor: 'text-white',
    keywords: ['神秘', '未知', '深沉', '黑暗', '隐秘', '诡异', '奇幻', '魔幻']
  },
  {
    id: 'energetic',
    name: '活力',
    nameEn: 'ENERGETIC',
    color: 'bg-yellow-400',
    textColor: 'text-black',
    keywords: ['活力', '动感', '激情', '热烈', '充满活力', '有生气', '朝气', '青春']
  },
  {
    id: 'peaceful',
    name: '宁和',
    nameEn: 'PEACEFUL',
    color: 'bg-green-500',
    textColor: 'text-white',
    keywords: ['宁和', '和平', '自然', '舒适', '放松', '安宁', '祥和', '恬静']
  }
];

export function ExperimentalPublication({ excelData, imageFiles, onSwitchView }: ExperimentalPublicationProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  // 获取所有包含图片的数据
  const itemsWithImages = useMemo(() => {
    return excelData.filter(item => {
      const photoNumber = item['照片编号'] || item['photoNumber'] || item['编号'];
      return photoNumber && imageFiles[String(photoNumber)];
    });
  }, [excelData, imageFiles]);

  // 根据情绪分类作品
  const categorizedByMood = useMemo(() => {
    const result: { [key: string]: PhotoData[] } = {};
    
    MOODS.forEach(mood => {
      result[mood.id] = [];
    });
    
    // 简单的关键词匹配分类
    itemsWithImages.forEach(item => {
      let classified = false;
      const itemText = Object.values(item).join(' ').toLowerCase();
      
      for (const mood of MOODS) {
        if (mood.keywords.some(keyword => itemText.includes(keyword.toLowerCase()))) {
          result[mood.id].push(item);
          classified = true;
          break;
        }
      }
      
      // 如果没有匹配到任何情绪，随机分配一个
      if (!classified) {
        const randomMood = MOODS[Math.floor(Math.random() * MOODS.length)];
        result[randomMood.id].push(item);
      }
    });
    
    return result;
  }, [itemsWithImages]);

  // 如果选择了情绪，显示该情绪的作品集
  if (selectedMood) {
    const mood = MOODS.find(m => m.id === selectedMood);
    const items = categorizedByMood[selectedMood] || [];
    const itemsPerPage = 12;
    const totalPages = Math.ceil(items.length / itemsPerPage);
    const currentItems = items.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);

    return (
      <MoodGallery
        mood={mood!}
        items={currentItems}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onBack={() => {
          setSelectedMood(null);
          setCurrentPage(0);
        }}
        imageFiles={imageFiles}
      />
    );
  }

  // 主页 - 情绪选择
  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* 顶部导航 */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 sm:px-12 py-6 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-full flex items-center justify-center cursor-pointer"
          whileHover={{ scale: 1.1 }}
          onClick={onSwitchView}
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-black" />
        </motion.div>

        <div className="flex gap-2 sm:gap-4">
          <button className="px-4 sm:px-6 py-2 bg-orange-500 text-white rounded-full text-xs sm:text-sm tracking-wider">
            Home
          </button>
          <button className="px-4 sm:px-6 py-2 bg-green-400 text-black rounded-full text-xs sm:text-sm tracking-wider">
            Archive
          </button>
          <button className="px-4 sm:px-6 py-2 bg-blue-400 text-black rounded-full text-xs sm:text-sm tracking-wider">
            About
          </button>
        </div>
      </nav>

      {/* 主内容 */}
      <div className="min-h-screen flex flex-col items-center justify-center px-6 sm:px-12 py-20 sm:py-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 sm:mb-20"
        >
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-white tracking-tight mb-4 leading-none" style={{ fontWeight: 900 }}>
            Macao Wall's<br/>Unwritten Diaries
          </h1>
          <p className="text-white/60 text-sm sm:text-base tracking-[0.3em] uppercase">
            探索情绪 · 发现故事
          </p>
        </motion.div>

        {/* 情绪网格 */}
        <div className="w-full max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {MOODS.map((mood, index) => {
            const count = categorizedByMood[mood.id]?.length || 0;
            
            return (
              <motion.div
                key={mood.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -10 }}
                onClick={() => count > 0 && setSelectedMood(mood.id)}
                className={`${mood.color} ${mood.textColor} p-8 sm:p-12 cursor-pointer relative overflow-hidden group ${
                  count === 0 ? 'opacity-30 cursor-not-allowed' : ''
                }`}
              >
                {/* 背景装饰 */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full transform translate-x-16 -translate-y-16" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-black rounded-full transform -translate-x-12 translate-y-12" />
                </div>

                {/* 胶卷图标 */}
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                  className="absolute top-4 right-4 opacity-50"
                >
                  <Camera className="w-8 h-8" />
                </motion.div>

                <div className="relative z-10">
                  <div className="text-5xl sm:text-6xl mb-4 tracking-tight" style={{ fontWeight: 900 }}>
                    {mood.nameEn}
                  </div>
                  <div className="text-2xl sm:text-3xl mb-6 opacity-90">
                    {mood.name}
                  </div>
                  <div className="flex items-center gap-3 text-sm sm:text-base opacity-70">
                    <Circle className="w-2 h-2 fill-current" />
                    <span>{count} 作品</span>
                  </div>
                </div>

                {/* Hover 效果 */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileHover={{ scaleX: 1 }}
                  className="absolute bottom-0 left-0 right-0 h-1 bg-white origin-left"
                />
              </motion.div>
            );
          })}
        </div>

        {/* 统计信息 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 sm:mt-20 text-white/40 text-xs sm:text-sm tracking-[0.3em] uppercase text-center"
        >
          {itemsWithImages.length} 张照片 · {MOODS.filter(m => categorizedByMood[m.id]?.length > 0).length} 种情绪
        </motion.div>
      </div>

      {/* 底部装饰 */}
      <div className="fixed bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    </div>
  );
}

// 情绪作品集展示页面
function MoodGallery({ 
  mood, 
  items, 
  currentPage, 
  totalPages, 
  onPageChange, 
  onBack, 
  imageFiles 
}: any) {
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoData | null>(null);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });

  // 获取第一张图片作为背景
  const backgroundImage = useMemo(() => {
    if (items.length === 0) return null;
    const firstItem = items[0];
    const photoNumber = firstItem['照片编号'] || firstItem['photoNumber'] || firstItem['编号'];
    return photoNumber ? imageFiles[String(photoNumber)] : null;
  }, [items, imageFiles]);

  return (
    <div className={`min-h-screen ${mood.color} relative overflow-hidden`}>
      {/* 背景图片 */}
      {backgroundImage && (
        <div className="absolute inset-0">
          <img
            src={backgroundImage}
            alt="background"
            className="w-full h-full object-cover opacity-20 grayscale"
          />
          <div className={`absolute inset-0 ${mood.color} opacity-80`} />
        </div>
      )}

      {/* 悬浮的胶卷图标 */}
      <motion.div
        animate={{
          x: cursorPosition.x - 50,
          y: cursorPosition.y - 50,
        }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="fixed pointer-events-none z-50 hidden sm:block"
        style={{ 
          width: '80px', 
          height: '50px',
        }}
      >
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 60'%3E%3Crect x='10' y='10' width='80' height='40' fill='%23F4C430' stroke='%23000' stroke-width='2' rx='3'/%3E%3Ctext x='50' y='35' font-family='Arial' font-size='12' fill='%23000' text-anchor='middle'%3EKODAK%3C/text%3E%3Ccircle cx='25' cy='15' r='3' fill='%23000'/%3E%3Ccircle cx='75' cy='15' r='3' fill='%23000'/%3E%3C/svg%3E"
          alt="film"
          className="w-full h-full opacity-80"
        />
      </motion.div>

      {/* 顶部导航 */}
      <nav className="relative z-10 px-6 sm:px-12 py-6 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-full flex items-center justify-center cursor-pointer"
          whileHover={{ scale: 1.1 }}
          onClick={onBack}
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-black" />
        </motion.div>

        <div className="flex gap-2 sm:gap-4">
          <button className="px-4 sm:px-6 py-2 bg-orange-500 text-white rounded-full text-xs sm:text-sm tracking-wider">
            Home
          </button>
          <button className="px-4 sm:px-6 py-2 bg-green-400 text-black rounded-full text-xs sm:text-sm tracking-wider">
            Archive
          </button>
          <button className="px-4 sm:px-6 py-2 bg-blue-400 text-black rounded-full text-xs sm:text-sm tracking-wider">
            About
          </button>
        </div>
      </nav>

      {/* 标题 */}
      <div className="relative z-10 px-6 sm:px-12 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 
            className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-none mb-4" 
            style={{ fontWeight: 900, color: mood.id === 'energetic' ? 'black' : 'white' }}
          >
            Macao Wall's<br/>Unwritten Diaries
          </h1>
          <div className="flex items-center gap-4 sm:gap-6">
            <div 
              className="text-3xl sm:text-5xl tracking-tight"
              style={{ color: mood.id === 'energetic' ? 'black' : 'white', opacity: 0.9 }}
            >
              {mood.nameEn} / {mood.name}
            </div>
            <div 
              className="text-sm sm:text-base"
              style={{ color: mood.id === 'energetic' ? 'black' : 'white', opacity: 0.6 }}
            >
              {items.length} 作品
            </div>
          </div>
        </motion.div>
      </div>

      {/* Featured Album */}
      <div 
        className="relative z-10 px-6 sm:px-12 py-8"
        onMouseMove={(e) => setCursorPosition({ x: e.clientX, y: e.clientY })}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 
            className="text-4xl sm:text-6xl mb-8 sm:mb-12 leading-tight"
            style={{ fontWeight: 900, color: mood.id === 'energetic' ? 'black' : 'white' }}
          >
            Featured<br/>Album
          </h2>

          {/* 作品网格 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {items.map((item: PhotoData, index: number) => {
              const photoNumber = item['照片编号'] || item['photoNumber'] || item['编号'];
              const imageUrl = photoNumber ? imageFiles[String(photoNumber)] : null;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.05, zIndex: 10 }}
                  onClick={() => setSelectedPhoto(item)}
                  className="cursor-pointer group relative aspect-square"
                >
                  {imageUrl && (
                    <div className="w-full h-full bg-white p-2 sm:p-3 shadow-2xl">
                      <img
                        src={imageUrl}
                        alt={`${photoNumber}`}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                      />
                    </div>
                  )}
                  
                  {/* 编号标签 */}
                  <div className="absolute -bottom-2 -right-2 bg-black text-white px-3 py-1 text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                    {photoNumber}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="mt-12 sm:mt-16 flex items-center justify-center gap-4">
              <button
                onClick={() => onPageChange(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
                className={`px-6 py-3 border-2 transition-colors ${
                  mood.id === 'energetic'
                    ? 'border-black text-black disabled:opacity-30 hover:bg-black hover:text-white'
                    : 'border-white text-white disabled:opacity-30 hover:bg-white hover:text-black'
                }`}
              >
                PREV
              </button>
              
              <div 
                className="text-sm tracking-widest"
                style={{ color: mood.id === 'energetic' ? 'black' : 'white' }}
              >
                {currentPage + 1} / {totalPages}
              </div>
              
              <button
                onClick={() => onPageChange(Math.min(totalPages - 1, currentPage + 1))}
                disabled={currentPage === totalPages - 1}
                className={`px-6 py-3 border-2 transition-colors ${
                  mood.id === 'energetic'
                    ? 'border-black text-black disabled:opacity-30 hover:bg-black hover:text-white'
                    : 'border-white text-white disabled:opacity-30 hover:bg-white hover:text-black'
                }`}
              >
                NEXT
              </button>
            </div>
          )}
        </motion.div>
      </div>

      {/* 详情弹窗 */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white max-w-5xl w-full max-h-[90vh] overflow-y-auto"
            >
              {(() => {
                const photoNumber = selectedPhoto['照片编号'] || selectedPhoto['photoNumber'] || selectedPhoto['编号'];
                const imageUrl = photoNumber ? imageFiles[String(photoNumber)] : null;

                return (
                  <>
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt={`${photoNumber}`}
                        className="w-full h-auto"
                      />
                    )}
                    
                    <div className="p-6 sm:p-12">
                      <div className="text-4xl sm:text-6xl mb-8 tracking-tight" style={{ fontWeight: 900 }}>
                        {photoNumber}
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {Object.entries(selectedPhoto).map(([key, value]) => (
                          key !== '照片编号' && key !== 'photoNumber' && key !== '编号' && (
                            <div key={key}>
                              <div className="text-sm text-gray-500 uppercase tracking-wider mb-1">
                                {key}
                              </div>
                              <div className="text-black">
                                {String(value)}
                              </div>
                            </div>
                          )
                        ))}
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}