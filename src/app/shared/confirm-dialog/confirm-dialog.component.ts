import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'error' | 'info';
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './confirm-dialog.component.html',
  styles: [
    `
      .dialog-title {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        margin: 0;
        padding: var(--spacing-lg);
        border-bottom: 1px solid var(--border-color);
      }

      .title-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
      }

      .title-text {
        font-size: 18px;
        font-weight: 600;
        color: var(--text-primary);
      }

      .dialog-content {
        padding: var(--spacing-lg);
        min-width: 400px;
      }

      .dialog-message {
        margin: 0;
        font-size: 14px;
        line-height: 1.6;
        color: var(--text-secondary);
      }

      .dialog-actions {
        padding: var(--spacing-md) var(--spacing-lg);
        border-top: 1px solid var(--border-color);
        gap: var(--spacing-sm);
      }

      .cancel-button {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        height: 48px;
        min-width: 120px;
        font-weight: 500;
        transition: all 0.3s ease;
        justify-content: center;
      }

      .cancel-button:hover {
        background-color: var(--background-color);
      }

      .confirm-button {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        height: 48px;
        min-width: 120px;
        font-weight: 500;
        transition: all 0.3s ease;
        justify-content: center;
      }

      .confirm-button:hover {
        transform: translateY(-1px);
        box-shadow: var(--shadow-2);
      }

      .button-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        line-height: 20px;
      }

      .button-text {
        font-weight: 500;
      }

      @media (max-width: 768px) {
        .dialog-content {
          min-width: 300px;
          padding: var(--spacing-md);
        }

        .dialog-title {
          padding: var(--spacing-md);
        }

        .dialog-actions {
          padding: var(--spacing-md);
          flex-direction: column;
          align-items: stretch;
        }

        .cancel-button,
        .confirm-button {
          justify-content: center;
        }
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  getIcon(): string {
    switch (this.data.type) {
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      case 'info':
        return 'info';
      default:
        return 'help';
    }
  }

  getConfirmIcon(): string {
    switch (this.data.type) {
      case 'warning':
        return 'delete';
      case 'error':
        return 'error';
      case 'info':
        return 'check';
      default:
        return 'check';
    }
  }

  getIconColor(): string {
    switch (this.data.type) {
      case 'warning':
        return 'accent';
      case 'error':
        return 'warn';
      case 'info':
        return 'primary';
      default:
        return 'primary';
    }
  }
}
