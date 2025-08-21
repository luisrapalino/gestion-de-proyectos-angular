import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { TaskService, Task } from './task.service';
import { HttpErrorService } from './http-error.service';
import { CacheService } from './cache.service';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  let errorService: jasmine.SpyObj<HttpErrorService>;
  let cacheService: jasmine.SpyObj<CacheService>;

  const mockTasks: Task[] = [
    {
      id: 1,
      title: 'Tarea 1',
      completed: false,
      userId: 1,
    },
    {
      id: 2,
      title: 'Tarea 2',
      completed: true,
      userId: 1,
    },
    {
      id: 3,
      title: 'Otra Tarea',
      completed: false,
      userId: 2,
    },
  ];

  beforeEach(() => {
    const errorServiceSpy = jasmine.createSpyObj('HttpErrorService', [
      'handleError',
    ]);
    const cacheServiceSpy = jasmine.createSpyObj('CacheService', [
      'get',
      'set',
      'delete',
    ]);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        TaskService,
        { provide: HttpErrorService, useValue: errorServiceSpy },
        { provide: CacheService, useValue: cacheServiceSpy },
      ],
    });

    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
    errorService = TestBed.inject(
      HttpErrorService
    ) as jasmine.SpyObj<HttpErrorService>;
    cacheService = TestBed.inject(CacheService) as jasmine.SpyObj<CacheService>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTasks', () => {
    it('should return all tasks', () => {
      cacheService.get.and.returnValue(null);

      service.getTasks().subscribe((result) => {
        expect(result).toEqual(mockTasks);
      });

      const req = httpMock.expectOne(
        'https://jsonplaceholder.typicode.com/todos'
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });

    it('should return cached tasks when available', () => {
      cacheService.get.and.returnValue(mockTasks);

      service.getTasks().subscribe((result) => {
        expect(result).toEqual(mockTasks);
        expect(cacheService.get).toHaveBeenCalledWith('tasks');
      });
    });
  });

  describe('getTasksByProject', () => {
    it('should return tasks filtered by project id', () => {
      const projectId = 1;
      cacheService.get.and.returnValue(mockTasks);

      service.getTasksByProject(projectId).subscribe((result) => {
        expect(result).toEqual(
          mockTasks.filter((task) => task.userId === projectId)
        );
      });
    });
  });

  describe('getTaskById', () => {
    it('should return a task by id', () => {
      const taskId = 1;
      const mockTask = mockTasks[0];

      service.getTaskById(taskId).subscribe((task) => {
        expect(task).toEqual(mockTask);
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/todos/${taskId}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockTask);
    });

    it('should handle error when getting task by id', () => {
      const taskId = 999;
      const errorMessage = 'Task not found';

      service.getTaskById(taskId).subscribe({
        error: (error) => {
          expect(errorService.handleError).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/todos/${taskId}`
      );
      req.error(new ErrorEvent('Network error', { message: errorMessage }));
    });
  });

  describe('createTask', () => {
    it('should create a new task', () => {
      const newTask: Omit<Task, 'id'> = {
        title: 'Nueva Tarea',
        completed: false,
        userId: 1,
      };

      const createdTask: Task = { ...newTask, id: 4 };

      service.createTask(newTask).subscribe((task) => {
        expect(task).toEqual(createdTask);
      });

      const req = httpMock.expectOne(
        'https://jsonplaceholder.typicode.com/todos'
      );
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newTask);
      req.flush(createdTask);
    });

    it('should handle error when creating task', () => {
      const newTask: Omit<Task, 'id'> = {
        title: 'Nueva Tarea',
        completed: false,
        userId: 1,
      };

      service.createTask(newTask).subscribe({
        error: (error) => {
          expect(errorService.handleError).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(
        'https://jsonplaceholder.typicode.com/todos'
      );
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('updateTask', () => {
    it('should update an existing task', () => {
      const taskId = 1;
      const updateData: Partial<Task> = {
        title: 'Tarea Actualizada',
      };

      const updatedTask: Task = { ...mockTasks[0], ...updateData };

      service.updateTask(taskId, updateData).subscribe((task) => {
        expect(task).toEqual(updatedTask);
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/todos/${taskId}`
      );
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush(updatedTask);
    });

    it('should handle error when updating task', () => {
      const taskId = 1;
      const updateData: Partial<Task> = {
        title: 'Tarea Actualizada',
      };

      service.updateTask(taskId, updateData).subscribe({
        error: (error) => {
          expect(errorService.handleError).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/todos/${taskId}`
      );
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('deleteTask', () => {
    it('should delete a task', () => {
      const taskId = 1;

      service.deleteTask(taskId).subscribe(() => {
        // Success
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/todos/${taskId}`
      );
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should handle error when deleting task', () => {
      const taskId = 1;

      service.deleteTask(taskId).subscribe({
        error: (error) => {
          expect(errorService.handleError).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/todos/${taskId}`
      );
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('toggleTaskStatus', () => {
    it('should toggle task status', () => {
      const taskId = 1;
      const completed = true;

      service.toggleTaskStatus(taskId, completed).subscribe((task) => {
        expect(task).toBeDefined();
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/todos/${taskId}`
      );
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ completed });
      req.flush({ ...mockTasks[0], completed });
    });

    it('should handle error when toggling task status', () => {
      const taskId = 1;
      const completed = true;

      service.toggleTaskStatus(taskId, completed).subscribe({
        error: (error) => {
          expect(errorService.handleError).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/todos/${taskId}`
      );
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('clearCache', () => {
    it('should clear the tasks cache', () => {
      service.clearCache();
      expect(cacheService.delete).toHaveBeenCalledWith('tasks');
    });
  });
});
