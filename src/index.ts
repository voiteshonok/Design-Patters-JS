import { TaskStatus } from './types';
import { Project } from './Project';
import { Task } from './Task';
import { Developer } from './Developer';

console.log('=== Design Patterns in TypeScript - Composite & Observer Pattern Example ===\n');

// Create a project
const project = new Project('Web Application', 'Building a modern web application');

// Create tasks
const task1 = new Task('Setup TypeScript', 'Configure TypeScript for the project', TaskStatus.TODO, 5);
const task2 = new Task('Create API endpoints', 'Implement REST API endpoints', TaskStatus.IN_PROGRESS, 8);
const task3 = new Task('Design database schema', 'Create database schema and migrations', TaskStatus.REVIEW, 3);
const task4 = new Task('Write tests', 'Add unit and integration tests', TaskStatus.TODO, 5);

// Add tasks to project
console.log('--- Adding tasks to project ---');
project.add(task1);
project.add(task2);
project.add(task3);
project.add(task4);

// Try to add a duplicate task (should be prevented)
console.log('\n--- Attempting to add duplicate task ---');
const duplicateTask = new Task('Setup TypeScript', 'Duplicate task', TaskStatus.TODO, 5);
project.add(duplicateTask);

// Create a sub-project
console.log('\n--- Creating and adding sub-project ---');
const frontendProject = new Project('Frontend Development', 'React frontend implementation');
project.add(frontendProject);

const frontendTask1 = new Task('Setup React', 'Configure React and build tools', TaskStatus.IN_PROGRESS, 5);
const frontendTask2 = new Task('Create components', 'Build reusable React components', TaskStatus.TODO, 8);
frontendProject.add(frontendTask1);
frontendProject.add(frontendTask2);

// Try to remove a non-existent task
console.log('\n--- Attempting to remove non-existent task ---');
project.remove('Non-existent task');

// Note: We keep task3 for the observer pattern demonstration below

// Display operation results
console.log('\n--- Operation Results ---');
console.log(`Project operation: ${project.operation()}`);

console.log(`Project storypoints: ${project.getStorypoints()}`);

// Observer Pattern Demonstration
console.log('\n=== Observer Pattern Demonstration ===\n');

// Create developers
const developer1 = new Developer('Alice');
const developer2 = new Developer('Bob');
const developer3 = new Developer('Charlie');

// Attach developers as observers to tasks
console.log('--- Attaching developers as observers ---');
task1.addObserver(developer1);
task1.addObserver(developer2);
task2.addObserver(developer2);
task3.addObserver(developer3);
task4.addObserver(developer1);
task4.addObserver(developer3);

// Update task status to trigger notifications
console.log('\n--- Updating task status (will trigger notifications) ---');
task1.setStatus(TaskStatus.IN_PROGRESS);

console.log('\n--- Updating task description (will trigger notifications) ---');
task2.setDescription('Implement REST API endpoints with authentication');

console.log('\n--- Updating task story points (will trigger notifications) ---');
task4.setStorypoints(8);

console.log('\n--- Moving task to review status (will trigger notifications) ---');
task1.setStatus(TaskStatus.REVIEW);

console.log('\n--- Completing a task (will trigger notifications) ---');
task3.setStatus(TaskStatus.DONE);
