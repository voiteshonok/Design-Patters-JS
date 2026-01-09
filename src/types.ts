import { TaskComponent } from "./TaskComponent";

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in progress',
  REVIEW = 'review',
  DONE = 'done',
}

export interface TaskObserver {
  update(task: TaskComponent): void;
}