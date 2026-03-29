import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, map } from 'rxjs';

export interface Todo {
  _id?: string;
  _rev?: string;
  Title: string;
  IsCompleted: boolean;
}

interface CouchDbResponse {
  rows: {
    doc: {
      _id: string;
      _rev: string;
      Title: string;
      IsCompleted: boolean;
    };
  }[];
}

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private apiUrl = 'https://localhost:7104/api/Todo';
  private todosSubject = new BehaviorSubject<Todo[]>([]);
  todos$ = this.todosSubject.asObservable();

  constructor(private http: HttpClient) {}

  private parseTodos(response: CouchDbResponse): Todo[] {
    const rows = response?.rows ?? [];
    return rows.map((row) => ({
      _id: row.doc._id,
      _rev: row.doc._rev,
      Title: row.doc.Title,
      IsCompleted: row.doc.IsCompleted,
    }));
  }

  refreshTodos(): void {
    this.http
      .get<CouchDbResponse>(this.apiUrl)
      .pipe(map((response) => this.parseTodos(response)))
      .subscribe({
        next: (todos) => this.todosSubject.next(todos),
        error: (err) => {
          console.error('Failed to refresh todos', err);
          this.todosSubject.next([]);
        },
      });
  }

  addTodo(todo: Todo): Observable<any> {
    return this.http.post(this.apiUrl, todo).pipe(tap(() => this.refreshTodos()));
  }

  updateTodo(id: string, todo: Todo): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, todo).pipe(tap(() => this.refreshTodos()));
  }

  deleteTodo(id: string, rev: string): Observable<any> {
    return this.http
      .delete(`${this.apiUrl}?id=${id}&rev=${rev}`)
      .pipe(tap(() => this.refreshTodos()));
  }
}
