import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';

import { HttpErrorService } from './http-error.service';

describe('HttpErrorService', () => {
  let service: HttpErrorService;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    const snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);

    TestBed.configureTestingModule({
      providers: [
        HttpErrorService,
        { provide: MatSnackBar, useValue: snackBarSpy },
      ],
    });

    service = TestBed.inject(HttpErrorService);
    snackBar = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('handleError', () => {
    it('should handle client-side errors', () => {
      const clientError = new HttpErrorResponse({
        error: new ErrorEvent('Network error', {
          message: 'Connection failed',
        }),
      });

      service.handleError(clientError);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Error: Connection failed',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle 400 Bad Request error', () => {
      const error400 = new HttpErrorResponse({ status: 400 });

      service.handleError(error400);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Solicitud incorrecta',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle 401 Unauthorized error', () => {
      const error401 = new HttpErrorResponse({ status: 401 });

      service.handleError(error401);

      expect(snackBar.open).toHaveBeenCalledWith(
        'No autorizado',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle 403 Forbidden error', () => {
      const error403 = new HttpErrorResponse({ status: 403 });

      service.handleError(error403);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Acceso prohibido',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle 404 Not Found error', () => {
      const error404 = new HttpErrorResponse({ status: 404 });

      service.handleError(error404);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Recurso no encontrado',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle 500 Internal Server Error', () => {
      const error500 = new HttpErrorResponse({ status: 500 });

      service.handleError(error500);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Error interno del servidor',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle unknown server errors', () => {
      const unknownError = new HttpErrorResponse({
        status: 503,
      });
      (unknownError as any).message = 'Service Unavailable';

      service.handleError(unknownError);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Error 503: Service Unavailable',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle errors without status', () => {
      const errorWithoutStatus = new HttpErrorResponse({});

      service.handleError(errorWithoutStatus);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Error 0: Http failure response for (unknown url): undefined undefined',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle generic errors', () => {
      const genericError = new Error('Generic error') as any;

      service.handleError(genericError);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Error: Generic error',
        'Cerrar',
        jasmine.any(Object)
      );
    });
  });

  describe('showError', () => {
    it('should show error message with correct configuration', () => {
      const errorMessage = 'Test error message';

      service.showError(errorMessage);

      expect(snackBar.open).toHaveBeenCalledWith(errorMessage, 'Cerrar', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar'],
      });
    });

    it('should show different error messages', () => {
      const errorMessage1 = 'First error';
      const errorMessage2 = 'Second error';

      service.showError(errorMessage1);
      service.showError(errorMessage2);

      expect(snackBar.open).toHaveBeenCalledTimes(2);
      expect(snackBar.open).toHaveBeenCalledWith(
        errorMessage1,
        'Cerrar',
        jasmine.any(Object)
      );
      expect(snackBar.open).toHaveBeenCalledWith(
        errorMessage2,
        'Cerrar',
        jasmine.any(Object)
      );
    });
  });

  describe('showSuccess', () => {
    it('should show success message with correct configuration', () => {
      const successMessage = 'Test success message';

      service.showSuccess(successMessage);

      expect(snackBar.open).toHaveBeenCalledWith(successMessage, 'Cerrar', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['success-snackbar'],
      });
    });

    it('should show different success messages', () => {
      const successMessage1 = 'First success';
      const successMessage2 = 'Second success';

      service.showSuccess(successMessage1);
      service.showSuccess(successMessage2);

      expect(snackBar.open).toHaveBeenCalledTimes(2);
      expect(snackBar.open).toHaveBeenCalledWith(
        successMessage1,
        'Cerrar',
        jasmine.any(Object)
      );
      expect(snackBar.open).toHaveBeenCalledWith(
        successMessage2,
        'Cerrar',
        jasmine.any(Object)
      );
    });
  });

  describe('snackbar configuration', () => {
    it('should use correct configuration for error messages', () => {
      service.showError('Test error');

      const callArgs = snackBar.open.calls.mostRecent().args;
      const config = callArgs[2];

      expect(config?.duration).toBe(5000);
      expect(config?.horizontalPosition).toBe('center');
      expect(config?.verticalPosition).toBe('top');
      expect(config?.panelClass).toEqual(['error-snackbar']);
    });

    it('should use correct configuration for success messages', () => {
      service.showSuccess('Test success');

      const callArgs = snackBar.open.calls.mostRecent().args;
      const config = callArgs[2];

      expect(config?.duration).toBe(3000);
      expect(config?.horizontalPosition).toBe('center');
      expect(config?.verticalPosition).toBe('top');
      expect(config?.panelClass).toEqual(['success-snackbar']);
    });

    it('should use correct action text for both error and success', () => {
      service.showError('Test error');
      service.showSuccess('Test success');

      expect(snackBar.open).toHaveBeenCalledWith(
        'Test error',
        'Cerrar',
        jasmine.any(Object)
      );
      expect(snackBar.open).toHaveBeenCalledWith(
        'Test success',
        'Cerrar',
        jasmine.any(Object)
      );
    });
  });

  describe('error handling edge cases', () => {
    it('should handle null error', () => {
      service.handleError(null as any);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Ha ocurrido un error inesperado',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle undefined error', () => {
      service.handleError(undefined as any);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Ha ocurrido un error inesperado',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle error with empty message', () => {
      const errorWithEmptyMessage = new HttpErrorResponse({
        error: new ErrorEvent('Network error', { message: '' }),
      });

      service.handleError(errorWithEmptyMessage);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Error: ',
        'Cerrar',
        jasmine.any(Object)
      );
    });

    it('should handle error with very long message', () => {
      const longMessage = 'A'.repeat(1000);
      const errorWithLongMessage = new HttpErrorResponse({
        error: new ErrorEvent('Network error', { message: longMessage }),
      });

      service.handleError(errorWithLongMessage);

      expect(snackBar.open).toHaveBeenCalledWith(
        `Error: ${longMessage}`,
        'Cerrar',
        jasmine.any(Object)
      );
    });
  });
});
