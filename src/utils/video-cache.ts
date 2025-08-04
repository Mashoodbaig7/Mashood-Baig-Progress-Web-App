import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface VideoDBSchema extends DBSchema {
  videos: {
    key: string;
    value: {
      id: string;
      title: string;
      author: string;
      views: number;
      publishedDate: string;
      duration: string;
      thumbnail?: string;
      description?: string;
      videoBlob: Blob;
      cachedAt: number;
    };
  };
  watchHistory: {
    key: string;
    value: {
      videoId: string;
      watchedAt: number;
      progress: number;
      completed: boolean;
    };
    indexes: { 'by-watchedAt': number };
  };
}

class VideoCacheManager {
  private db: IDBPDatabase<VideoDBSchema> | null = null;
  private readonly DB_NAME = 'YouTubePWADB';
  private readonly DB_VERSION = 1;

  async initDB(): Promise<void> {
    if (this.db) return;

    this.db = await openDB<VideoDBSchema>(this.DB_NAME, this.DB_VERSION, {
      upgrade(db) {
        // Create videos store
        if (!db.objectStoreNames.contains('videos')) {
          db.createObjectStore('videos', { keyPath: 'id' });
        }

        // Create watch history store
        if (!db.objectStoreNames.contains('watchHistory')) {
          const watchStore = db.createObjectStore('watchHistory', { keyPath: 'videoId' });
          watchStore.createIndex('by-watchedAt', 'watchedAt');
        }
      },
    });
  }

  async cacheVideo(videoData: {
    id: string;
    src: string;
    title: string;
    author: string;
    views: number;
    publishedDate: string;
    duration: string;
    thumbnail?: string;
    description?: string;
  }): Promise<boolean> {
    try {
      await this.initDB();
      if (!this.db) return false;

      // Check if video is already cached
      const existingVideo = await this.db.get('videos', videoData.id);
      if (existingVideo) {
        console.log('Video already cached:', videoData.title);
        return true;
      }

      // Download video blob
      const response = await fetch(videoData.src);
      if (!response.ok) {
        throw new Error('Failed to fetch video');
      }

      const videoBlob = await response.blob();

      // Store in IndexedDB
      await this.db.put('videos', {
        ...videoData,
        videoBlob,
        cachedAt: Date.now(),
      });

      console.log('Video cached successfully:', videoData.title);
      return true;
    } catch (error) {
      console.error('Error caching video:', error);
      return false;
    }
  }

  async getCachedVideo(videoId: string): Promise<string | null> {
    try {
      await this.initDB();
      if (!this.db) return null;

      const video = await this.db.get('videos', videoId);
      if (!video) return null;

      // Create blob URL
      const blobUrl = URL.createObjectURL(video.videoBlob);
      return blobUrl;
    } catch (error) {
      console.error('Error getting cached video:', error);
      return null;
    }
  }

  async addToWatchHistory(videoId: string, progress: number = 0, completed: boolean = false): Promise<void> {
    try {
      await this.initDB();
      if (!this.db) return;

      await this.db.put('watchHistory', {
        videoId,
        watchedAt: Date.now(),
        progress,
        completed,
      });
    } catch (error) {
      console.error('Error adding to watch history:', error);
    }
  }

  async getWatchHistory(): Promise<any[]> {
    try {
      await this.initDB();
      if (!this.db) return [];

      const history = await this.db.getAll('watchHistory');
      return history.sort((a, b) => b.watchedAt - a.watchedAt);
    } catch (error) {
      console.error('Error getting watch history:', error);
      return [];
    }
  }

  async getCachedVideos(): Promise<any[]> {
    try {
      await this.initDB();
      if (!this.db) return [];

      const videos = await this.db.getAll('videos');
      return videos.map(video => ({
        ...video,
        src: URL.createObjectURL(video.videoBlob), // Create blob URL for offline playback
      }));
    } catch (error) {
      console.error('Error getting cached videos:', error);
      return [];
    }
  }

  async clearCache(): Promise<void> {
    try {
      await this.initDB();
      if (!this.db) return;

      await this.db.clear('videos');
      await this.db.clear('watchHistory');
      console.log('Cache cleared successfully');
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  async getCacheSize(): Promise<{ videos: number; totalSize: string }> {
    try {
      await this.initDB();
      if (!this.db) return { videos: 0, totalSize: '0 MB' };

      const videos = await this.db.getAll('videos');
      const totalBytes = videos.reduce((sum, video) => sum + video.videoBlob.size, 0);
      const totalSize = (totalBytes / (1024 * 1024)).toFixed(2) + ' MB';

      return {
        videos: videos.length,
        totalSize,
      };
    } catch (error) {
      console.error('Error getting cache size:', error);
      return { videos: 0, totalSize: '0 MB' };
    }
  }
}

export const videoCacheManager = new VideoCacheManager();
