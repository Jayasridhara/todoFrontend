import { Component, OnInit } from '@angular/core';
import { Todo, TodoService } from './services/todo-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  todos$!: Observable<Todo[]>;
  newTodo: Todo = { Title: '', IsCompleted: false };

  isEdit = false;
  selectedId: string = '';
  selectedRev: string = '';

  constructor(private service: TodoService) {
    this.todos$ = this.service.todos$;
  }

  ngOnInit() {
    this.service.refreshTodos();
  }

  addOrUpdateTodo() {
    if (!this.newTodo.Title.trim()) return;

    if (this.isEdit) {
      this.service.updateTodo(this.selectedId, this.newTodo).subscribe(() => {
        this.resetForm();
      });
    } else {
      this.service.addTodo(this.newTodo).subscribe(() => {
        this.resetForm();
      });
    }
  }

  editTodo(todo: Todo) {
    this.newTodo = { ...todo };
    this.selectedId = todo._id!;
    this.selectedRev = todo._rev!;
    this.isEdit = true;
  }

  deleteTodo(todo: Todo) {
    this.service.deleteTodo(todo._id!, todo._rev!).subscribe();
  }

  resetForm() {
    this.newTodo = { Title: '', IsCompleted: false };
    this.isEdit = false;
    this.selectedId = '';
    this.selectedRev = '';
  }
}
