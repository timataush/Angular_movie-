import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';
import { MovieService } from '../../services/movie.service';
import { LoadingComponent } from '../../components/loading/loading.component';
import { ErrorComponent } from '../../components/error/error.component';
import { Movie } from '../../models/movie.interface';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingComponent, ErrorComponent],
  template: `
    <div class="container">
      <app-loading *ngIf="loading"></app-loading>
      
      <app-error 
        *ngIf="error && !loading"
        [message]="error"
        (retry)="onRetry()"
      ></app-error>

      <article *ngIf="movie && !loading && !error" class="movie-detail fade-in">
        <header class="movie-detail__header">
          <button 
            class="btn btn--secondary movie-detail__back"
            (click)="goBack()"
            aria-label="Вернуться к списку фильмов"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m12 19-7-7 7-7"></path>
              <path d="M19 12H5"></path>
            </svg>
            Назад
          </button>
        </header>

        <div class="movie-detail__content">
          <div class="movie-detail__poster">
            <img 
              [src]="movie.poster" 
              [alt]="movie.title"
              class="movie-detail__image"
            >
          </div>

          <div class="movie-detail__info">
            <h1 class="movie-detail__title">{{ movie.title }}</h1>
            
            <div class="movie-detail__meta">
              <span class="movie-detail__year">{{ movie.year }}</span>
              <div class="movie-detail__rating">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                {{ movie.rating }}
              </div>
            </div>

            <div class="movie-detail__genres">
              <span 
                class="movie-detail__genre" 
                *ngFor="let genre of movie.genres"
              >
                {{ genre }}
              </span>
            </div>


            <div class="movie-detail__section">
              <h3>Время просмотра</h3>
              <p>{{ movie.duration }}</p>
            </div>
            
            
            

            <div class="movie-detail__section">
              <h3>Описание</h3>
              <p class="movie-detail__description">{{ movie.description }}</p>
            </div>

            <div class="movie-detail__section">
              <h3>Режиссёр</h3>
              <p>{{ movie.director }}</p>
            </div>

            <div class="movie-detail__section">
              <h3>Бюджет</h3>
              <p>{{ movie.budget }}</p>
            </div>

            <div class="movie-detail__section">
              <h3>В ролях</h3>
              <p class="movie-detail__cast">{{ movie.cast.join(', ') }}</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  `,
  styleUrls: ['./movie-detail.component.scss']
})
export class MovieDetailComponent implements OnInit, OnDestroy {
  movie: Movie | null = null;
  loading = false;
  error: string | null = null;
  
  private destroy$ = new Subject<void>();
  private movieId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private movieService: MovieService
  ) {}

  ngOnInit(): void {
    this.route.params
      .pipe(
        takeUntil(this.destroy$),
        switchMap(params => {
          this.movieId = +params['id'];
          this.loading = true;
          this.error = null;
          return this.movieService.getMovieById(this.movieId);
        })
      )
      .subscribe({
        next: (movie) => {
          this.movie = movie;
          this.loading = false;
        },
        error: (error) => {
          this.error = error;
          this.loading = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onRetry(): void {
    if (this.movieId) {
      this.loading = true;
      this.error = null;
      this.movieService.getMovieById(this.movieId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (movie) => {
            this.movie = movie;
            this.loading = false;
          },
          error: (error) => {
            this.error = error;
            this.loading = false;
          }
        });
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}
