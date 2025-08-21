import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  Observable,
  catchError,
  map,
  timeout,
  throwError,
  of,
  shareReplay,
  BehaviorSubject,
  tap,
} from 'rxjs';
import { HttpErrorService } from './http-error.service';
import { CacheService } from './cache.service';

export interface Project {
  id: number;
  title: string;
  body: string;
  userId: number;
}

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private apiUrl = 'https://jsonplaceholder.typicode.com/posts';
  private readonly CACHE_KEY = 'projects';

  private projectsSubject = new BehaviorSubject<Project[]>([]);
  public projects$ = this.projectsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(
    private http: HttpClient,
    private errorService: HttpErrorService,
    private cacheService: CacheService
  ) {
    this.loadFromCache();
  }

  private loadFromCache(): void {
    const cachedData = this.cacheService.get<Project[]>(this.CACHE_KEY);
    if (cachedData) {
      this.projectsSubject.next(cachedData);
    }
  }

  loadProjects(): Observable<Project[]> {
    return this.getAllProjects();
  }

  private getAllProjects(): Observable<Project[]> {
    const currentProjects = this.projectsSubject.value;
    if (currentProjects.length > 0) {
      return of(currentProjects);
    }

    const cachedData = this.cacheService.get<Project[]>(this.CACHE_KEY);
    if (cachedData) {
      this.projectsSubject.next(cachedData);
      return of(cachedData);
    }

    this.loadingSubject.next(true);

    return this.http.get<Project[]>(this.apiUrl).pipe(
      timeout(10000),
      tap((projects) => {
        this.projectsSubject.next(projects);
        this.cacheService.set(this.CACHE_KEY, projects, 10 * 60 * 1000);
        this.loadingSubject.next(false);
      }),
      catchError((error) => {
        this.loadingSubject.next(false);
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }

  getProjects(): Observable<Project[]> {
    return this.getAllProjects();
  }

  refreshProjects(): Observable<Project[]> {
    this.cacheService.delete(this.CACHE_KEY);
    this.projectsSubject.next([]);
    return this.getAllProjects();
  }

  getCurrentProjects(): Project[] {
    return this.projectsSubject.value;
  }

  clearCache(): void {
    this.cacheService.delete(this.CACHE_KEY);
  }

  getProjectById(id: number): Observable<Project> {
    const currentProjects = this.projectsSubject.value;
    const project = currentProjects.find((p) => p.id === id);
    if (project) {
      return of(project);
    }

    return this.http.get<Project>(`${this.apiUrl}/${id}`).pipe(
      timeout(10000),
      catchError((error) => {
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }

  createProject(project: Omit<Project, 'id'>): Observable<Project> {
    return this.http.post<Project>(this.apiUrl, project).pipe(
      timeout(10000),
      tap((newProject) => {
        const currentProjects = this.projectsSubject.value;
        this.projectsSubject.next([...currentProjects, newProject]);
        this.cacheService.set(
          this.CACHE_KEY,
          this.projectsSubject.value,
          10 * 60 * 1000
        );
      }),
      catchError((error) => {
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }

  updateProject(id: number, project: Partial<Project>): Observable<Project> {
    return this.http.put<Project>(`${this.apiUrl}/${id}`, project).pipe(
      timeout(10000),
      tap((updatedProject) => {
        const currentProjects = this.projectsSubject.value;
        const updatedProjects = currentProjects.map((p) =>
          p.id === id ? { ...p, ...updatedProject } : p
        );
        this.projectsSubject.next(updatedProjects);
        this.cacheService.set(this.CACHE_KEY, updatedProjects, 10 * 60 * 1000);
      }),
      catchError((error) => {
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }

  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      timeout(10000),
      tap(() => {
        const currentProjects = this.projectsSubject.value;
        const filteredProjects = currentProjects.filter((p) => p.id !== id);
        this.projectsSubject.next(filteredProjects);
        this.cacheService.set(this.CACHE_KEY, filteredProjects, 10 * 60 * 1000);
      }),
      catchError((error) => {
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }
}
