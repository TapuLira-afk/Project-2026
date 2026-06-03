import { Component } from '@angular/core';
import { Navbar } from "../../../core/components/navbar/navbar";
import { Board } from "../../../core/components/board/board";

@Component({
  selector: 'app-tab',
  imports: [Navbar, Board],
  templateUrl: './tab.html',
  styleUrl: './tab.scss',
  standalone: true
})
export class Tab {}
