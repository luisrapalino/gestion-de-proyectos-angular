import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./task-list/task-list.component').then(
        (m) => m.TaskListComponent
      ),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./task-form/task-form.component').then(
        (m) => m.TaskFormComponent
      ),
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./task-form/task-form.component').then(
        (m) => m.TaskFormComponent
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TasksRoutingModule {}
