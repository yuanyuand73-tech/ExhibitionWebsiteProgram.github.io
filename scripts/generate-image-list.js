const fs = require('fs');
const path = require('path');

// 定义图片文件夹路径
const imageDir = path.join(__dirname, '../public/photo_datas');

// 支持的图片扩展名
const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp'];

// 读取目录中的所有文件
fs.readdir(imageDir, (err, files) => {
  if (err) {
    console.error('读取目录时出错:', err);
    return;
  }

  // 过滤出图片文件
  const imageFiles = files.filter(file => {
    const ext = path.extname(file).toLowerCase();
    return imageExtensions.includes(ext);
  });

  // 生成JavaScript数组代码
  const jsCode = `export const imageList = [\n${imageFiles.map(file => `  '${file}'`).join(',\n')}\n];\n`;

  // 写入文件
  const outputPath = path.join(__dirname, '../src/imageList.ts');
  fs.writeFile(outputPath, jsCode, err => {
    if (err) {
      console.error('写入文件时出错:', err);
      return;
    }
    console.log(`成功生成图片列表文件: ${outputPath}`);
    console.log(`共找到 ${imageFiles.length} 个图片文件`);
  });
});