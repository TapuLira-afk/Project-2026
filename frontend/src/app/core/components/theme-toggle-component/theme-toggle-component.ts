import { Component, effect, inject } from '@angular/core';
import { THEME_API } from '../../../shared/tokens/tokens';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
@Component({
  selector: 'app-theme-toggle-component',
  imports: [NgbTooltip],
  templateUrl: './theme-toggle-component.html',
  styleUrl: './theme-toggle-component.scss',
})
export class ThemeToggleComponent {
  themeService = inject(THEME_API);

  // Propiedad para anunciar el cambio de tema (accesibilidad)
  themeAnnouncement: string = '';

  constructor() {
    effect(() => {
      const theme = this.themeService.currentTheme();
      const themeName = theme === 'dark' ? 'oscuro' : 'claro';
      this.themeAnnouncement = `Tema cambiado a ${themeName}`;
      setTimeout(() => this.themeAnnouncement = '', 3000);
    });
  }

  toggleTheme(): void {
    // 1️⃣ Cambiar el tema
    this.themeService.toggleTheme();

    // 2️⃣ Obtener el nuevo tema (la señal currentTheme se invoca como función)
    const currentTheme = this.themeService.currentTheme(); // 'dark' o 'light'
    const themeName = currentTheme === 'dark' ? 'oscuro' : 'claro';

    // 3️⃣ Anunciar el cambio para lectores de pantalla
    this.themeAnnouncement = `Tema cambiado a ${themeName}`;

    // 4️⃣ Limpiar el anuncio después de 3 segundos
    setTimeout(() => {
      this.themeAnnouncement = '';
    }, 3000);
  }
}