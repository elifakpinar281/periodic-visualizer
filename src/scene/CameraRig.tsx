import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Raycaster } from 'three';
import { useAppStore } from '../store';
import type { SheetId } from '../types';
import { getTilePositionOf, NOTE_WIDTH, SHEET_WIDTH, SMALL_SCREEN, STAGE_Z, TABS_WIDTH } from './layout';
import { approach, curtain, pointer } from './pointer';

const DIVE_SECONDS = 0.8;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const views: Record<SheetId, [number, number]> = {
  intro: [4.3, 0.2],
  story: [4.6, 0.26],
  touch: [3.5, 0.32],
  heat: [4.2, 0.14],
  crystal: [3.5, 0.24],
  electrons: [3.5, 0.12],
  nucleus: [4.8, 0.2],
  light: [5.4, 0.08],
  weight: [3.1, 0.42],
  numbers: [4.6, 0.3],
  combine: [3.7, 0.2],
};

interface RigState {
  shown: string | null; 
  dive: number; 
  x: number;
  y: number;
  distance: number;
  goalX: number;
  goalY: number;
  goalDistance: number;
  angle: number;
  goalAngle: number;
  height: number;
  goalHeight: number;
  zoom: number;
  shiftX: number;
  shiftY: number;
  hasOpened: boolean;
  fit: number;
}

