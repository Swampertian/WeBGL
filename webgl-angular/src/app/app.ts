import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SceneManager } from './core/three/scene-manager';
import { LoaderService } from './core/services/loader.service';
import { Subscription } from 'rxjs';
import { timer } from 'rxjs';
import { LoaderComponent } from './components/loader/loader';
@Component({
  selector: 'app-root',
  imports: [CommonModule,LoaderComponent],
  standalone: true,
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App implements AfterViewInit, OnDestroy {
  @ViewChild('canvasContainer', { static: true }) containerRef!: ElementRef<HTMLDivElement>;
  ready = false;
  private sceneManager?: SceneManager;
  private sub?: Subscription;

  constructor(private loader: LoaderService) {}

  ngAfterViewInit() {
    this.loader.simulateLoading();
    this.sceneManager = new SceneManager(this.containerRef.nativeElement,this.loader);

    // observa quando terminar o carregamento
    this.sub = this.loader.done$.subscribe(done => {
      if (done) {
        timer(3500).subscribe(() => {
          this.ready = true;
          this.sceneManager?.start();
        });
      }
    });
  }

  ngOnDestroy() {
    this.sceneManager?.stop();
    this.sub?.unsubscribe();
  }
}
