import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';
import { HttpErrorService } from '../../services/http-error.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;
  let errorService: jasmine.SpyObj<HttpErrorService>;

  beforeEach(async () => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['login']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    const errorServiceSpy = jasmine.createSpyObj('HttpErrorService', [
      'showSuccess',
      'showError',
    ]);

    await TestBed.configureTestingModule({
      imports: [
        LoginComponent,
        ReactiveFormsModule,
        NoopAnimationsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatCardModule,
        MatIconModule,
        MatProgressSpinnerModule,
      ],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: HttpErrorService, useValue: errorServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    errorService = TestBed.inject(
      HttpErrorService
    ) as jasmine.SpyObj<HttpErrorService>;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty form', () => {
    expect(component.loginForm.get('username')?.value).toBe('');
    expect(component.loginForm.get('password')?.value).toBe('');
  });

  it('should have required validators on username and password', () => {
    const usernameControl = component.loginForm.get('username');
    const passwordControl = component.loginForm.get('password');

    expect(usernameControl?.hasError('required')).toBeTruthy();
    expect(passwordControl?.hasError('required')).toBeTruthy();
  });

  describe('onSubmit', () => {
    it('should call authService.login with form values when form is valid', () => {
      const testUsername = 'testuser';
      const testPassword = 'password123';

      component.loginForm.patchValue({
        username: testUsername,
        password: testPassword,
      });

      authService.login.and.returnValue(true);
      router.navigate.and.returnValue(Promise.resolve(true));

      component.onSubmit();

      expect(authService.login).toHaveBeenCalledWith(
        testUsername,
        testPassword
      );
    });

    it('should show success message and navigate to projects on successful login', (done) => {
      component.loginForm.patchValue({
        username: 'testuser',
        password: 'password123',
      });

      authService.login.and.returnValue(true);
      router.navigate.and.returnValue(Promise.resolve(true));

      component.onSubmit();

      setTimeout(() => {
        expect(errorService.showSuccess).toHaveBeenCalledWith(
          '¡Inicio de sesión exitoso!'
        );
        expect(router.navigate).toHaveBeenCalledWith(['/projects']);
        done();
      }, 150);
    });

    it('should show error message on failed login', () => {
      component.loginForm.patchValue({
        username: 'testuser',
        password: 'password123',
      });

      authService.login.and.returnValue(false);

      component.onSubmit();

      expect(errorService.showError).toHaveBeenCalledWith(
        'Credenciales inválidas'
      );
    });

    it('should not call authService.login when form is invalid', () => {
      component.onSubmit();

      expect(authService.login).not.toHaveBeenCalled();
    });

    it('should mark form as touched when form is invalid', () => {
      const usernameControl = component.loginForm.get('username');
      const passwordControl = component.loginForm.get('password');

      component.onSubmit();

      expect(usernameControl?.touched).toBeTruthy();
      expect(passwordControl?.touched).toBeTruthy();
    });
  });

  describe('getErrorMessage', () => {
    it('should return required error message for empty field', () => {
      const usernameControl = component.loginForm.get('username');
      usernameControl?.markAsTouched();
      usernameControl?.setErrors({ required: true });

      const errorMessage = component.getErrorMessage('username');

      expect(errorMessage).toBe('Este campo es obligatorio');
    });

    it('should return minlength error message for short field', () => {
      const usernameControl = component.loginForm.get('username');
      usernameControl?.markAsTouched();
      usernameControl?.setErrors({
        minlength: { requiredLength: 3, actualLength: 1 },
      });

      const errorMessage = component.getErrorMessage('username');

      expect(errorMessage).toBe('Mínimo 3 caracteres');
    });

    it('should return empty string when no errors', () => {
      const usernameControl = component.loginForm.get('username');
      usernameControl?.setErrors(null);

      const errorMessage = component.getErrorMessage('username');

      expect(errorMessage).toBe('');
    });
  });

  describe('form validation', () => {
    it('should be valid with proper credentials', () => {
      component.loginForm.patchValue({
        username: 'testuser',
        password: 'password123',
      });

      expect(component.loginForm.valid).toBeTruthy();
    });

    it('should be invalid with short username', () => {
      component.loginForm.patchValue({
        username: 'ab',
        password: 'password123',
      });

      expect(component.loginForm.valid).toBeFalsy();
      expect(
        component.loginForm.get('username')?.hasError('minlength')
      ).toBeTruthy();
    });

    it('should be invalid with short password', () => {
      component.loginForm.patchValue({
        username: 'testuser',
        password: '123',
      });

      expect(component.loginForm.valid).toBeFalsy();
      expect(
        component.loginForm.get('password')?.hasError('minlength')
      ).toBeTruthy();
    });
  });
});
