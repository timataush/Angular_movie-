import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <header class="header">
      <div class="container">
        <nav class="nav">
          <a routerLink="/" class="nav__logo">
            <div class="logo-icon">🎬</div>
            <h1 class="nav__title">Фильмы.ru</h1>
          </a>

          <div class="nav__actions">
            <button
                class="theme-toggle"
                (click)="toggleTheme()"
                [attr.aria-label]="isDarkTheme ? 'Переключить на светлую тему' : 'Переключить на тёмную тему'"
            >
              {{ isDarkTheme ? '☀️' : '🌙' }}
            </button>
          </div>
        </nav>
      </div>
    </header>
  `,
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  isDarkTheme = false;

  constructor() {
    this.loadTheme();
  }

  toggleTheme() {
    this.isDarkTheme = !this.isDarkTheme;
    this.applyTheme();
    this.saveTheme();
  }

  applyTheme() {
    if (this.isDarkTheme) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  saveTheme() {
    localStorage.setItem('theme', this.isDarkTheme ? 'dark' : 'light');
  }

  loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    this.isDarkTheme = savedTheme === 'dark';
    this.applyTheme();
  }
}