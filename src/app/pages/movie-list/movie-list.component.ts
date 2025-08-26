import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, startWith } from 'rxjs/operators';
import { MovieService } from '../../services/movie.service';
import { SearchComponent } from '../../components/search/search.component';
import { MovieCardComponent } from '../../components/movie-card/movie-card.component';
import { LoadingComponent } from '../../components/loading/loading.component';
import { ErrorComponent } from '../../components/error/error.component';
import { Movie } from '../../models/movie.interface';

@Component({
  selector: 'app-movie-list',
  standalone: true,
  imports: [
    CommonModule,
    SearchComponent,
    MovieCardComponent,
    LoadingComponent,
    ErrorComponent
  ],
  template: `
    <div class="container">
      <section class="movie-list">
        <header class="movie-list__header">
          <h2 class="movie-list__title">Каталог фильмов</h2>
          <app-search (searchQuery)="onSearch($event)"></app-search>
        </header>

        <div class="movie-list__content">
          <app-loading *ngIf="loading"></app-loading>
          
          <app-error 
            *ngIf="error && !loading"
            [message]="error"
            (retry)="onRetry()"
          ></app-error>

          <div 
            *ngIf="!loading && !error && filteredMovies.length === 0 && searchQuery"
            class="movie-list__empty"
          >
            <h3>Фильмы не найдены</h3>
            <p>Попробуйте изменить поисковый запрос</p>
          </div>

          <div 
            *ngIf="!loading && !error && filteredMovies.length > 0"
            class="movie-list__grid"
          >
            <app-movie-card 
              *ngFor="let movie of filteredMovies; trackBy: trackByMovieId"
              [movie]="movie"
            ></app-movie-card>
          </div>
        </div>
      </section>
    </div>
  `,
  styleUrls: ['./movie-list.component.scss']
})
export class MovieListComponent implements OnInit, OnDestroy {
  movies: Movie[] = [];
  filteredMovies: Movie[] = [];
  loading = false;
  error: string | null = null;
  searchQuery = '';
  
  private destroy$ = new Subject<void>();
  private searchQuery$ = new Subject<string>();

  constructor(private movieService: MovieService) {}

  ngOnInit(): void {
    this.setupSubscriptions();
    this.movieService.loadMovies();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(query: string): void {
    this.searchQuery = query;
    this.searchQuery$.next(query);
  }

  onRetry(): void {
    this.movieService.loadMovies();
  }

  trackByMovieId(index: number, movie: Movie): number {
    return movie.id;
  }

  private setupSubscriptions(): void {
    // Loading state
    this.movieService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    // Error state
    this.movieService.error$
      .pipe(takeUntil(this.destroy$))
      .subscribe(error => this.error = error);

    // Movies and search
    combineLatest([
      this.movieService.movies$,
      this.searchQuery$.pipe(startWith(''))
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([movies, query]) => {
        this.movies = movies;
        this.filteredMovies = this.filterMovies(movies, query);
      });
  }

  private filterMovies(movies: Movie[], query: string): Movie[] {
    if (!query.trim()) {
      return movies;
    }

    const searchTerm = query.toLowerCase();
    return movies.filter(movie =>
      movie.title.toLowerCase().includes(searchTerm) ||
      movie.genres.some(genre => genre.toLowerCase().includes(searchTerm)) ||
      movie.director.toLowerCase().includes(searchTerm) ||
      movie.cast.some(actor => actor.toLowerCase().includes(searchTerm))
    );
  }
}
