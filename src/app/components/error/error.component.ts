import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-error',
  standalone: true,
  template: `
    <div class="error">
      <div class="error__icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
      </div>
      <h3 class="error__title">Ошибка загрузки</h3>
      <p class="error__message">{{ message }}</p>
      <button class="btn btn--primary" (click)="retry.emit()">
        Попробовать снова
      </button>
    </div>
  `,
  styleUrls: ['./error.component.scss']
})
export class ErrorComponent {
  @Input() message = 'Произошла неизвестная ошибка';
  @Output() retry = new EventEmitter<void>();
}
