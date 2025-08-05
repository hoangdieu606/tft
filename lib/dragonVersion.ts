// Cache để lưu phiên bản mới nhất
let cachedVersion: string | null = null;
let lastFetchTime: number = 0;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 giờ

/**
 * Lấy phiên bản mới nhất của Dragon API
 * @returns Promise<string> - Phiên bản mới nhất
 */
export async function getLatestDragonVersion(): Promise<string> {
  // Kiểm tra cache
  const now = Date.now();
  if (cachedVersion && (now - lastFetchTime) < CACHE_DURATION) {
    return cachedVersion;
  }

  try {
    const response = await fetch('https://ddragon.leagueoflegends.com/api/versions.json');
    if (!response.ok) {
      throw new Error('Failed to fetch Dragon API versions');
    }
    
    const versions = await response.json();
    const latestVersion = versions[0]; // Phiên bản đầu tiên là mới nhất
    
    // Cập nhật cache
    cachedVersion = latestVersion;
    lastFetchTime = now;
    
    return latestVersion;
  } catch (error) {
    console.error('Error fetching Dragon API version:', error);
    // Fallback về phiên bản cũ nếu có lỗi
    return '15.15.1';
  }
}

/**
 * Tạo URL cho Dragon API với phiên bản mới nhất
 * @param path - Đường dẫn tài nguyên (ví dụ: 'img/profileicon/1.png')
 * @returns Promise<string> - URL hoàn chỉnh
 */
export async function getDragonUrl(path: string): Promise<string> {
  const version = await getLatestDragonVersion();
  return `https://ddragon.leagueoflegends.com/cdn/${version}/${path}`;
}

/**
 * Tạo URL cho profile icon
 * @param profileIconId - ID của profile icon
 * @returns Promise<string> - URL của profile icon
 */
export async function getProfileIconUrl(profileIconId: number): Promise<string> {
  return getDragonUrl(`img/profileicon/${profileIconId}.png`);
} 