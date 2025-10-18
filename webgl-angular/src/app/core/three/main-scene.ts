import * as THREE from 'three';
import { InputService, MousePosition } from '../services/input.service';



export class MainScene {
  private scene: THREE.Scene;
  private layers: THREE.Group[] = [];
  private mousePos: MousePosition = { x: 0, y: 0 };
  private nebula?: { mesh: THREE.Mesh; material: THREE.ShaderMaterial };
  constructor(scene: THREE.Scene, private input: InputService) {
    this.scene = scene;
    this.createLayers();
    this.createSuns();
    this.listenToMouse();
  }
  private listenToMouse() {
    this.input.mouse$.subscribe((pos) => {
      this.mousePos = pos;
    });
  }


  private createSuns() {
    const sunCount = 1; 
    const spread = 50; 

    for (let i = 0; i < sunCount; i++) {
        const size = 3;
        const geometry = new THREE.SphereGeometry(size, 64, 64);
        const colorOptions = [0xffdd88, 0xffcc55, 0xffeeaa, 0xffbbaa];
        const color = new THREE.Color(colorOptions[Math.floor(Math.random() * colorOptions.length)]);
        
        const material = new THREE.MeshBasicMaterial({
            color,
            transparent: false,
            opacity: 0.9,
        });
        
        const sun = new THREE.Mesh(geometry, material);
        
        if (i === 0) {
            sun.position.set(0, 0, -10); // centralizado
        } else {
            sun.position.set(
                (Math.random() - 0.5) * spread,
                (Math.random() - 0.5) * spread,
                (Math.random() - 0.5) * 20 - 10
            );
        }

        // cria luz real emitida pelo sol
        const intensity = i === 0 ? 3.5 : 1.5;
        const light = new THREE.PointLight(color, intensity, 100);
        light.position.copy(sun.position);


        this.scene.add(sun);
        this.scene.add(light);
    }
 }

  private createLayers() {
    const layerCount = 5;

    for (let i = 0; i < layerCount; i++) {
      const group = new THREE.Group();
      const starCount = 300 + i * 200;
      // Área de dispersão (quanto maior o índice, mais largo o campo)
      const spread = 20 + i * 15;
      // Geometria e posições
      const positions = new Float32Array(starCount * 3);
      for (let j = 0; j < starCount; j++) {
        positions[j * 3] = (Math.random() - 0.5) * spread;
        positions[j * 3 + 1] = (Math.random() - 0.5) * spread;
        positions[j * 3 + 2] = (Math.random() - 0.5) * spread - i * 10;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const original = positions.slice();
      (geometry as any).userData = { originalPositions: original };
      const colorPalette = [0xffffff, 0xaaddff, 0xfff5a8, 0x88ccff, 0xffcc88];
      const material = new THREE.PointsMaterial({
        color: colorPalette[i % colorPalette.length],
        size: 0.05 + i * 0.02,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });

      // Mesh de pontos
      const stars = new THREE.Points(geometry, material);

      // Adiciona o grupo à cena e à lista
      group.add(stars);
      this.layers.push(group);
      this.scene.add(group);
    }
  }
  update(delta: number) {
    // movimentação lenta das camadas
    this.layers.forEach((group, index) => {
      group.rotation.y += 0.0005 * (index + 1);
      group.rotation.x += 0.0002 * (index % 2 === 0 ? 1 : -1);
    });

   
    const mouseVector = new THREE.Vector3(this.mousePos.x, this.mousePos.y, 0);
    const strength = 4.0; 
    const radius = 1.2; 
    const returnSpeed = 0.05;
    this.layers.forEach((layer) => {
      layer.children.forEach((obj) => {
        if (obj instanceof THREE.Points) {
          const geometry = obj.geometry as THREE.BufferGeometry;
          const positions = geometry.attributes['position'] as THREE.BufferAttribute;
          const count = positions.count;
          const originals = (geometry as any).userData.originalPositions as Float32Array;
          for (let i = 0; i < count; i++) {
            const ox = originals[i * 3];
            const oy = originals[i * 3 + 1];
            const oz = originals[i * 3 + 2];

            let x = positions.getX(i);
            let y = positions.getY(i);
            let z = positions.getZ(i);

            const dx = x / 50 - mouseVector.x;
            const dy = y / 50 - mouseVector.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < radius) {
              const force = (radius - dist) * strength;
              x += dx * force * delta;
              y += dy * force * delta;
            }
            x += (ox - x) * returnSpeed;
            y += (oy - y) * returnSpeed;
            z += (oz - z) * returnSpeed;

            positions.setXYZ(i, x, y, z);
          }

          // brilho pulsante (flicker)
          this.layers.forEach(layer => {
            layer.children.forEach(obj => {
                if (obj instanceof THREE.Points) {
                    const mat = obj.material as THREE.PointsMaterial;
                    const t = performance.now() * 0.001;
                    const baseOpacity = 1 + 0.4 * Math.sin(t + obj.id);
                    mat.opacity = baseOpacity;
                }
            });
          });

          positions.needsUpdate = true;
        }
      });
    });
  }
}