export function CameraRig({ onArrive }: { onArrive: (symbol: string | null) => void }) {
  const gl = useThree((state) => state.gl);
  const selected = useAppStore((state) => state.selected);
  const sheet = useAppStore((state) => state.sheet);
  const isLessonOpen = useAppStore((state) => state.openPaper === 'lesson');
  const raycaster = useRef(new Raycaster());
  const rig = useRef<RigState>({
    shown: null, dive: -1, x: 1.5, y: -1, distance: 2, goalX: 1.5, goalY: -1, goalDistance: 2,
    angle: 0.5, goalAngle: 0.5, height: 0.2, goalHeight: 0.2, zoom: 1, shiftX: 0, shiftY: 0, hasOpened: false, fit: 0,
  });

  useEffect(() => {
    if (rig.current.shown !== selected) {
      rig.current.dive = 0;
    }
  }, [selected]);

  useEffect(() => {
    rig.current.zoom = 1;
    rig.current.goalHeight = views[sheet][1];
    rig.current.goalAngle += 0.55; 
  }, [sheet]);

  useEffect(() => {
    const [x, y] = getTilePositionOf('Au');
    Object.assign(rig.current, { x, y, goalX: x, goalY: y });
    const timer = window.setTimeout(() => {
      rig.current.hasOpened = true;
      rig.current.goalX = 0;
      rig.current.goalY = 0;
      rig.current.goalDistance = 99;
    }, reducedMotion ? 0 : 1900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const canvas = gl.domElement;
    const fingers = new Map<number, { x: number; y: number }>();
    let spread = 0;

    function handleDown(event: PointerEvent) {
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      spread = 0;
    }
    function handleUp(event: PointerEvent) {
      fingers.delete(event.pointerId);
      spread = 0;
    }
    function handleMove(event: PointerEvent) {
      const box = canvas.getBoundingClientRect();
      pointer.screen.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
      const last = fingers.get(event.pointerId);
      if (!last) {
        return;
      }
      const dx = event.clientX - last.x;
      const dy = event.clientY - last.y;
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const state = rig.current;
      if (fingers.size === 2) {
        const [a, b] = [...fingers.values()];
        const newSpread = Math.hypot(a.x - b.x, a.y - b.y);
        if (spread > 0) {
          zoomBy(spread / newSpread);
        }
        spread = newSpread;
      } else if (state.shown === null) {
        const unitsPerPixel = (state.distance * 0.8) / box.height;
        state.goalX -= dx * unitsPerPixel;
        state.goalY += dy * unitsPerPixel;
      } else {
        state.goalAngle -= dx * 0.008;
        state.goalHeight = Math.min(Math.max(state.goalHeight + dy * 0.005, -0.05), 1.35);
      }
    }
    function zoomBy(factor: number) {
      const state = rig.current;
      if (state.shown === null) {
        const before = state.goalDistance;
        state.goalDistance = Math.max(before * factor, 2.4);
        const share = 1 - state.goalDistance / before;
        const halfHeight = before * 0.4;
        state.goalX += pointer.screen.x * halfHeight * (canvas.clientWidth / canvas.clientHeight) * share;
        state.goalY += pointer.screen.y * halfHeight * share;
      } else {
        state.zoom = Math.min(Math.max(state.zoom * factor, 0.36), 1.6);
      }
    }
    function handleWheel(event: WheelEvent) {
      event.preventDefault();
      zoomBy(Math.exp(event.deltaY * 0.0012));
    }
    canvas.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    window.addEventListener('pointermove', handleMove);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      canvas.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      window.removeEventListener('pointermove', handleMove);
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [gl]);

  useFrame((frame, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const state = rig.current;
    const camera = frame.camera as PerspectiveCamera;
    const { width, height } = frame.size;
    const isSmall = width < SMALL_SCREEN;

    if (state.dive >= 0) {
      state.dive += reducedMotion ? 1 : delta;
      if (state.shown === null && selected) {
        const [x, y] = getTilePositionOf(selected);
        state.goalX = x;
        state.goalY = y;
        state.goalDistance = 1.2;
      }
      curtain.value = Math.max(curtain.value, Math.min(Math.max((state.dive / DIVE_SECONDS - 0.45) / 0.5, 0), 1));
      if (state.dive >= DIVE_SECONDS) {
        const isFirst = state.shown === null;
        state.dive = -1;
        state.shown = selected;
        if (selected) {
          state.distance = isFirst ? 1.6 : 2.6;
          state.zoom = 1;
          state.angle = state.goalAngle - 1.1;
          state.height = 0.6;
        } else {
          state.x = state.goalX;
          state.y = state.goalY;
          state.distance = 5;
          state.goalX = 0;
          state.goalY = 0;
          state.goalDistance = 99;
        }
        onArrive(selected);
      }
    } else {
      curtain.value = approach(curtain.value, 0, 2.6, delta);
    }

    if (state.shown === null) {
      const taken = isLessonOpen ? SHEET_WIDTH : NOTE_WIDTH + 30;
      const freeShare = isSmall ? 1 : (width - taken) / width;
      const fit = Math.max(12.6 / 0.8, 19.6 / (0.8 * (width / height) * freeShare));
      if (state.fit !== fit) {
        state.goalDistance = state.hasOpened && state.fit > 0 && state.dive < 0 ? 99 : state.goalDistance;
        state.fit = fit;
      }
      state.goalDistance = Math.min(state.goalDistance, fit);
      const looseness = 1 - state.goalDistance / fit;
      state.goalX = Math.min(Math.max(state.goalX, -9.5 * looseness), 9.5 * looseness);
      state.goalY = Math.min(Math.max(state.goalY, -5.5 * looseness), 5.5 * looseness);
      const speed = state.dive >= 0 ? 4.5 : state.goalDistance > 8 && state.distance < fit * 0.97 ? 1.5 : 6;
      state.x = approach(state.x, state.goalX, speed, delta);
      state.y = approach(state.y, state.goalY, speed, delta);
      state.distance = approach(state.distance, state.goalDistance, speed, delta);
      const tilt = reducedMotion ? 0 : state.distance * 0.045;
      state.angle = approach(state.angle, pointer.screen.x * tilt, 3, delta);
      state.height = approach(state.height, pointer.screen.y * tilt * 0.7, 3, delta);
      const openShift = Math.min(state.distance / fit, 1);
      const middle = state.y - 0.75 * openShift * openShift; // makes room for the workbench
      camera.position.set(state.x + state.angle, middle + state.height, state.distance);
      camera.lookAt(state.x, middle, 0);
      const goalShift = isSmall ? 0 : ((isLessonOpen ? SHEET_WIDTH : -(NOTE_WIDTH + 10)) / 2) * openShift;
      state.shiftX = state.hasOpened && state.dive < 0 ? approach(state.shiftX, goalShift, 4, delta) : goalShift;
      state.shiftY = isSmall ? height * 0.14 * openShift : 0;
    } else {
      if (!reducedMotion) {
        state.goalAngle += delta * 0.045;
      }
      const freeWidth = width - SHEET_WIDTH - TABS_WIDTH; // space next to the papers
      const goal = views[sheet][0] * state.zoom * (isSmall ? 1.35 : Math.min(Math.max((640 / freeWidth) * (height / 768), 1), 1.75));
      state.distance = approach(state.distance, goal, 2.4, delta);
      state.angle = approach(state.angle, state.goalAngle, 3.2, delta);
      state.height = approach(state.height, state.goalHeight, 3, delta);
      const flat = Math.cos(state.height) * state.distance;
      const lookY = -0.12;
      camera.position.set(Math.sin(state.angle) * flat, Math.max(Math.sin(state.height) * state.distance + lookY, -0.7), STAGE_Z + Math.cos(state.angle) * flat);
      camera.lookAt(0, lookY, STAGE_Z);
      const goalX = isSmall ? 0 : (SHEET_WIDTH + TABS_WIDTH) / 2;
      state.shiftX = approach(state.shiftX, goalX, 4, delta);
      state.shiftY = approach(state.shiftY, isSmall ? height * 0.24 : 0, 4, delta);
    }
    camera.setViewOffset(width, height, state.shiftX, state.shiftY, width, height);
    camera.updateMatrixWorld();
    raycaster.current.setFromCamera(pointer.screen, camera);
    pointer.rayStart.copy(raycaster.current.ray.origin);
    pointer.rayDirection.copy(raycaster.current.ray.direction);
  }, -1);

  return null;
}
