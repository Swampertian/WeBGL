import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoaderService {
  private manager: THREE.LoadingManager;
  public progress$ = new BehaviorSubject<number>(0);
  public done$ = new BehaviorSubject<boolean>(false);

  constructor() {
    this.manager = new THREE.LoadingManager();

    this.manager.onProgress = (_, itemsLoaded, itemsTotal) => {
      const progress = (itemsLoaded / itemsTotal) * 100;
      this.progress$.next(progress);
    };

    this.manager.onLoad = () => {
      this.done$.next(true);
    };
  }

  getManager(): THREE.LoadingManager {
    return this.manager;
  }
  simulateLoading() {
  let progress = 0;

  // intervalo de simulação
  const interval = setInterval(() => {
    progress += 5; // avança 5% por ciclo
    this.progress$.next(progress);

    if (progress >= 100) {
      clearInterval(interval);
      this.done$.next(true);
    }
  }, 150); 
}

}
