import { Component } from '@angular/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  template: `
    <div class="loading">
      <div class="loading__spinner"></div>
      <p class="loading__text">Загрузка фильмов...</p>
    </div>
  `,
  styleUrls: ['./loading.component.scss']
})
export class LoadingComponent {}
