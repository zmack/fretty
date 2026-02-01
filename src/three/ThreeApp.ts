import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class ThreeApp {
  private renderer: THREE.WebGLRenderer;
  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;
  private container: HTMLElement;
  private raycaster: THREE.Raycaster;
  private pointer: THREE.Vector2;
  private onFretClick?: (stringIndex: number, fret: number) => void;
  private hitMeshes: THREE.Mesh[] = [];
  private fretboardGroup: THREE.Group;
  private controls: OrbitControls;

  constructor(container: HTMLElement) {
    this.container = container;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.fretboardGroup = new THREE.Group();

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x1a1a2e);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    
    // Position camera for a 3D angled view, offset right to avoid staff overlap
    this.camera.position.set(0, 2, 8);
    this.camera.lookAt(-1, 0, 0);

    this.scene = new THREE.Scene();
    this.scene.add(this.fretboardGroup);

    // Setup orbit controls for mouse/touch rotation
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(-1, 0, 0); // Look at center of fretboard
    this.controls.minDistance = 3;
    this.controls.maxDistance = 15;
    this.controls.maxPolarAngle = Math.PI * 0.85; // Prevent flipping under
    this.controls.minPolarAngle = Math.PI * 0.15; // Prevent flipping over

    this.setupLighting();
    this.setupEventListeners();
    this.resize();
  }

  private setupLighting(): void {
    // Ambient light for base illumination
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambient);

    // Main directional light (from above-front)
    const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
    mainLight.position.set(5, 8, 10);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    this.scene.add(mainLight);

    // Fill light from the side
    const fillLight = new THREE.DirectionalLight(0xffffee, 0.3);
    fillLight.position.set(-5, 3, 5);
    this.scene.add(fillLight);

    // Subtle rim light from behind
    const rimLight = new THREE.DirectionalLight(0xeeeeff, 0.2);
    rimLight.position.set(0, -2, -5);
    this.scene.add(rimLight);
  }

  private setupEventListeners(): void {
    window.addEventListener('resize', () => this.resize());

    const canvas = this.renderer.domElement;

    canvas.addEventListener('click', (e) => this.handlePointer(e.clientX, e.clientY));
    canvas.addEventListener(
      'touchend',
      (e) => {
        e.preventDefault();
        if (e.changedTouches.length > 0) {
          const touch = e.changedTouches[0];
          this.handlePointer(touch.clientX, touch.clientY);
        }
      },
      { passive: false }
    );
  }

  private handlePointer(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersects = this.raycaster.intersectObjects(this.hitMeshes);

    if (intersects.length > 0 && this.onFretClick) {
      const hit = intersects[0].object;
      const userData = hit.userData as { stringIndex: number; fret: number };
      this.onFretClick(userData.stringIndex, userData.fret);
    }
  }

  resize(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  resetView(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    if (width < height) {
      // Portrait mode (phone)
      this.camera.position.set(0, 4, 10);
    } else {
      // Landscape mode
      this.camera.position.set(0, 2, 8);
    }
    this.controls.target.set(-1, 0, 0);
    this.controls.update();
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  getFretboardGroup(): THREE.Group {
    return this.fretboardGroup;
  }

  setHitMeshes(meshes: THREE.Mesh[]): void {
    this.hitMeshes = meshes;
  }

  setFretClickHandler(handler: (stringIndex: number, fret: number) => void): void {
    this.onFretClick = handler;
  }

  render(): void {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  animate(): void {
    const loop = () => {
      requestAnimationFrame(loop);
      this.render();
    };
    loop();
  }
}
