import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildMuseum, type ColliderBox } from '../three/buildMuseum';
import type { ExhibitItem } from '../data/museumData';

export type TableId = 'handbook-table' | 'books-table';

export interface CameraTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
  timestamp: number;
}

interface MuseumCanvasProps {
  pointerLockEnabled: boolean;
  onPointerLockChange: (locked: boolean) => void;
  onSelectExhibit: (exhibit: ExhibitItem) => void;
  onHoverExhibit: (exhibit: ExhibitItem | null) => void;
  onSelectTable: (tableId: TableId) => void;
  onHoverTable: (tableId: TableId | null) => void;
  onPlayerMove: (x: number, z: number, yaw: number) => void;
  cameraTarget: CameraTarget | null;
  modalOpen: boolean;
  virtualMoveRef?: React.MutableRefObject<{ forward: number; right: number }>;
}

export const MuseumCanvas: React.FC<MuseumCanvasProps> = ({
  pointerLockEnabled,
  onPointerLockChange,
  onSelectExhibit,
  onHoverExhibit,
  onSelectTable,
  onHoverTable,
  onPlayerMove,
  cameraTarget,
  modalOpen,
  virtualMoveRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const modalOpenRef = useRef(modalOpen);
  modalOpenRef.current = modalOpen;

  const callbacksRef = useRef({
    onPointerLockChange,
    onSelectExhibit,
    onHoverExhibit,
    onSelectTable,
    onHoverTable,
    onPlayerMove,
  });
  callbacksRef.current = {
    onPointerLockChange,
    onSelectExhibit,
    onHoverExhibit,
    onSelectTable,
    onHoverTable,
    onPlayerMove,
  };

  // Smooth glide state
  const glideRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetYaw: number;
    targetPitch: number;
  }>({
    active: false,
    targetPos: new THREE.Vector3(0, 1.7, 24),
    targetYaw: 0,
    targetPitch: 0,
  });

  // Trigger camera glide when cameraTarget changes
  useEffect(() => {
    if (!cameraTarget) return;
    const pos = new THREE.Vector3(...cameraTarget.position);
    const look = new THREE.Vector3(...cameraTarget.lookAt);
    const dir = look.clone().sub(pos).normalize();
    const yaw = Math.atan2(-dir.x, -dir.z);
    const pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.8, 0.8));
    glideRef.current = {
      active: true,
      targetPos: pos,
      targetYaw: yaw,
      targetPitch: pitch,
    };
  }, [cameraTarget]);

  // Toggle pointer lock when requested
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (pointerLockEnabled && document.pointerLockElement !== el) {
      el.requestPointerLock?.();
    } else if (!pointerLockEnabled && document.pointerLockElement === el) {
      document.exitPointerLock?.();
    }
  }, [pointerLockEnabled]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const isPortrait = container.clientWidth < container.clientHeight;
    const camera = new THREE.PerspectiveCamera(
      isPortrait ? 76 : 65,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    );
    camera.position.set(0, 1.7, 24);
    camera.rotation.order = 'YXZ';

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // PBR Environment Map for realistic bronze, marble & glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.45;
    pmremGenerator.dispose();

    const museum = buildMuseum(scene);

    // Click-to-walk target ring indicator
    const ringGeo = new THREE.RingGeometry(0.24, 0.34, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc89b3c,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const walkRing = new THREE.Mesh(ringGeo, ringMat);
    walkRing.rotation.x = -Math.PI / 2;
    walkRing.visible = false;
    scene.add(walkRing);

    let walkTarget: THREE.Vector3 | null = null;
    let yaw = 0;
    let pitch = 0;

    // Input state
    const keys = new Set<string>();
    let isDragging = false;
    let dragDistance = 0;
    let lastMouseX = 0;
    let lastMouseY = 0;
    const pointerNDC = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let currentHovered: ExhibitItem | null = null;
    let currentHoveredTable: TableId | null = null;

    const findExhibitFromObject = (obj: THREE.Object3D | null): ExhibitItem | null => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur.userData?.exhibitId) {
          return museum.exhibitMap.get(cur.userData.exhibitId) ?? null;
        }
        cur = cur.parent;
      }
      return null;
    };

    const findTableFromObject = (obj: THREE.Object3D | null): TableId | null => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur.userData?.tableId) {
          return cur.userData.tableId as TableId;
        }
        cur = cur.parent;
      }
      return null;
    };

    const canMoveTo = (nx: number, nz: number, colliders: ColliderBox[]): boolean => {
      if (nx < -14.4 || nx > 14.4 || nz < -33.5 || nz > 28.5) return false;
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (nx >= c.minX && nx <= c.maxX && nz >= c.minZ && nz <= c.maxZ) {
          return false;
        }
      }
      return true;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current) return;
      const code = e.code;
      keys.add(code);
      if (code === 'KeyE') {
        if (currentHovered) callbacksRef.current.onSelectExhibit(currentHovered);
        else if (currentHoveredTable) callbacksRef.current.onSelectTable(currentHoveredTable);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };

    const onPointerLockChangeInternal = () => {
      const locked = document.pointerLockElement === container;
      callbacksRef.current.onPointerLockChange(locked);
    };

    let lastTouchTime = 0;

    const handleTapAtClientXY = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const clickNDC = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(clickNDC, camera);

      const hitExhibits = raycaster.intersectObjects(museum.interactables, true);
      if (hitExhibits.length > 0 && hitExhibits[0].distance < 18) {
        const tbl = findTableFromObject(hitExhibits[0].object);
        if (tbl) {
          callbacksRef.current.onSelectTable(tbl);
          return;
        }
        const ex = findExhibitFromObject(hitExhibits[0].object);
        if (ex) {
          callbacksRef.current.onSelectExhibit(ex);
          return;
        }
      }

      // Tap / Click-to-walk on floor
      const hitFloor = raycaster.intersectObjects(museum.walkables, false);
      if (hitFloor.length > 0 && hitFloor[0].distance < 26) {
        const pt = hitFloor[0].point;
        if (canMoveTo(pt.x, pt.z, museum.colliders)) {
          glideRef.current.active = false;
          walkTarget = new THREE.Vector3(pt.x, 1.7, pt.z);
          walkRing.position.set(pt.x, 0.08, pt.z);
          walkRing.visible = true;
        }
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (performance.now() - lastTouchTime < 500) return;
      if (modalOpenRef.current) return;
      if (document.pointerLockElement === container) {
        if (currentHovered) {
          document.exitPointerLock?.();
          callbacksRef.current.onSelectExhibit(currentHovered);
        } else if (currentHoveredTable) {
          document.exitPointerLock?.();
          callbacksRef.current.onSelectTable(currentHoveredTable);
        }
        return;
      }
      isDragging = true;
      dragDistance = 0;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (performance.now() - lastTouchTime < 500) return;
      if (modalOpenRef.current) return;
      const rect = container.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (document.pointerLockElement === container) {
        glideRef.current.active = false;
        yaw -= e.movementX * 0.0022;
        pitch -= e.movementY * 0.0022;
        pitch = THREE.MathUtils.clamp(pitch, -Math.PI / 2.6, Math.PI / 2.6);
        return;
      }

      if (isDragging) {
        glideRef.current.active = false;
        walkTarget = null;
        walkRing.visible = false;
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        dragDistance += Math.hypot(dx, dy);
        yaw += dx * 0.004;
        pitch += dy * 0.003;
        pitch = THREE.MathUtils.clamp(pitch, -Math.PI / 2.6, Math.PI / 2.6);
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (performance.now() - lastTouchTime < 500) return;
      if (modalOpenRef.current) return;
      if (!isDragging) return;
      isDragging = false;

      // Short click (not a drag)
      if (dragDistance < 6) {
        handleTapAtClientXY(e.clientX, e.clientY);
      }
    };

    // Touch support (drag to look around, tap to open exhibit or walk to floor point)
    let touchLastX = 0;
    let touchLastY = 0;
    let touchDragDistance = 0;
    const onTouchStart = (e: TouchEvent) => {
      lastTouchTime = performance.now();
      if (modalOpenRef.current || e.touches.length !== 1) return;
      touchLastX = e.touches[0].clientX;
      touchLastY = e.touches[0].clientY;
      touchDragDistance = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      lastTouchTime = performance.now();
      if (modalOpenRef.current || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchLastX;
      const dy = e.touches[0].clientY - touchLastY;
      touchDragDistance += Math.hypot(dx, dy);
      if (touchDragDistance > 4) {
        glideRef.current.active = false;
      }
      yaw += dx * 0.005;
      pitch += dy * 0.004;
      pitch = THREE.MathUtils.clamp(pitch, -Math.PI / 2.6, Math.PI / 2.6);
      touchLastX = e.touches[0].clientX;
      touchLastY = e.touches[0].clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      lastTouchTime = performance.now();
      if (modalOpenRef.current) return;
      if (touchDragDistance < 14 && e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        handleTapAtClientXY(t.clientX, t.clientY);
      }
    };

    const onResize = () => {
      if (!container) return;
      const portrait = container.clientWidth < container.clientHeight;
      camera.fov = portrait ? 76 : 65;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);
    document.addEventListener('pointerlockchange', onPointerLockChangeInternal);
    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });
    container.addEventListener('touchend', onTouchEnd, { passive: true });

    let animId = 0;
    let lastTime = performance.now();
    let lastMinimapUpdate = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      // Animate pedestals
      for (let i = 0; i < museum.animatedObjects.length; i++) {
        const item = museum.animatedObjects[i];
        item.obj.rotation.y += dt * item.speed;
        if (item.bob) {
          item.obj.position.y = item.baseY + Math.sin(now * 0.002) * 0.03;
        }
      }

      if (walkRing.visible) {
        walkRing.scale.setScalar(1 + Math.sin(now * 0.006) * 0.12);
      }

      // Smooth glide for zone teleport / guided tour
      if (glideRef.current.active) {
        camera.position.lerp(glideRef.current.targetPos, 0.09);
        // Shortest angular interpolation for yaw
        let diffYaw = glideRef.current.targetYaw - yaw;
        while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
        while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
        yaw += diffYaw * 0.1;
        pitch += (glideRef.current.targetPitch - pitch) * 0.1;

        if (
          camera.position.distanceTo(glideRef.current.targetPos) < 0.06 &&
          Math.abs(diffYaw) < 0.02
        ) {
          glideRef.current.active = false;
        }
      } else if (!modalOpenRef.current) {
        // Keyboard WASD / Arrows + Mobile virtual D-pad movement
        const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 8.2 : 5.0;
        let moveForward = virtualMoveRef?.current.forward ?? 0;
        let moveRight = virtualMoveRef?.current.right ?? 0;
        if (keys.has('KeyW') || keys.has('ArrowUp')) moveForward += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) moveForward -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) moveRight += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) moveRight -= 1;

        if (moveForward !== 0 || moveRight !== 0) {
          glideRef.current.active = false;
          walkTarget = null;
          walkRing.visible = false;
          const forwardVec = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
          const rightVec = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
          const delta = new THREE.Vector3()
            .addScaledVector(forwardVec, moveForward)
            .addScaledVector(rightVec, moveRight)
            .normalize()
            .multiplyScalar(speed * dt);

          const nextX = camera.position.x + delta.x;
          const nextZ = camera.position.z + delta.z;
          if (canMoveTo(nextX, camera.position.z, museum.colliders)) {
            camera.position.x = nextX;
          }
          if (canMoveTo(camera.position.x, nextZ, museum.colliders)) {
            camera.position.z = nextZ;
          }
        } else if (walkTarget) {
          const toTarget = walkTarget.clone().sub(camera.position);
          toTarget.y = 0;
          const dist = toTarget.length();
          if (dist < 0.25) {
            walkTarget = null;
            walkRing.visible = false;
          } else {
            toTarget.normalize().multiplyScalar(4.8 * dt);
            const nx = camera.position.x + toTarget.x;
            const nz = camera.position.z + toTarget.z;
            if (canMoveTo(nx, nz, museum.colliders)) {
              camera.position.x = nx;
              camera.position.z = nz;
            } else {
              walkTarget = null;
              walkRing.visible = false;
            }
          }
        }
      }

      camera.rotation.y = yaw;
      camera.rotation.x = pitch;

      // Hover raycast for exhibit or reading table prompt
      if (!modalOpenRef.current) {
        const rayOrigin =
          document.pointerLockElement === container ? new THREE.Vector2(0, 0) : pointerNDC;
        raycaster.setFromCamera(rayOrigin, camera);
        const hits = raycaster.intersectObjects(museum.interactables, true);
        let nextHover: ExhibitItem | null = null;
        let nextTable: TableId | null = null;
        if (hits.length > 0 && hits[0].distance < 12) {
          nextTable = findTableFromObject(hits[0].object);
          if (!nextTable) {
            nextHover = findExhibitFromObject(hits[0].object);
          }
        }
        if (nextHover?.id !== currentHovered?.id) {
          currentHovered = nextHover;
          callbacksRef.current.onHoverExhibit(nextHover);
        }
        if (nextTable !== currentHoveredTable) {
          currentHoveredTable = nextTable;
          callbacksRef.current.onHoverTable(nextTable);
        }
      }

      // Throttled minimap pose update (~12fps)
      if (now - lastMinimapUpdate > 80) {
        lastMinimapUpdate = now;
        callbacksRef.current.onPlayerMove(camera.position.x, camera.position.z, yaw);
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerlockchange', onPointerLockChangeInternal);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [virtualMoveRef]);

  return (
    <div
      ref={containerRef}
      className="museum-canvas-container"
      style={{
        width: '100%',
        height: '100%',
        touchAction: 'none',
        cursor: pointerLockEnabled ? 'none' : 'grab',
      }}
    />
  );
};
