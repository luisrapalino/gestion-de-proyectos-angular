import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { PLATFORM_ID } from '@angular/core';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let router: jasmine.SpyObj<Router>;
  let mockLocalStorage: { [key: string]: string } = {};

  beforeEach(() => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    spyOn(localStorage, 'getItem').and.callFake(
      (key: string) => mockLocalStorage[key] || null
    );
    spyOn(localStorage, 'setItem').and.callFake(
      (key: string, value: string) => {
        mockLocalStorage[key] = value;
      }
    );
    spyOn(localStorage, 'removeItem').and.callFake((key: string) => {
      delete mockLocalStorage[key];
    });

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: Router, useValue: routerSpy },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    service = TestBed.inject(AuthService);
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    mockLocalStorage = {};
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should return true and set authentication state when valid credentials are provided', () => {
      const result = service.login('testuser', 'password');

      expect(result).toBe(true);
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'authToken',
        jasmine.any(String)
      );
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'user',
        jasmine.any(String)
      );
    });

    it('should return false when username is empty', () => {
      const result = service.login('', 'password');

      expect(result).toBe(false);
      expect(localStorage.setItem).not.toHaveBeenCalled();
    });

    it('should return false when password is empty', () => {
      const result = service.login('testuser', '');

      expect(result).toBe(false);
      expect(localStorage.setItem).not.toHaveBeenCalled();
    });

    it('should return false when both credentials are empty', () => {
      const result = service.login('', '');

      expect(result).toBe(false);
      expect(localStorage.setItem).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should clear authentication data and navigate to login', () => {
      mockLocalStorage['authToken'] = 'fake-token';
      mockLocalStorage['user'] = '{"username": "test"}';

      service.logout();

      expect(localStorage.removeItem).toHaveBeenCalledWith('authToken');
      expect(localStorage.removeItem).toHaveBeenCalledWith('user');
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('isLoggedIn', () => {
    it('should return true when authToken exists', () => {
      mockLocalStorage['authToken'] = 'fake-token';

      const result = service.isLoggedIn();

      expect(result).toBe(true);
    });

    it('should return false when authToken does not exist', () => {
      const result = service.isLoggedIn();

      expect(result).toBe(false);
    });
  });

  describe('getCurrentUser', () => {
    it('should return parsed user object when user exists in localStorage', () => {
      const userData = { username: 'testuser', id: 1 };
      mockLocalStorage['user'] = JSON.stringify(userData);

      const result = service.getCurrentUser();

      expect(result).toEqual(userData);
    });

    it('should return null when user does not exist in localStorage', () => {
      const result = service.getCurrentUser();

      expect(result).toBeNull();
    });
  });

  describe('isAuthenticated$ observable', () => {
    it('should emit updated value when login is called', (done) => {
      let emissionCount = 0;

      service.isAuthenticated$.subscribe((isAuthenticated) => {
        emissionCount++;
        if (emissionCount === 1) {
          // Primera emisión: valor inicial (false)
          expect(isAuthenticated).toBe(false);
        } else if (emissionCount === 2) {
          // Segunda emisión: después del login (true)
          expect(isAuthenticated).toBe(true);
          done();
        }
      });

      // Llamar login para cambiar el estado
      service.login('testuser', 'password');
    });

    it('should emit updated value when logout is called', (done) => {
      // Primero hacer login
      service.login('testuser', 'password');

      let emissionCount = 0;

      service.isAuthenticated$.subscribe((isAuthenticated) => {
        emissionCount++;
        if (emissionCount === 1) {
          // Primera emisión: valor inicial (true después del login)
          expect(isAuthenticated).toBe(true);
        } else if (emissionCount === 2) {
          // Segunda emisión: después del logout (false)
          expect(isAuthenticated).toBe(false);
          done();
        }
      });

      // Llamar logout para cambiar el estado
      service.logout();
    });
  });
});
