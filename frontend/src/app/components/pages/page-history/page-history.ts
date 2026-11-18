import { Component } from '@angular/core';
import { Navbar } from "../../../core/components/navbar/navbar";
import { HistoryList } from "../../../core/components/history-list/history-list";
import { Sidebar } from "../../../core/components/sidebar/sidebar";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbToastModule } from '@ng-bootstrap/ng-bootstrap';
import { SEARCH_TYPE } from '../../../shared/constants/constants';

@Component({
  selector: 'app-page-history',
  imports: [Navbar, HistoryList, Sidebar, CommonModule, FormsModule, NgbToastModule],
  templateUrl: './page-history.html',
  styleUrl: './page-history.scss',
})
export class PageHistory {
  protected searchType = SEARCH_TYPE[1];

}
