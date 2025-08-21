import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Observable,
  catchError,
  map,
  timeout,
  throwError,
  of,
  BehaviorSubject,
  tap,
} from 'rxjs';
import { HttpErrorService } from './http-error.service';
import { CacheService } from './cache.service';

export interface Task {
  id: number;
  title: string;
  completed: boolean;
  userId: number;
}

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private apiUrl = 'https://jsonplaceholder.typicode.com/todos';
  private readonly CACHE_KEY = 'tasks';

  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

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
    const cachedData = this.cacheService.get<Task[]>(this.CACHE_KEY);
    if (cachedData) {
      this.tasksSubject.next(cachedData);
    }
  }

  loadTasks(): Observable<Task[]> {
    return this.getAllTasks();
  }

  private getAllTasks(): Observable<Task[]> {
    const currentTasks = this.tasksSubject.value;
    if (currentTasks.length > 0) {
      return of(currentTasks);
    }

    const cachedData = this.cacheService.get<Task[]>(this.CACHE_KEY);
    if (cachedData) {
      this.tasksSubject.next(cachedData);
      return of(cachedData);
    }

    this.loadingSubject.next(true);

    return this.http.get<Task[]>(this.apiUrl).pipe(
      timeout(10000),
      tap((tasks) => {
        this.tasksSubject.next(tasks);
        this.cacheService.set(this.CACHE_KEY, tasks, 10 * 60 * 1000);
        this.loadingSubject.next(false);
      }),
      catchError((error) => {
        this.loadingSubject.next(false);
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }

  getTasks(): Observable<Task[]> {
    return this.getAllTasks();
  }

  getTasksByProject(projectId: number): Observable<Task[]> {
    return this.getAllTasks().pipe(
      map((tasks) => {
        return tasks.filter((task) => task.userId === projectId);
      })
    );
  }

  refreshTasks(): Observable<Task[]> {
    this.cacheService.delete(this.CACHE_KEY);
    this.tasksSubject.next([]);
    return this.getAllTasks();
  }

  getCurrentTasks(): Task[] {
    return this.tasksSubject.value;
  }

  clearCache(): void {
    this.cacheService.delete(this.CACHE_KEY);
  }

  getTaskById(id: number): Observable<Task> {
    const currentTasks = this.tasksSubject.value;
    const task = currentTasks.find((t) => t.id === id);
    if (task) {
      return of(task);
    }

    return this.http.get<Task>(`${this.apiUrl}/${id}`).pipe(
      timeout(10000),
      catchError((error) => {
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }

  createTask(task: Omit<Task, 'id'>): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, task).pipe(
      timeout(10000),
      tap((newTask) => {
        const currentTasks = this.tasksSubject.value;
        this.tasksSubject.next([...currentTasks, newTask]);
        this.cacheService.set(
          this.CACHE_KEY,
          this.tasksSubject.value,
          10 * 60 * 1000
        );
      }),
      catchError((error) => {
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }

  updateTask(id: number, task: Partial<Task>): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/${id}`, task).pipe(
      timeout(10000),
      tap((updatedTask) => {
        const currentTasks = this.tasksSubject.value;
        const updatedTasks = currentTasks.map((t) =>
          t.id === id ? { ...t, ...updatedTask } : t
        );
        this.tasksSubject.next(updatedTasks);
        this.cacheService.set(this.CACHE_KEY, updatedTasks, 10 * 60 * 1000);
      }),
      catchError((error) => {
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      timeout(10000),
      tap(() => {
        const currentTasks = this.tasksSubject.value;
        const filteredTasks = currentTasks.filter((t) => t.id !== id);
        this.tasksSubject.next(filteredTasks);
        this.cacheService.set(this.CACHE_KEY, filteredTasks, 10 * 60 * 1000);
      }),
      catchError((error) => {
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }

  toggleTaskStatus(id: number, completed: boolean): Observable<Task> {
    return this.http.patch<Task>(`${this.apiUrl}/${id}`, { completed }).pipe(
      timeout(10000),
      tap((updatedTask) => {
        const currentTasks = this.tasksSubject.value;
        const updatedTasks = currentTasks.map((t) =>
          t.id === id ? { ...t, completed } : t
        );
        this.tasksSubject.next(updatedTasks);
        this.cacheService.set(this.CACHE_KEY, updatedTasks, 10 * 60 * 1000);
      }),
      catchError((error) => {
        this.errorService.handleError(error);
        return throwError(() => error);
      })
    );
  }
}
