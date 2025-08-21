import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { TaskService, Task } from '../../services/task.service';
import { HttpErrorService } from '../../services/http-error.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatSelectModule,
  ],
  templateUrl: './task-form.component.html',
  styles: [
    `
      .form-container {
        max-width: 600px;
        margin: 0 auto;
        padding: var(--spacing-lg);
      }

      .card-container {
        background: var(--surface-color);
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-1);
        overflow: hidden;
        transition: box-shadow 0.3s ease;
      }

      .card-container:hover {
        box-shadow: var(--shadow-2);
      }

      .card-header {
        padding: var(--spacing-lg);
        border-bottom: 1px solid var(--border-color);
        background: var(--surface-color);
      }

      .header-content {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-sm);
      }

      .header-title {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
      }

      .header-icon {
        color: var(--primary-color);
        font-size: 28px;
        width: 28px;
        height: 28px;
      }

      .page-title {
        font-size: 24px;
        font-weight: 600;
        margin: 0;
        color: var(--text-primary);
      }

      .page-subtitle {
        font-size: 14px;
        margin: 0;
        color: var(--text-secondary);
      }

      .card-content {
        padding: var(--spacing-lg);
      }

      .task-form {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xl);
      }

      .form-section {
        background: var(--background-color);
        border-radius: var(--border-radius);
        padding: var(--spacing-lg);
        border: 1px solid var(--border-color);
      }

      .section-header {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        margin-bottom: var(--spacing-lg);
        padding-bottom: var(--spacing-md);
        border-bottom: 1px solid var(--border-color);
      }

      .section-icon {
        color: var(--primary-color);
        font-size: 20px;
        width: 20px;
        height: 20px;
      }

      .section-title {
        font-size: 18px;
        font-weight: 600;
        margin: 0;
        color: var(--text-primary);
      }

      .form-fields {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-lg);
      }

      .full-width {
        width: 100%;
      }

      .checkbox-container {
        padding: var(--spacing-sm) 0;
      }

      .status-checkbox {
        font-weight: 500;
        color: var(--text-primary);
      }

      .form-actions {
        display: flex;
        gap: var(--spacing-md);
        justify-content: flex-end;
        margin-top: var(--spacing-lg);
        padding-top: var(--spacing-lg);
        border-top: 1px solid var(--border-color);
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

      .submit-button {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        height: 48px;
        min-width: 120px;
        font-weight: 500;
        transition: all 0.3s ease;
        justify-content: center;
      }

      .submit-button:hover:not(:disabled) {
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
        font-weight: 500;
      }

      @media (max-width: 768px) {
        .form-container {
          padding: var(--spacing-md);
        }

        .card-header,
        .card-content {
          padding: var(--spacing-md);
        }

        .form-section {
          padding: var(--spacing-md);
        }

        .form-actions {
          flex-direction: column;
          align-items: stretch;
        }

        .submit-button {
          justify-content: center;
        }
      }
    `,
  ],
})
export class TaskFormComponent implements OnInit {
  taskForm: FormGroup;
  loading = false;
  isEditMode = false;
  taskId: number | null = null;
  projectId: number | null = null;

  get isSubmitDisabled(): boolean {
    return this.loading || this.taskForm.invalid;
  }

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private router: Router,
    private route: ActivatedRoute,
    private errorService: HttpErrorService
  ) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      completed: [false],
      userId: [1, [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.taskId = params['id'] ? +params['id'] : null;
      this.isEditMode = !!this.taskId;
    });

    this.route.queryParams.subscribe((params) => {
      this.projectId = params['projectId'] ? +params['projectId'] : null;
      if (this.projectId) {
        this.taskForm.patchValue({ userId: this.projectId });
      }
    });

    if (this.isEditMode && this.taskId) {
      this.loadTask();
    }
  }

  loadTask(): void {
    if (!this.taskId) return;

    this.setLoadingState(true);
    this.taskService.getTaskById(this.taskId).subscribe({
      next: (task) => {
        this.taskForm.patchValue({
          title: task.title,
          completed: task.completed,
          userId: task.userId,
        });
        this.setLoadingState(false);
      },
      error: (error) => {
        this.setLoadingState(false);
        this.errorService.handleError(error);
      },
    });
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      this.setLoadingState(true);
      const formValue = this.taskForm.value;

      if (this.isEditMode && this.taskId) {
        this.taskService.updateTask(this.taskId, formValue).subscribe({
          next: () => {
            this.errorService.showSuccess('Tarea actualizada exitosamente');
            this.navigateBack();
          },
          error: (error) => {
            this.setLoadingState(false);
            this.errorService.handleError(error);
          },
        });
      } else {
        this.taskService.createTask(formValue).subscribe({
          next: () => {
            this.errorService.showSuccess('Tarea creada exitosamente');
            this.navigateBack();
          },
          error: (error) => {
            this.setLoadingState(false);
            this.errorService.handleError(error);
          },
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.navigateBack();
  }

  private navigateBack(): void {
    if (this.projectId) {
      this.router.navigate(['/tasks'], {
        queryParams: { projectId: this.projectId },
      });
    } else {
      this.router.navigate(['/tasks']);
    }
  }

  private setLoadingState(loading: boolean): void {
    this.loading = loading;
    if (loading) {
      this.taskForm.disable();
    } else {
      this.taskForm.enable();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.taskForm.controls).forEach((key) => {
      const control = this.taskForm.get(key);
      control?.markAsTouched();
    });
  }

  getErrorMessage(fieldName: string): string {
    const field = this.taskForm.get(fieldName);
    if (field?.hasError('required')) {
      return 'Este campo es obligatorio';
    }
    if (field?.hasError('minlength')) {
      const requiredLength = field.getError('minlength').requiredLength;
      return `Mínimo ${requiredLength} caracteres`;
    }
    if (field?.hasError('min')) {
      return 'El valor debe ser mayor a 0';
    }
    return '';
  }
}
