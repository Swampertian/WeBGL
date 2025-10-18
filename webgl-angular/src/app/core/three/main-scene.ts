import * as THREE from 'three';

export class MainScene {
  private scene: THREE.Scene;
  private layers: THREE.Group[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.createLayers();
  }

private createLayers() {
    const layerCount = 5;

    for (let i = 0; i < layerCount; i++) {
      const group = new THREE.Group();

      const starCount = 300 + i * 400;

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

      // Material base (sem brilho artístico ainda)
      const material = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.05 + i * 0.02, // estrelas próximas levemente maiores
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
    this.layers.forEach((g, i) => {
      g.rotation.y += 0.0005 * (i + 1);
      g.rotation.x += 0.0002 * (i % 2 === 0 ? 1 : -1);
    });
  }
}
