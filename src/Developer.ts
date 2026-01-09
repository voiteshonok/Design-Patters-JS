import { TaskComponent } from "./TaskComponent";
import { TaskObserver } from "./types";
import { Task } from "./Task";

export class Developer implements TaskObserver {
    private name: string;

    constructor(name: string) {
        this.name = name;
    }

    public getName(): string {
        return this.name;
    }

    public update(task: TaskComponent): void {
        if (task instanceof Task) {
            console.log(`[${this.name}] Notification: Task "${task.getName()}" has been updated!`);
            console.log(`  - Status: ${task.getStatus()}`);
            console.log(`  - Description: ${task.getDescription()}`);
            console.log(`  - Story Points: ${task.getStorypoints()}`);
        }
    }
}