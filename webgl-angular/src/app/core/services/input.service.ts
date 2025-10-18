import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface MousePosition {
  x: number;
  y: number;
}

@Injectable({ providedIn: 'root' })
export class InputService {
  private mousePos = new BehaviorSubject<MousePosition>({ x: 0, y: 0 });
  public mouse$ = this.mousePos.asObservable();

  constructor() {
    window.addEventListener('mousemove', (event) => {
      // converte posição para intervalo [-1, 1]
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = -(event.clientY / window.innerHeight) * 2 + 1;
      this.mousePos.next({ x, y });
    });
  }
}
