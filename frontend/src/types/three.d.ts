declare module 'three' {
  export class Scene {
    add(object: any): void;
  }
  
  export class OrthographicCamera {
    constructor(left: number, right: number, top: number, bottom: number, near: number, far: number);
  }
  
  export class WebGLRenderer {
    constructor(params?: any);
    domElement: HTMLCanvasElement;
    setSize(width: number, height: number): void;
    setClearColor(color: number, alpha: number): void;
    render(scene: Scene, camera: any): void;
    dispose(): void;
  }
  
  export class ShaderMaterial {
    constructor(params?: any);
    uniforms: any;
    dispose(): void;
  }
  
  export class PlaneGeometry {
    constructor(width: number, height: number);
    dispose(): void;
  }
  
  export class Mesh {
    constructor(geometry: any, material: any);
  }
  
  export class Vector2 {
    constructor(x: number, y: number);
    set(x: number, y: number): void;
  }
}

