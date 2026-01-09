export abstract class TaskComponent {
    protected parent!: TaskComponent | null;

    public setParent(parent: TaskComponent | null) {
        this.parent = parent;
    }

    public getParent(): TaskComponent | null {
        return this.parent;
    }

    public isComposite(): boolean {
        return false;
    }

    public abstract operation(): string;
    public abstract getName(): string;
    public abstract getStorypoints(): number;
}