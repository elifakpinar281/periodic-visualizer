import { CanvasTexture, SRGBColorSpace } from 'three';

const SIZE = 256;

interface Leaf {
  x: number;
  y: number;
  length: number;
  angle: number;
  phase: number;
}

export class Sunlight {
  readonly texture: CanvasTexture;
  private readonly canvas = document.createElement('canvas');
  private readonly leaves: Leaf[] = [];
  private lastDraw = -1;

  constructor() {
    this.canvas.width = SIZE;
    this.canvas.height = SIZE;
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    for (let stem = 0; stem < 3; stem++) {
      for (let i = 0; i < 9; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        this.leaves.push({ x: 196 + stem * 17 - i * (5 + stem * 3), y: 232 - i * 17 - stem * 9, length: 30 - i * 1.6, angle: -1.9 + side * 0.95 + stem * 0.2, phase: stem * 2 + i * 0.35 });
      }
    }
    this.draw(0);
  }

  draw(time: number) {
    if (time - this.lastDraw < 0.05 && this.lastDraw >= 0) {
      return;
    }
    this.lastDraw = time;
    const pen = this.canvas.getContext('2d');
    if (!pen) {
      return;
    }
    pen.filter = 'none';
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, SIZE, SIZE);
    pen.filter = 'blur(1.6px)';
    pen.fillStyle = '#fff';
    for (let column = 0; column < 3; column++) {
      for (let row = 0; row < 3; row++) {
        pen.fillRect(58 + column * 49, 44 + row * 58, 43, 52);
      }
    }
    pen.filter = 'blur(2.6px)';
    pen.fillStyle = 'rgba(0, 0, 0, 0.82)';
    for (const leaf of this.leaves) {
      const wind = Math.sin(time * 0.8 + leaf.phase) * 0.07 + Math.sin(time * 0.37 + leaf.phase * 2) * 0.05;
      pen.save();
      pen.translate(leaf.x + wind * 26, leaf.y);
      pen.rotate(leaf.angle + wind);
      pen.beginPath();
      pen.ellipse(leaf.length / 2, 0, leaf.length / 2, leaf.length * 0.19, 0, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
    this.texture.needsUpdate = true;
  }
}
