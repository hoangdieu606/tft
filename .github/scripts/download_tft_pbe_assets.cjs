const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const { default: PQueue } = require('p-queue');

async function getCurrentSet(filePath) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return data.trim();
  } catch (error) {
    return '0';
  }
}

async function downloadImageWithRetry(imageUrl, savePath, retries = 3, delay = 10000) {
  if (imageUrl && !imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
    imageUrl = 'https:' + imageUrl;
  }

  for (let i = 0; i < retries; i++) {
    try {
      const response = await axios.get(imageUrl, { responseType: 'stream', timeout: 120000 });
      if (response.status === 200) {
        await fs.mkdir(path.dirname(savePath), { recursive: true });
        const writer = require('fs').createWriteStream(savePath);
        response.data.pipe(writer);
        await new Promise((resolve, reject) => {
          writer.on('finish', () => {
            console.log(`Đã tải thành công: ${savePath}`);
            resolve();
          });
          writer.on('error', reject);
        });
        return true;
      } else {
        throw new Error(`Tải thất bại: ${imageUrl}, status: ${response.status}`);
      }
    } catch (error) {
      if (i === retries - 1) {
        console.error(`Lỗi khi tải ${imageUrl} sau ${retries} lần thử: ${error.message}`);
        return false;
      }
      console.log(`Thử lại tải ${imageUrl} lần ${i + 1}/${retries} sau ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

async function fetchWithRetry(url, retries = 3, delay = 10000) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await axios.get(url, { timeout: 120000 });
      return response;
    } catch (error) {
      if (i === retries - 1) throw error;
      console.log(`Thử lại ${url} lần ${i + 1}/${retries} sau ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

async function processApi(apiUrl, subDir, imageUrlGenerator) {
  const setVersion = await getCurrentSet('data/en/set');
  const outputDir = `public/assets/images/set${setVersion}/${subDir}`;
  let successCount = 0;
  let failCount = 0;

  try {
    const response = await fetchWithRetry(apiUrl);
    if (response.status !== 200) {
      console.error(`Gọi API thất bại: ${apiUrl}, status: ${response.status}`);
      return { successCount, failCount };
    }

    const dataKey = subDir === 'champions' ? 'champions' : subDir === 'traits' ? 'traits' : subDir === 'augments' ? 'augments' : 'items';
    const items = response.data[dataKey] || [];

    const images = [];
    items.forEach(item => {
      const imageUrls = imageUrlGenerator(item);
      images.push(...imageUrls.filter(urlObj => urlObj.url));
    });

    console.log(`Chuẩn bị tải ${images.length} ảnh từ ${apiUrl} vào ${outputDir}...`);
    const queue = new PQueue({ concurrency: 5 });
    await queue.addAll(
      images.map(({ url, filename }) => async () => {
        if (!url) {
          console.warn(`URL trống cho ${filename}, bỏ qua...`);
          failCount++;
          return;
        }
        const savePath = path.join(outputDir, filename);
        const success = await downloadImageWithRetry(url, savePath);
        if (success) successCount++;
        else failCount++;
      })
    );
    console.log(`Hoàn tất tải từ ${apiUrl}: ${successCount} thành công, ${failCount} thất bại`);
    return { successCount, failCount };
  } catch (error) {
    console.error(`Lỗi xử lý API ${apiUrl}: ${error.message}`);
    return { successCount, failCount };
  }
}

async function main() {
  const setVersion = await getCurrentSet('data/en/set');

  console.log(`Phát hiện setVersion: ${setVersion}. Bắt đầu tải assets...`);
  const baseDir = `public/assets/images/set${setVersion}`;
  await fs.rm(baseDir, { recursive: true, force: true }).catch(() => {});
  await fs.mkdir(baseDir, { recursive: true });

  const apiConfigs = [
    {
      url: `https://tftacademy.com/api/assets/champions?set=${setVersion}`,
      subDir: 'champions',
      imageUrlGenerator: (item) => [
        { url: `https://assets.tftacademy.com/champions/champion_icons/${item.apiName}.webp`, filename: `${item.apiName}.webp` },
        { url: `https://assets.tftacademy.com/champions/champion_abilities/${item.apiName}.webp`, filename: `ability_${item.apiName}.webp` },
      ]
    },
    {
      url: `https://tftacademy.com/api/assets/traits?set=${setVersion}`,
      subDir: 'traits',
      imageUrlGenerator: (item) => [{ url: `https://assets.tftacademy.com/traits/${item.apiName}.webp`, filename: `${item.apiName}.webp` }]
    },
    {
      url: `https://tftacademy.com/api/assets/augments?set=${setVersion}`,
      subDir: 'augments',
      imageUrlGenerator: (item) => [{ url: `https://assets.tftacademy.com/augments/${item.apiName}.webp`, filename: `${item.apiName}.webp` }]
    },
    {
      url: `https://tftacademy.com/api/assets/items?set=${setVersion}`,
      subDir: 'items',
      imageUrlGenerator: (item) => [{ url: `https://assets.tftacademy.com/items/${item.apiName}.webp`, filename: `${item.apiName}.webp` }]
    }
  ];

  const response = await fetchWithRetry(apiConfigs[0].url).catch(err => {
    console.error(`Không thể lấy dữ liệu từ API: ${err.message}`);
    return null;
  });
  if (!response || response.data.error?.status === 400) {
    console.log('Không có dữ liệu từ API, không tải ảnh');
    return;
  }

  let totalSuccess = 0;
  let totalFail = 0;
  for (const config of apiConfigs) {
    const { successCount, failCount } = await processApi(config.url, config.subDir, config.imageUrlGenerator);
    totalSuccess += successCount;
    totalFail += failCount;
  }

  console.log(`Tổng kết: ${totalSuccess} ảnh tải thành công, ${totalFail} ảnh thất bại`);

  require('fs').appendFileSync(process.env.GITHUB_ENV, `SET=${setVersion}\n`);
}

main().catch(error => {
  console.error(`Lỗi chính: ${error.message}`);
  process.exit(1);
});
