import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Movie } from '../../models/movie.interface';

@Component({
  selector: 'app-movie-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="movie-card fade-in" [routerLink]="['/movie', movie.id]">
      <div class="movie-card__poster">
        <img 
          [src]="movie.poster" 
          [alt]="movie.title"
          class="movie-card__image"
          loading="lazy"
        >
        <div class="movie-card__overlay">
          <div class="movie-card__rating">
            <span class="movie-card__rating-value">{{ movie.rating }}</span>
          </div>
        </div>
      </div>
      
      <div class="movie-card__content">
        <h3 class="movie-card__title">{{ movie.title }}</h3>
        <p class="movie-card__year">{{ movie.year }}</p>
        <div class="movie-card__genres">
          <span 
            class="movie-card__genre" 
            *ngFor="let genre of movie.genres.slice(0, 2)"
          >
            {{ genre }}
          </span>
        </div>
      </div>
    </article>
  `,
  styleUrls: ['./movie-card.component.scss']
})
export class MovieCardComponent {
  @Input() movie!: Movie;
}
