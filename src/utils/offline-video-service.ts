import { videoCacheManager } from './video-cache.js';

interface VideoData {
  id: string;
  src: string;
  title: string;
  author: string;
  views: number;
  publishedDate: string;
  duration: string;
  thumbnail?: string;
  description?: string;
}

class OfflineVideoService {
  private isOnline: boolean = navigator.onLine;

  constructor() {
    // Listen for online/offline status changes
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('Application is now online');
      this.dispatchNetworkStatusChange(true);
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('Application is now offline');
      this.dispatchNetworkStatusChange(false);
    });
  }

  private dispatchNetworkStatusChange(isOnline: boolean) {
    window.dispatchEvent(new CustomEvent('network-status-change', {
      detail: { isOnline }
    }));
  }

  get isAppOnline(): boolean {
    return this.isOnline;
  }

  async getVideoSource(
    videoId: string,
    originalSrc: string,
    metadata: {
      title: string;
      author: string;
      thumbnail?: string;
      duration: string;
      views: number;
      publishedDate: string;
    }
  ): Promise<{ src: string; isOffline: boolean }> {
    // If offline, try to get cached video
    if (!this.isOnline) {
      const cachedVideoUrl = await videoCacheManager.getCachedVideo(videoId);
      if (cachedVideoUrl) {
        console.log('Playing cached video:', metadata.title);
        return { src: cachedVideoUrl, isOffline: true };
      } else {
        throw new Error('Video not available offline. Please connect to the internet.');
      }
    }

    // If online, return original source and cache video in background
    const videoData: VideoData = {
      id: videoId,
      src: originalSrc,
      title: metadata.title,
      author: metadata.author,
      views: metadata.views,
      publishedDate: metadata.publishedDate,
      duration: metadata.duration,
      thumbnail: metadata.thumbnail,
    };

    this.cacheVideoInBackground(videoData);
    return { src: originalSrc, isOffline: false };
  }

  async cacheVideo(
    videoId: string,
    src: string,
    metadata: {
      title: string;
      author: string;
      thumbnail?: string;
      duration: string;
      views: number;
      publishedDate: string;
    }
  ): Promise<void> {
    const videoData: VideoData = {
      id: videoId,
      src: src,
      title: metadata.title,
      author: metadata.author,
      views: metadata.views,
      publishedDate: metadata.publishedDate,
      duration: metadata.duration,
      thumbnail: metadata.thumbnail,
    };

    await this.cacheVideoInBackground(videoData);
  }

  private async cacheVideoInBackground(video: VideoData) {
    try {
      // Check if already cached
      const cachedVideo = await videoCacheManager.getCachedVideo(video.id);
      if (cachedVideo) {
        console.log('Video already cached:', video.title);
        return;
      }

      // Cache video in background
      console.log('Caching video in background:', video.title);
      await videoCacheManager.cacheVideo(video);
    } catch (error) {
      console.error('Error caching video:', error);
    }
  }

  async getAvailableVideos(): Promise<VideoData[]> {
    if (this.isOnline) {
      // Return all videos when online
      return this.getMockVideos();
    } else {
      // Return only cached videos when offline
      console.log('Offline mode: showing cached videos only');
      const cachedVideos = await videoCacheManager.getCachedVideos();
      return cachedVideos.map(cached => ({
        id: cached.id,
        src: cached.src, // This will be the blob URL
        title: cached.title,
        author: cached.author,
        views: cached.views,
        publishedDate: cached.publishedDate,
        duration: cached.duration,
        thumbnail: cached.thumbnail,
        description: cached.description
      }));
    }
  }

  private getMockVideos(): VideoData[] {
    return [
      {
        id: '1',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        title: 'Big Buck Bunny - Blender Open Movie',
        author: 'Blender Foundation',
        views: 1234567,
        publishedDate: '2024-01-15',
        duration: '9:56',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
        description: 'Big Buck Bunny tells the story of a giant rabbit with a heart bigger than himself.'
      },
      {
        id: '2',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        title: 'Elephants Dream - First Open Movie',
        author: 'Orange Open Movie Project',
        views: 876543,
        publishedDate: '2024-01-10',
        duration: '10:53',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
        description: 'The first project of the Orange Open Movie Project studios.'
      },
      {
        id: '3',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        title: 'For Bigger Blazes',
        author: 'Google',
        views: 456789,
        publishedDate: '2024-01-05',
        duration: '15:10',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
        description: 'Sample video for testing purposes.'
      },
      {
        id: '4',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        title: 'For Bigger Escapes',
        author: 'Google',
        views: 234567,
        publishedDate: '2024-01-01',
        duration: '15:10',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg',
        description: 'Another sample video for testing purposes.'
      },
      {
        id: '5',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        title: 'For Bigger Fun',
        author: 'Google',
        views: 345678,
        publishedDate: '2023-12-28',
        duration: '60:09',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerFun.jpg',
        description: 'Sample video showcasing fun content.'
      },
      {
        id: '6',
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        title: 'For Bigger Joyrides',
        author: 'Google',
        views: 567890,
        publishedDate: '2023-12-25',
        duration: '15:10',
        thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerJoyrides.jpg',
        description: 'Experience bigger joyrides with this sample video.'
      }
    ];
  }

  async addToWatchHistory(videoId: string, progress: number = 0) {
    await videoCacheManager.addToWatchHistory(videoId, progress);
  }

  async getWatchHistory() {
    return await videoCacheManager.getWatchHistory();
  }

  async getCacheInfo() {
    return await videoCacheManager.getCacheSize();
  }

  async clearOfflineCache() {
    await videoCacheManager.clearCache();
  }
}

export const offlineVideoService = new OfflineVideoService();
