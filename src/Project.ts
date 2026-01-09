import { TaskComponent } from "./TaskComponent";

export class Project extends TaskComponent {
    private name: string;
    private description: string;
    private tasks: TaskComponent[] = [];

    constructor(name: string, description: string) {
        super();
        this.name = name;
        this.description = description;
    }

    public isComposite(): boolean {
        return true;
    }

    public getName(): string {
        return this.name;
    }

    public operation(): string {
        const results = [];
        for (const child of this.tasks) {
            results.push(child.operation());
        }

        return `Branch[${this.name}](${results.join('+')})`;
    }

    public add(component: TaskComponent): void {
        // Check if a component with the same name already exists
        const existingComponent = this.tasks.find(task => task.getName() === component.getName());
        
        if (existingComponent) {
            console.log(`Component with name "${component.getName()}" already exists. Cannot add duplicate.`);
            return;
        }

        this.tasks.push(component);
        component.setParent(this);
        console.log(`Added component "${component.getName()}" to project "${this.name}"`);
    }

    public remove(componentName: string): void {
        const componentIndex = this.tasks.findIndex(task => task.getName() === componentName);
        
        if (componentIndex === -1) {
            console.log(`Component with name "${componentName}" not found.`);
            return;
        }

        const removedComponent = this.tasks[componentIndex];
        removedComponent.setParent(null);
        this.tasks.splice(componentIndex, 1);
        console.log(`Removed component "${componentName}" from project "${this.name}"`);
    }

    public getStorypoints(): number {
        return this.tasks.reduce((sum, task) => sum + task.getStorypoints(), 0);
    }
}