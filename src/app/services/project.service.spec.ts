import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { ProjectService, Project } from './project.service';
import { HttpErrorService } from './http-error.service';
import { CacheService } from './cache.service';

describe('ProjectService', () => {
  let service: ProjectService;
  let httpMock: HttpTestingController;
  let errorService: jasmine.SpyObj<HttpErrorService>;
  let cacheService: jasmine.SpyObj<CacheService>;

  const mockProjects: Project[] = [
    {
      id: 1,
      title: 'Proyecto 1',
      body: 'Descripción del proyecto 1',
      userId: 1,
    },
    {
      id: 2,
      title: 'Proyecto 2',
      body: 'Descripción del proyecto 2',
      userId: 1,
    },
    {
      id: 3,
      title: 'Otro Proyecto',
      body: 'Descripción del otro proyecto',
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
        ProjectService,
        { provide: HttpErrorService, useValue: errorServiceSpy },
        { provide: CacheService, useValue: cacheServiceSpy },
      ],
    });

    service = TestBed.inject(ProjectService);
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

  describe('getProjects', () => {
    it('should return all projects', () => {
      cacheService.get.and.returnValue(null);

      service.getProjects().subscribe((result) => {
        expect(result).toEqual(mockProjects);
      });

      const req = httpMock.expectOne(
        'https://jsonplaceholder.typicode.com/posts'
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockProjects);
    });

    it('should return cached projects when available', () => {
      cacheService.get.and.returnValue(mockProjects);

      service.getProjects().subscribe((result) => {
        expect(result).toEqual(mockProjects);
        expect(cacheService.get).toHaveBeenCalledWith('projects');
      });
    });
  });

  describe('getProjectById', () => {
    it('should return a project by id', () => {
      const projectId = 1;
      const mockProject = mockProjects[0];

      service.getProjectById(projectId).subscribe((project) => {
        expect(project).toEqual(mockProject);
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/posts/${projectId}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockProject);
    });

    it('should handle error when getting project by id', () => {
      const projectId = 999;
      const errorMessage = 'Project not found';

      service.getProjectById(projectId).subscribe({
        error: (error) => {
          expect(errorService.handleError).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/posts/${projectId}`
      );
      req.error(new ErrorEvent('Network error', { message: errorMessage }));
    });
  });

  describe('createProject', () => {
    it('should create a new project', () => {
      const newProject: Omit<Project, 'id'> = {
        title: 'Nuevo Proyecto',
        body: 'Descripción del nuevo proyecto',
        userId: 1,
      };

      const createdProject: Project = { ...newProject, id: 4 };

      service.createProject(newProject).subscribe((project) => {
        expect(project).toEqual(createdProject);
      });

      const req = httpMock.expectOne(
        'https://jsonplaceholder.typicode.com/posts'
      );
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newProject);
      req.flush(createdProject);
    });

    it('should handle error when creating project', () => {
      const newProject: Omit<Project, 'id'> = {
        title: 'Nuevo Proyecto',
        body: 'Descripción del nuevo proyecto',
        userId: 1,
      };

      service.createProject(newProject).subscribe({
        error: (error) => {
          expect(errorService.handleError).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(
        'https://jsonplaceholder.typicode.com/posts'
      );
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('updateProject', () => {
    it('should update an existing project', () => {
      const projectId = 1;
      const updateData: Partial<Project> = {
        title: 'Proyecto Actualizado',
      };

      const updatedProject: Project = { ...mockProjects[0], ...updateData };

      service.updateProject(projectId, updateData).subscribe((project) => {
        expect(project).toEqual(updatedProject);
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/posts/${projectId}`
      );
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush(updatedProject);
    });

    it('should handle error when updating project', () => {
      const projectId = 1;
      const updateData: Partial<Project> = {
        title: 'Proyecto Actualizado',
      };

      service.updateProject(projectId, updateData).subscribe({
        error: (error) => {
          expect(errorService.handleError).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/posts/${projectId}`
      );
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('deleteProject', () => {
    it('should delete a project', () => {
      const projectId = 1;

      service.deleteProject(projectId).subscribe(() => {
        // Success
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/posts/${projectId}`
      );
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should handle error when deleting project', () => {
      const projectId = 1;

      service.deleteProject(projectId).subscribe({
        error: (error) => {
          expect(errorService.handleError).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(
        `https://jsonplaceholder.typicode.com/posts/${projectId}`
      );
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('clearCache', () => {
    it('should clear the projects cache', () => {
      service.clearCache();
      expect(cacheService.delete).toHaveBeenCalledWith('projects');
    });
  });
});
