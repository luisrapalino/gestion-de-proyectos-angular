import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { ProjectService, Project } from '../../services/project.service';
import { HttpErrorService } from '../../services/http-error.service';

@Component({
  selector: 'app-project-form',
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
  ],
  templateUrl: './project-form.component.html',
  styles: [
    `
      .form-container {
        max-width: 800px;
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

      .project-form {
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

      .form-row {
        display: flex;
        gap: var(--spacing-md);
        flex-wrap: wrap;
      }

      .form-field {
        flex: 1;
        min-width: 250px;
      }

      .full-width {
        width: 100%;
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

      .loading-container {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: var(--spacing-xl);
        flex-direction: column;
        gap: var(--spacing-md);
        min-height: 200px;
      }

      .loading-container p {
        margin: 0;
        color: var(--text-secondary);
        font-size: 14px;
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

        .form-row {
          flex-direction: column;
        }

        .form-field {
          min-width: auto;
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
export class ProjectFormComponent implements OnInit {
  projectForm: FormGroup;
  loading = false;
  isEditMode = false;
  projectId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private errorService: HttpErrorService
  ) {
    this.projectForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      body: ['', [Validators.required, Validators.minLength(10)]],
      userId: [1, [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.projectId = +params['id'];
        this.loadProject(this.projectId);
      }
    });
  }

  loadProject(id: number): void {
    this.loading = true;
    this.projectService.getProjectById(id).subscribe({
      next: (project) => {
        this.projectForm.patchValue(project);
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.errorService.handleError(error);
        this.router.navigate(['/projects']);
      },
    });
  }

  onSubmit(): void {
    if (this.projectForm.valid) {
      this.loading = true;
      const projectData = this.projectForm.value;

      if (this.isEditMode && this.projectId) {
        this.projectService
          .updateProject(this.projectId, projectData)
          .subscribe({
            next: () => {
              this.errorService.showSuccess(
                'Proyecto actualizado exitosamente'
              );
              this.router.navigate(['/projects']);
            },
            error: (error) => {
              this.loading = false;
              this.errorService.handleError(error);
            },
          });
      } else {
        this.projectService.createProject(projectData).subscribe({
          next: () => {
            this.errorService.showSuccess('Proyecto creado exitosamente');
            this.router.navigate(['/projects']);
          },
          error: (error) => {
            this.loading = false;
            this.errorService.handleError(error);
          },
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/projects']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.projectForm.controls).forEach((key) => {
      const control = this.projectForm.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        Object.keys(control.controls).forEach((nestedKey) => {
          const nestedControl = control.get(nestedKey);
          nestedControl?.markAsTouched();
        });
      }
    });
  }

  getErrorMessage(controlName: string): string {
    const control = this.projectForm.get(controlName);

    if (control?.hasError('required')) {
      return 'Este campo es obligatorio';
    }
    if (control?.hasError('minlength')) {
      const requiredLength = control.getError('minlength').requiredLength;
      return `Mínimo ${requiredLength} caracteres`;
    }
    if (control?.hasError('min')) {
      return 'El valor debe ser mayor a 0';
    }
    return '';
  }
}
