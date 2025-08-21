import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { HttpErrorService } from '../../services/http-error.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.component.html',
  styles: [
    `
      .login-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        background: var(--background-color);
        padding: var(--spacing-lg);
      }

      .login-background {
        width: 100%;
        max-width: 450px;
      }

      .login-card {
        background: var(--surface-color);
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-3);
        overflow: hidden;
        animation: slideUp 0.6s ease-out;
      }

      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(30px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .login-header {
        text-align: center;
        padding: var(--spacing-xl) var(--spacing-lg) var(--spacing-lg);
        background: var(--primary-color);
        color: white;
      }

      .login-logo {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--spacing-sm);
        margin-bottom: var(--spacing-md);
      }

      .logo-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
      }

      .login-title {
        font-size: 32px;
        font-weight: 700;
        margin: 0;
        letter-spacing: 1px;
      }

      .login-subtitle {
        font-size: 20px;
        font-weight: 500;
        margin: 0 0 var(--spacing-sm);
      }

      .login-description {
        font-size: 14px;
        margin: 0;
        opacity: 0.9;
      }

      .login-content {
        padding: var(--spacing-xl) var(--spacing-lg);
      }

      .login-form {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-lg);
      }

      .form-field {
        width: 100%;
      }

      .login-button {
        height: 48px;
        font-size: 16px;
        font-weight: 500;
        border-radius: var(--border-radius);
        transition: all 0.3s ease;
      }

      .login-button:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: var(--shadow-2);
      }

      .button-icon {
        margin-right: var(--spacing-sm);
        font-size: 20px;
        width: 20px;
        height: 20px;
        line-height: 20px;
      }

      .button-spinner {
        margin-right: var(--spacing-sm);
      }

      .button-text {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .login-footer {
        padding: var(--spacing-lg);
        background: var(--background-color);
        border-top: 1px solid var(--border-color);
      }

      .demo-info {
        display: flex;
        align-items: flex-start;
        gap: var(--spacing-sm);
        padding: var(--spacing-md);
        background: var(--surface-color);
        border-radius: var(--border-radius);
        border: 1px solid var(--border-color);
        min-height: 24px;
      }

      .info-icon {
        color: var(--primary-color);
        font-size: 20px;
        width: 20px;
        height: 20px;
        line-height: 20px;
        flex-shrink: 0;
        margin-top: 0;
      }

      .info-content {
        font-size: 14px;
        line-height: 1.5;
        color: var(--text-secondary);
        flex: 1;
        padding-top: 2px;
      }

      .info-content strong {
        color: var(--text-primary);
      }

      @media (max-width: 768px) {
        .login-container {
          padding: var(--spacing-md);
        }

        .login-header {
          padding: var(--spacing-lg) var(--spacing-md) var(--spacing-md);
        }

        .login-content {
          padding: var(--spacing-lg) var(--spacing-md);
        }

        .login-footer {
          padding: var(--spacing-md);
        }

        .login-title {
          font-size: 28px;
        }

        .login-subtitle {
          font-size: 18px;
        }
      }
    `,
  ],
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private errorService: HttpErrorService
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.loading = true;
      const { username, password } = this.loginForm.value;

      if (this.authService.login(username, password)) {
        this.errorService.showSuccess('¡Inicio de sesión exitoso!');
        setTimeout(() => {
          this.router.navigate(['/projects']);
        }, 100);
      } else {
        this.errorService.showError('Credenciales inválidas');
      }
      this.loading = false;
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach((key) => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }

  getErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (field?.hasError('required')) {
      return 'Este campo es obligatorio';
    }
    if (field?.hasError('minlength')) {
      const requiredLength = field.getError('minlength').requiredLength;
      return `Mínimo ${requiredLength} caracteres`;
    }
    return '';
  }
}
