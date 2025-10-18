import * as THREE from 'three';
import { LoaderService } from '../services/loader.service';
import { MainScene } from './main-scene';
import { InputService } from '../services/input.service';
import { input } from '@angular/core';

import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export class SceneManager {
  private mainScene: MainScene;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private animationFrameId?: number;

  //Post-processing
  private renderPass!: RenderPass;
  private bloomPass!: UnrealBloomPass;
  private composer!: EffectComposer;
  constructor(
    private container: HTMLElement,
    loaderService: LoaderService,
    private inputService: InputService
  ) {
    this.scene = new THREE.Scene();
    this.mainScene = new MainScene(this.scene, inputService);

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
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.camera.position.z = 5;
    this.addBaseLighting();
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.container.clientWidth, this.container.clientHeight),
      1.5, // intensidade
      0.4, // radius
      0.85 // threshold
    );
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloomPass);
    this.renderer.setClearColor(0x000000);
    window.addEventListener('resize', () => this.onResize());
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

  //Metódos de iluminação
  private addBaseLighting() {
    // luz ambiente neutra (iluminação global)
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambient);

    // luz direcional leve (simula fonte distante)
    const directional = new THREE.DirectionalLight(0xffffff, 0.5);
    directional.position.set(5, 10, 2);
    this.scene.add(directional);
  }

  public stop() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
  }

  private render() {
    const delta = 0.016;
    this.mainScene.update(delta);
    this.composer.render();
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
