import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Movie } from '../models/movie.interface';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private readonly apiUrl = 'http://localhost:3001/movies';
  private moviesSubject = new BehaviorSubject<Movie[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  public movies$ = this.moviesSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadMovies(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Movie[]>(this.apiUrl)
      .pipe(
        catchError(this.handleError.bind(this)),
        tap(() => this.loadingSubject.next(false))
      )
      .subscribe({
        next: (movies) => {
          this.moviesSubject.next(movies);
        },
        error: (error) => {
          this.loadingSubject.next(false);
          this.errorSubject.next(error);
        }
      });
  }

  getMovieById(id: number): Observable<Movie> {
    return this.http.get<Movie>(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(this.handleError.bind(this))
      );
  }

  searchMovies(query: string): Observable<Movie[]> {
    if (!query.trim()) {
      return this.movies$;
    }

    return this.movies$.pipe(
      map(movies => 
        movies.filter(movie => 
          movie.title.toLowerCase().includes(query.toLowerCase()) ||
          movie.genres.some(genre => genre.toLowerCase().includes(query.toLowerCase())) ||
          movie.director.toLowerCase().includes(query.toLowerCase())
        )
      )
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Произошла неизвестная ошибка';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Ошибка: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 0:
          errorMessage = 'Не удается подключиться к серверу. Проверьте подключение к интернету.';
          break;
        case 404:
          errorMessage = 'Запрашиваемый ресурс не найден.';
          break;
        case 500:
          errorMessage = 'Внутренняя ошибка сервера.';
          break;
        default:
          errorMessage = `Ошибка сервера: ${error.status} ${error.message}`;
      }
    }

    console.error('MovieService Error:', error);
    return throwError(() => errorMessage);
  }
}
