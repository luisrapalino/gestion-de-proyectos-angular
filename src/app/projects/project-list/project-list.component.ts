import {
  Component,
  OnInit,
  ViewChild,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { Router } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import {
  Subject,
  takeUntil,
  debounceTime,
  distinctUntilChanged,
  combineLatest,
} from 'rxjs';
import { ProjectService, Project } from '../../services/project.service';
import { HttpErrorService } from '../../services/http-error.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    MatSortModule,
    MatTooltipModule,
    MatDialogModule,
  ],
  templateUrl: './project-list.component.html',
  styles: [
    `
      .page-container {
        max-width: 1400px;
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

      .table-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--spacing-md);
        flex-wrap: wrap;
        margin-bottom: var(--spacing-lg);
      }

      .table-search {
        flex: 1;
        min-width: 300px;
        max-width: 500px;
      }

      .search-field {
        width: 100%;
      }

      .table-actions {
        display: flex;
        gap: var(--spacing-sm);
        align-items: center;
      }

      .action-button {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        font-weight: 500;
        transition: all 0.3s ease;
      }

      .action-button:hover {
        transform: translateY(-1px);
        box-shadow: var(--shadow-2);
      }

      .button-text {
        font-weight: 500;
      }

      .table-container {
        background: var(--surface-color);
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-1);
        overflow: hidden;
        margin-bottom: var(--spacing-lg);
      }

      .table-wrapper {
        overflow-x: auto;
      }

      .data-table {
        width: 100%;
      }

      .table-header-row {
        background: var(--background-color);
      }

      .table-header-row th {
        font-weight: 600;
        color: var(--text-primary);
        padding: var(--spacing-md);
        text-align: left;
        vertical-align: middle;
      }

      .table-row {
        transition: background-color 0.2s ease;
      }

      .table-row:hover {
        background-color: var(--background-color);
      }

      .table-row td {
        padding: var(--spacing-md);
        border-bottom: 1px solid var(--border-color);
        vertical-align: middle;
      }

      .id-header,
      .id-cell {
        text-align: center;
        width: 80px;
      }

      .title-header,
      .title-cell {
        text-align: left;
        min-width: 200px;
        max-width: 300px;
      }

      .body-header,
      .body-cell {
        text-align: left;
        min-width: 300px;
        max-width: 400px;
      }

      .actions-header,
      .actions-cell {
        text-align: center;
        width: 150px;
      }

      .actions-header {
        text-align: center;
      }

      .actions-cell {
        text-align: center;
      }

      .action-buttons {
        display: flex;
        gap: var(--spacing-xs);
        align-items: center;
        justify-content: center;
      }

      .btn-icon {
        min-width: 40px;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
      }

      .btn-icon:hover {
        transform: scale(1.1);
      }

      .btn-icon mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        line-height: 20px;
      }

      .pagination-container {
        padding: var(--spacing-md) var(--spacing-lg);
        background: var(--surface-color);
        border-top: 1px solid var(--border-color);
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

      .empty-state {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        padding: var(--spacing-xl);
        text-align: center;
        min-height: 300px;
        color: var(--text-secondary);
      }

      .empty-state-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: var(--border-color);
        margin-bottom: var(--spacing-md);
      }

      .empty-state-title {
        font-size: 18px;
        font-weight: 500;
        margin-bottom: var(--spacing-sm);
        color: var(--text-primary);
      }

      .empty-state-description {
        font-size: 14px;
        margin-bottom: var(--spacing-lg);
        color: var(--text-secondary);
      }

      @media (max-width: 768px) {
        .page-container {
          padding: var(--spacing-md);
        }

        .card-header,
        .card-content {
          padding: var(--spacing-md);
        }

        .table-toolbar {
          flex-direction: column;
          align-items: stretch;
          gap: var(--spacing-md);
        }

        .table-search {
          min-width: auto;
          max-width: none;
        }

        .table-actions {
          justify-content: center;
        }

        .action-buttons {
          gap: var(--spacing-xs);
        }

        .btn-icon {
          min-width: 36px;
          width: 36px;
          height: 36px;
        }
      }
    `,
  ],
})
export class ProjectListComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['id', 'title', 'body', 'actions'];
  dataSource: MatTableDataSource<Project> = new MatTableDataSource<Project>([]);
  loading = false;
  currentFilter = '';

  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('searchInput') searchInput!: any;

  constructor(
    private projectService: ProjectService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private errorService: HttpErrorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.setupDataSubscription();
    this.setupPagination();
    this.projectService.loadProjects().subscribe();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupDataSubscription(): void {
    combineLatest([this.projectService.loading$, this.projectService.projects$])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([loading, projects]) => {
        this.loading = loading;
        this.updateDataSource(projects);
        this.forcePaginatorUpdate();
      });
  }

  private forcePaginatorUpdate(): void {
    setTimeout(() => {
      if (this.paginator) {
        this.dataSource.paginator = null;
        this.dataSource.paginator = this.paginator;
        this.cdr.detectChanges();
      }
    });
  }

  private updateDataSource(projects: Project[]): void {
    let filteredProjects = projects;

    if (this.currentFilter) {
      const filter = this.currentFilter.toLowerCase();
      filteredProjects = projects.filter(
        (project) =>
          project.title.toLowerCase().includes(filter) ||
          project.body.toLowerCase().includes(filter)
      );
    }

    if (this.sort && this.sort.active) {
      filteredProjects.sort((a, b) => {
        const aValue = this.getFieldValue(a, this.sort.active);
        const bValue = this.getFieldValue(b, this.sort.active);

        if (this.sort.direction === 'desc') {
          return bValue > aValue ? 1 : -1;
        } else {
          return aValue > bValue ? 1 : -1;
        }
      });
    }

    this.dataSource.data = filteredProjects;
  }

  private getFieldValue(project: Project, field: string): any {
    switch (field) {
      case 'id':
        return project.id;
      case 'title':
        return project.title;
      case 'body':
        return project.body;
      default:
        return project.id;
    }
  }

  private setupPagination(): void {
    if (this.sort) {
      this.sort.sortChange
        .pipe(takeUntil(this.destroy$))
        .subscribe((sort: Sort) => {
          this.updateDataSource(this.projectService.getCurrentProjects());
        });
    }
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.currentFilter = filterValue.trim().toLowerCase();
    this.updateDataSource(this.projectService.getCurrentProjects());
  }

  clearFilter(): void {
    this.currentFilter = '';
    if (this.searchInput) {
      this.searchInput.nativeElement.value = '';
    }
    this.updateDataSource(this.projectService.getCurrentProjects());
  }

  addProject(): void {
    this.router.navigate(['/projects/new']);
  }

  editProject(project: Project): void {
    this.router.navigate(['/projects/edit', project.id]);
  }

  viewTasks(project: Project): void {
    this.router.navigate(['/tasks'], {
      queryParams: { projectId: project.id },
    });
  }

  deleteProject(project: Project): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      maxWidth: '90vw',
      disableClose: false,
      autoFocus: false,
      data: {
        title: 'Confirmar eliminación',
        message: `¿Estás seguro de que quieres eliminar el proyecto "${project.title}"?`,
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        type: 'warning',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.projectService.deleteProject(project.id).subscribe({
          next: () => {
            this.errorService.showSuccess('Proyecto eliminado exitosamente');
          },
          error: (error) => {
            this.errorService.handleError(error);
          },
        });
      }
    });
  }
}
