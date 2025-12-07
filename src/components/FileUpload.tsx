import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileSpreadsheet, Image, CheckCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { PhotoData } from '../App';
import { imageList } from '../imageList';

interface FileUploadProps {
  onDataLoaded: (data: PhotoData[], images: { [key: string]: string }) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [excelData, setExcelData] = useState<PhotoData[]>([]);
  const [imageMap, setImageMap] = useState<{ [key: string]: string }>({});
  const [isProcessing, setIsProcessing] = useState(false);

  // 不再在组件挂载时自动加载，改为点击按钮时加载

  const loadDefaultExcelFile = async (): Promise<PhotoData[]> => {
    try {
      const response = await fetch('/photo_data.xlsx');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      const data = new Uint8Array(arrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      return XLSX.utils.sheet_to_json(worksheet) as PhotoData[];
    } catch (error) {
      console.error('加载默认Excel文件时出错:', error);
      alert('加载默认Excel文件失败，请确保文件存在');
      throw error;
    }
  };

  // 自动加载默认图片文件夹
  const loadDefaultImages = async (): Promise<{ [key: string]: string }> => {
    try {
      console.log('开始加载默认图片，图片总数:', imageList?.length || 0);
      
      // 检查imageList是否存在
      if (!imageList || !Array.isArray(imageList)) {
        console.error('imageList未定义或不是数组');
        throw new Error('imageList未定义或不是数组');
      }
      
      const imageMap: { [key: string]: string } = {};
      
      // 使用动态生成的图片列表
      for (const imageName of imageList) {
        const photoNumber = imageName.replace(/\.[^/.]+$/, '');
        const imageUrl = `/photo_datas/${imageName}`;
        imageMap[photoNumber] = imageUrl;
      }
      
      console.log('图片映射完成，映射数量:', Object.keys(imageMap).length);
      return imageMap;
    } catch (error) {
      console.error('加载默认图片时出错:', error);
      alert('加载默认图片失败，请确保图片文件夹存在');
      throw error;
    }
  };

  // 点击开始展示照片集时，加载默认的Excel和图片数据
  const handleSubmit = async () => {
    setIsProcessing(true);
    
    try {
      // 并行加载Excel和图片数据
      const [excelData, imageMap] = await Promise.all([
        loadDefaultExcelFile(),
        loadDefaultImages()
      ]);
      
      setExcelData(excelData);
      setImageMap(imageMap);
      
      // 数据加载完成后，传递给父组件
      setTimeout(() => {
        onDataLoaded(excelData, imageMap);
      }, 500);
    } catch (error) {
      console.error('加载数据时出错:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-8">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-center mb-8 text-slate-800">壁上照片集 - 数据导入</h1>
          
          <div className="space-y-6">
            {/* 仅保留开始展示照片集按钮 */}
            <button
              onClick={handleSubmit}
              disabled={isProcessing}
              className="w-full bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 disabled:cursor-not-allowed text-white py-6 px-8 rounded-xl transition-colors text-xl font-medium"
            >
              {isProcessing ? '处理中...' : '开始展示照片集'}
            </button>
          </div>
        </div>
        
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-blue-900 mb-2">使用说明：</h4>
          <ul className="text-blue-800 text-sm space-y-1 list-disc list-inside">
            <li>系统将自动读取本地"photo_data.xlsx"文件作为索引数据</li>
            <li>系统将自动读取本地"photo_datas"文件夹中的所有图片</li>
            <li>图片文件名应与Excel中的照片编号对应（如：001.jpg 对应编号 001）</li>
            <li>支持的图片格式：JPG、PNG、GIF等</li>
            <li>数据将在本地浏览器中处理，不会上传到服务器</li>
          </ul>
        </div>
      </div>
    </div>
  );
};