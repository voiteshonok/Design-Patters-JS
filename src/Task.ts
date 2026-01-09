import { TaskObserver, TaskStatus } from "./types";
import { TaskComponent } from "./TaskComponent";

export class Task extends TaskComponent {
    private name: string;
    private description: string;
    private status: TaskStatus;
    private storypoints: number;
    private observers: TaskObserver[] = [];

    constructor(name: string, description: string, status: TaskStatus, storypoints: number) {
        super();
        this.name = name;
        this.description = description;
        this.status = status;
        this.storypoints = storypoints;
    }

    public operation(): string {
        return `Leaf[${this.name}]`;
    }

    public getName(): string {
        return this.name;
    }

    public getStorypoints(): number {
        return this.storypoints;
    }

    addObserver(observer: TaskObserver): void {
        this.observers.push(observer);
    }

    removeObserver(observer: TaskObserver): void {
        const index = this.observers.indexOf(observer);
        if (index !== -1) {
            this.observers.splice(index, 1);
        }
    }

    notifyObservers(): void {
        this.observers.forEach(observer => observer.update(this));
    }

    public getStatus(): TaskStatus {
        return this.status;
    }

    public setStatus(status: TaskStatus): void {
        this.status = status;
        this.notifyObservers();
    }

    public getDescription(): string {
        return this.description;
    }

    public setDescription(description: string): void {
        this.description = description;
        this.notifyObservers();
    }

    public setStorypoints(storypoints: number): void {
        this.storypoints = storypoints;
        this.notifyObservers();
    }
}