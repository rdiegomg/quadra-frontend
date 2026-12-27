import {
  BackSide,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Shape,
  SphereGeometry,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RingState } from './ring-state';

/** Medidas del isotipo: arcos de radio 300 y trazo 66, con las puntas a 13,4° de cada eje. */
const HALF = 33 / 300;
const INSET = (13.4 * Math.PI) / 180;
/** La cola nace en la línea central del arco y termina apenas afuera. */
const TAIL_FROM = Math.SQRT1_2;
const TAIL_TO = 306 / 300;

const DEPTH = 0.15;
const BEVEL = 0.032;
const FOV = 28;

/** Los cuatro colores del logo sobre negro, empezando arriba a la derecha. */
const COLORS = ['#ffffff', '#a95a39', '#d58d67', '#d9dee4'];
/** El arco del que sale la cola de la Q. */
const TAIL_ARC = 1;

/** De dónde viene cada arco antes de armarse el círculo. */
const DRIFT = [
  { x: 0.5, y: 0.72, z: 0.3, rx: 0.5, ry: -0.5, rz: -0.55 },
  { x: 0.62, y: -0.5, z: -0.4, rx: -0.6, ry: -0.5, rz: 0.8 },
  { x: -0.5, y: -0.74, z: 0.4, rx: -0.5, ry: 0.6, rz: -0.6 },
  { x: -0.62, y: 0.46, z: -0.3, rx: 0.6, ry: 0.6, rz: 0.75 },
];

/** Le da cuerpo a una silueta del logo. El bisel va hacia adentro para no engordar el trazo. */
function solid(shape: Shape): ExtrudeGeometry {
  const geometry = new ExtrudeGeometry(shape, {
    depth: DEPTH - 2 * BEVEL,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
    bevelOffset: -BEVEL,
    bevelSegments: 10,
    curveSegments: 64,
  });
  return geometry.translate(0, 0, BEVEL - DEPTH / 2) as ExtrudeGeometry;
}

function arcShape(i: number): Shape {
  const from = Math.PI / 2 - i * (Math.PI / 2) - INSET;
  const to = from - (Math.PI / 2 - 2 * INSET);
  const shape = new Shape();
  shape.absarc(0, 0, 1 + HALF, from, to, true);
  shape.absarc(Math.cos(to), Math.sin(to), HALF, to, to - Math.PI, true);
  shape.absarc(0, 0, 1 - HALF, to, from, false);
  shape.absarc(Math.cos(from), Math.sin(from), HALF, from + Math.PI, from, true);
  return shape;
}

/** La cola se dibuja desde su nacimiento, así puede crecer desde ahí. */
function tailShape(): Shape {
  const down = -Math.PI / 4;
  const end = TAIL_TO - TAIL_FROM;
  const shape = new Shape();
  shape.absarc(0, 0, HALF, down - Math.PI / 2, down + Math.PI / 2, true);
  shape.absarc(end, -end, HALF, down + Math.PI / 2, down - Math.PI / 2, true);
  shape.closePath();
  return shape;
}

/** Luz de estudio: un cuarto claro con dos paneles grandes, que marcan los bordes sin manchar. */
function studio(renderer: WebGLRenderer): Texture {
  const scene = new Scene();
  const room = new MeshBasicMaterial({ color: '#a4a6aa', side: BackSide });
  scene.add(new Mesh(new SphereGeometry(20, 32, 16), room));
  const panel = (w: number, h: number, pos: [number, number, number], light: number) => {
    const color = new Color(light, light, light);
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color, side: DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel(16, 8, [-4, 12, 6], 3);
  panel(5, 14, [-13, 0, 4], 2);
  const pmrem = new PMREMGenerator(renderer);
  const map = pmrem.fromScene(scene, 0.04).texture;
  pmrem.dispose();
  clear(scene);
  return map;
}

function clear(root: Scene | Group): void {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    o.material.dispose();
  });
}

/**
 * El isotipo de Quadra en volumen, centrado en su lienzo. No sabe nada de Angular: recibe un estado
 * y lo dibuja. Una unidad del mundo equivale a un píxel de CSS en el plano del anillo.
 */
export class RingScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 10, 10_000);
  private readonly ring = new Group();
  private readonly arcs: Group[];
  private readonly tail: Mesh;
  private readonly offset = new Vector3();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = NeutralToneMapping;
    this.scene.environment = studio(this.renderer);
    const key = new DirectionalLight('#ffffff', 1.1);
    key.position.set(-0.6, 1, 1.4);
    this.scene.add(this.ring, key);

    // Laca, no metal: el metal refleja lo que tiene alrededor y cambia el color del logo.
    const lacquer = COLORS.map(
      (color) =>
        new MeshPhysicalMaterial({
          color,
          roughness: 0.55,
          specularIntensity: 0.4,
          clearcoat: 0.18,
          clearcoatRoughness: 0.2,
        }),
    );
    this.arcs = COLORS.map((_, i) => new Group().add(new Mesh(solid(arcShape(i)), lacquer[i])));
    this.tail = new Mesh(solid(tailShape()), lacquer[TAIL_ARC]);
    this.tail.position.set(TAIL_FROM, -TAIL_FROM, 0);
    this.arcs[TAIL_ARC].add(this.tail);
    this.ring.add(...this.arcs);
  }

  resize(width: number, height: number): void {
    // En pantallas comunes se dibuja algo más grande para que los bordes no queden dentados.
    this.renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio || 1, 1.5), 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.position.z = height / (2 * Math.tan((FOV * Math.PI) / 360));
    this.camera.far = this.camera.position.z * 3;
    this.camera.near = this.camera.position.z / 20;
    this.camera.updateProjectionMatrix();
  }

  render(state: RingState): void {
    this.ring.rotation.set(state.rx, state.ry, state.rz);
    this.ring.scale.setScalar(state.r);

    this.arcs.forEach((arc, i) => {
      const d = DRIFT[i];
      const e = state.explode;
      // Cada arco gira sobre su propio centro, no sobre el del anillo.
      const a = Math.PI / 4 - i * (Math.PI / 2);
      const middle = this.offset.set(Math.cos(a), Math.sin(a), 0);
      arc.rotation.set(d.rx * e, d.ry * e, d.rz * e);
      arc.position.copy(middle).applyEuler(arc.rotation).negate().add(middle);
      arc.position.add(this.offset.set(d.x * e, d.y * e, d.z * e));
    });
    this.tail.visible = state.tail > 0.01;
    this.tail.scale.setScalar(Math.max(state.tail, 0.01));
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    clear(this.ring);
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
