import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CacheService } from './cache.service';

describe('CacheService', () => {
  let service: CacheService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CacheService],
    });
    service = TestBed.inject(CacheService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('set and get', () => {
    it('should store and retrieve data', () => {
      const testData = { id: 1, name: 'test' };
      service.set('test-key', testData);

      const result = service.get('test-key');
      expect(result).toEqual(testData);
    });

    it('should return null for non-existent key', () => {
      const result = service.get('non-existent');
      expect(result).toBeNull();
    });

    it('should store different types of data', () => {
      service.set('string-key', 'test string');
      service.set('number-key', 123);
      service.set('array-key', [1, 2, 3]);
      service.set('object-key', { test: true });

      expect(service.get('string-key')).toBe('test string');
      expect(service.get('number-key')).toBe(123);
      expect(service.get('array-key')).toEqual([1, 2, 3]);
      expect(service.get('object-key')).toEqual({ test: true });
    });

    it('should use custom TTL when provided', () => {
      const testData = { id: 1 };
      const customTTL = 1000;
      service.set('test-key', testData, customTTL);

      const result = service.get('test-key');
      expect(result).toEqual(testData);
    });
  });

  describe('TTL expiration', () => {
    it('should expire data after TTL', (done) => {
      const testData = { id: 1 };
      const shortTTL = 10;
      service.set('test-key', testData, shortTTL);

      expect(service.get('test-key')).toEqual(testData);

      setTimeout(() => {
        const result = service.get('test-key');
        expect(result).toBeNull();
        done();
      }, 20);
    });

    it('should use default TTL when not specified', () => {
      const testData = { id: 1 };
      service.set('test-key', testData);

      const result = service.get('test-key');
      expect(result).toEqual(testData);
    });
  });

  describe('getAsObservable', () => {
    it('should return cached data as observable', (done) => {
      const testData = { id: 1, name: 'test' };
      service.set('test-key', testData);

      service.getAsObservable('test-key').subscribe((result) => {
        expect(result).toEqual(testData);
        done();
      });
    });

    it('should return null as observable for non-existent key', (done) => {
      service.getAsObservable('non-existent').subscribe((result) => {
        expect(result).toBeNull();
        done();
      });
    });
  });

  describe('cacheAndShare', () => {
    it('should cache and share observable data', (done) => {
      const testData = { id: 1, name: 'test' };
      const dataObservable = of(testData);

      service.cacheAndShare('test-key', dataObservable).subscribe((result) => {
        expect(result).toEqual(testData);

        const cachedData = service.get('test-key');
        expect(cachedData).toEqual(testData);
        done();
      });
    });

    it('should use custom TTL in cacheAndShare', (done) => {
      const testData = { id: 1 };
      const dataObservable = of(testData);
      const customTTL = 5000;

      service
        .cacheAndShare('test-key', dataObservable, customTTL)
        .subscribe((result) => {
          expect(result).toEqual(testData);

          const cachedData = service.get('test-key');
          expect(cachedData).toEqual(testData);
          done();
        });
    });
  });

  describe('delete', () => {
    it('should delete specific key', () => {
      service.set('key1', 'data1');
      service.set('key2', 'data2');

      const deleted = service.delete('key1');
      expect(deleted).toBe(true);
      expect(service.get('key1')).toBeNull();
      expect(service.get('key2')).toBe('data2');
    });

    it('should return false when deleting non-existent key', () => {
      const deleted = service.delete('non-existent');
      expect(deleted).toBe(false);
    });
  });

  describe('clear', () => {
    it('should clear all cached data', () => {
      service.set('key1', 'data1');
      service.set('key2', 'data2');
      service.set('key3', 'data3');

      expect(service.size()).toBe(3);

      service.clear();

      expect(service.size()).toBe(0);
      expect(service.get('key1')).toBeNull();
      expect(service.get('key2')).toBeNull();
      expect(service.get('key3')).toBeNull();
    });
  });

  describe('cleanup', () => {
    it('should remove expired entries', (done) => {
      const shortTTL = 10; // 10ms
      service.set('expired-key', 'expired data', shortTTL);
      service.set('valid-key', 'valid data', 10000); // 10 seconds

      expect(service.size()).toBe(2);

      setTimeout(() => {
        service.cleanup();
        expect(service.size()).toBe(1);
        expect(service.get('expired-key')).toBeNull();
        expect(service.get('valid-key')).toBe('valid data');
        done();
      }, 20);
    });
  });

  describe('size', () => {
    it('should return correct cache size', () => {
      expect(service.size()).toBe(0);

      service.set('key1', 'data1');
      expect(service.size()).toBe(1);

      service.set('key2', 'data2');
      expect(service.size()).toBe(2);

      service.delete('key1');
      expect(service.size()).toBe(1);
    });
  });

  describe('has', () => {
    it('should return true for existing keys', () => {
      service.set('test-key', 'test data');
      expect(service.has('test-key')).toBe(true);
    });

    it('should return false for non-existing keys', () => {
      expect(service.has('non-existent')).toBe(false);
    });

    it('should return false for expired keys', (done) => {
      const shortTTL = 10; // 10ms
      service.set('expired-key', 'data', shortTTL);

      expect(service.has('expired-key')).toBe(true);

      setTimeout(() => {
        expect(service.has('expired-key')).toBe(false);
        done();
      }, 20);
    });
  });

  describe('edge cases', () => {
    it('should handle null and undefined values', () => {
      service.set('null-key', null);
      service.set('undefined-key', undefined);

      expect(service.get('null-key')).toBeNull();
      expect(service.get('undefined-key')).toBeUndefined();
    });

    it('should handle empty string keys', () => {
      service.set('', 'empty key data');
      expect(service.get('')).toBe('empty key data');
    });

    it('should handle very large TTL values', () => {
      const largeTTL = Number.MAX_SAFE_INTEGER;
      const testData = { id: 1 };
      service.set('large-ttl-key', testData, largeTTL);

      expect(service.get('large-ttl-key')).toEqual(testData);
    });

    it('should handle zero TTL', () => {
      const testData = { id: 1 };
      service.set('zero-ttl-key', testData, 0);

      // With zero TTL, data should be immediately expired
      expect(service.get('zero-ttl-key')).toBeNull();
    });
  });

  describe('concurrent operations', () => {
    it('should handle multiple simultaneous operations', () => {
      // Set multiple values
      for (let i = 0; i < 10; i++) {
        service.set(`key${i}`, `data${i}`);
      }

      expect(service.size()).toBe(10);

      // Get multiple values
      for (let i = 0; i < 10; i++) {
        expect(service.get(`key${i}`)).toBe(`data${i}`);
      }

      // Delete some values
      for (let i = 0; i < 5; i++) {
        service.delete(`key${i}`);
      }

      expect(service.size()).toBe(5);

      // Verify remaining values
      for (let i = 5; i < 10; i++) {
        expect(service.get(`key${i}`)).toBe(`data${i}`);
      }
    });
  });
});
