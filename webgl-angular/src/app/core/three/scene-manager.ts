import * as THREE from 'three';
import { LoaderService } from '../services/loader.service';
import { MainScene } from './main-scene';

export class SceneManager {
    private mainScene: MainScene;
    private renderer: THREE.WebGLRenderer;
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private animationFrameId?: number;

  constructor(private container: HTMLElement, loaderService: LoaderService) {
    this.scene = new THREE.Scene();
    this.mainScene = new MainScene(this.scene);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    this.camera.position.z = 5;
    this.renderer.setClearColor(0x000000);
    window.addEventListener('resize', () => this.onResize());

    const manager = loaderService.getManager();
    const texLoader = new THREE.TextureLoader(manager);
    texLoader.load('assets/textures/test.jpg', (tex) => {
      console.log('Texture loaded', tex);
    });

  }

  private onResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public start() {
    const animate = () => {
      this.animationFrameId = requestAnimationFrame(animate);
      this.render();
    };
    animate();
  }

  public stop() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
  }

  private render() {
    const delta = 0.016;
    this.mainScene.update(delta);
    this.renderer.render(this.scene, this.camera);
  }

  public getScene() {
    return this.scene;
  }

  public getCamera() {
    return this.camera;
  }

  public getRenderer() {
    return this.renderer;
  }
}
