import { Component, OnDestroy, OnInit } from '@angular/core';
import { LoaderService } from '../../core/services/loader.service';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-loader',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './loader.html',
  styleUrls: ['./loader.scss']
})
export class LoaderComponent implements OnInit, OnDestroy {
  progress = 0;
  private sub?: Subscription;

  constructor(private loader: LoaderService) {}

  ngOnInit() {
    this.sub = this.loader.progress$.subscribe(p => this.progress = p);
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
