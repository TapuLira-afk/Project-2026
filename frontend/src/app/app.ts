import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ToastsContainer } from "./core/components/toasts-container/toasts-container";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, ToastsContainer],
  templateUrl: './app.html',
  styleUrl: './app.scss',

})
export class App {
  readonly title = signal('frontend');
}
