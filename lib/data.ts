import { cache } from 'react';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Champion, Trait, Augment, Item, Guide } from './types';

interface DataResponse<T> {
  data: T[];
  set: number;
  version?: string;
  currentSet?:number;
  revivalSet?:number;
  status?: string;
  totalGuides?: number;
  updated?: string;
}

const DataFetcher = cache(async <T>(type: string): Promise<DataResponse<T> | null> => {
  try {
    const filePath = join(process.cwd(), 'public', 'data', 'auto', `${type}.json`);
    const fileContent = readFileSync(filePath, 'utf-8');
    const data = JSON.parse(fileContent);
    
    if (data && typeof data === 'object' && Array.isArray(data.data)) {
      return data as DataResponse<T>;
    }
    
    console.error(`Invalid data structure for ${type}`);
    return null;
  } catch (error) {
    console.error(`Error reading ${type} file:`, error);
    return null;
  }
});

const getSetVersionInfo = cache(async () => {
  try {
    const filePath = join(process.cwd(), 'public', 'data', 'auto', 'champions.json');
    const fileContent = readFileSync(filePath, 'utf-8');
    const data = JSON.parse(fileContent);

    return {
      currentSet: data.set || 14,
      revivalSet: data.revivalSet || 10,
      version: data.version || 'unknown'
    };
  } catch (error) {
    console.error('Error getting set version info:', error);
    return {
      currentSet: 14,
      revivalSet: 10,
      version: 'unknown'
    };
  }
});

export { DataFetcher, getSetVersionInfo };