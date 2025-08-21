import { Component } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule,
  ],
  templateUrl: './app.component.html',
  styles: [
    `
      .app-toolbar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 1000;
        box-shadow: var(--shadow-2);
      }

      .toolbar-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        max-width: 1400px;
        margin: 0 auto;
        padding: 0 var(--spacing-lg);
      }

      .toolbar-brand {
        display: flex;
        align-items: center;
      }

      .brand-logo {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
      }

      .brand-title {
        font-size: 18px;
        font-weight: 500;
        letter-spacing: 0.5px;
      }

      .toolbar-actions {
        display: flex;
        align-items: center;
      }

      .user-menu-button {
        transition: all 0.3s ease;
      }

      .user-menu-button mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
        line-height: 24px;
      }

      .user-menu-button:hover {
        background-color: rgba(255, 255, 255, 0.1);
      }

      .user-menu-header {
        padding: var(--spacing-md) var(--spacing-lg);
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        color: var(--text-secondary);
        font-weight: 500;
      }

      .user-menu-header mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        line-height: 20px;
      }

      .logout-button {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
      }

      .logout-button mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        line-height: 20px;
      }

      .main-content {
        min-height: 100vh;
        background-color: var(--background-color);
      }

      .main-content.with-toolbar {
        margin-top: 64px;
        padding-top: var(--spacing-lg);
      }

      @media (max-width: 768px) {
        .toolbar-content {
          padding: 0 var(--spacing-md);
        }

        .brand-title {
          font-size: 16px;
        }
      }
    `,
  ],
})
export class AppComponent {
  title = 'Gestión de Proyectos';

  constructor(public authService: AuthService, private router: Router) {}

  logout(): void {
    this.authService.logout();
  }

  isLoginPage(): boolean {
    return this.router.url === '/login';
  }
}
