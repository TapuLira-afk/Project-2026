import { Component } from '@angular/core';
import { Navbar } from "../../../core/components/navbar/navbar";
import { Board } from "../../../core/components/board/board";
import { Sidebar } from "../../../core/components/sidebar/sidebar";
import { CommonModule } from '@angular/common';
import { NgbToastModule } from '@ng-bootstrap/ng-bootstrap';
import { TaskPrintButton } from '../../../core/components/task-print-button/task-print-button';

@Component({
  selector: 'app-tab',
  imports: [CommonModule, Navbar, Board, Sidebar, NgbToastModule, TaskPrintButton],
  templateUrl: './tab.html',
  styleUrl: './tab.scss',
  standalone: true
})
export class Tab { }
