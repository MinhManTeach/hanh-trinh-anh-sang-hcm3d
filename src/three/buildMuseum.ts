import * as THREE from 'three';
import { EXHIBITS, type ExhibitItem } from '../data/museumData';
import {
  createArtifactPedestal,
  createLotusMesh,
  createPlanterMesh,
} from './artifacts';
import {
  createBannerTexture,
  createBronzeDrumTexture,
  createExhibitPanelTexture,
  createHandbookCoverTexture,
  createSkyDomeTexture,
  createTablePlacardTexture,
  createTravertineTexture,
  createWoodTexture,
} from './textures';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface MuseumSceneData {
  interactables: THREE.Object3D[];
  walkables: THREE.Object3D[];
  colliders: ColliderBox[];
  animatedObjects: { obj: THREE.Object3D; speed: number; bob?: boolean; baseY: number }[];
  exhibitMap: Map<string, ExhibitItem>;
}

/**
 * Creates a signboard texture for the Grand Entrance Gate.
 */
function createGateSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5C110E';
  ctx.fillRect(0, 0, 1024, 192);

  ctx.strokeStyle = '#E5BA5B';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 1004, 172);
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 984, 152);

  ctx.fillStyle = '#FFE394';
  ctx.font = 'bold 42px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KHÔNG GIAN VĂN HÓA HỒ CHÍ MINH', 512, 95);

  ctx.fillStyle = '#F5D798';
  ctx.font = 'italic 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('✦ HÀNH TRÌNH ÁNH SÁNG · DI SẢN MUÔN ĐỜI ✦', 512, 142);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildMuseum(scene: THREE.Scene): MuseumSceneData {
  const interactables: THREE.Object3D[] = [];
  const walkables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const animatedObjects: { obj: THREE.Object3D; speed: number; bob?: boolean; baseY: number }[] = [];
  const exhibitMap = new Map<string, ExhibitItem>();

  EXHIBITS.forEach((ex) => exhibitMap.set(ex.id, ex));

  // 0. 360° Painted Sky & Mountain Horizon Dome
  scene.background = new THREE.Color(0xd9c7b2);
  scene.fog = new THREE.FogExp2(0xe8decb, 0.0085);

  const skyTex = createSkyDomeTexture();
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(82, 36, 24),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  skyDome.position.set(0, -4, 0);
  scene.add(skyDome);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xfff6e5, 0x6b5344, 0.95);
  hemiLight.position.set(0, 25, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffeed2, 1.35);
  sunLight.position.set(16, 28, 22);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 85;
  sunLight.shadow.camera.left = -28;
  sunLight.shadow.camera.right = 28;
  sunLight.shadow.camera.top = 35;
  sunLight.shadow.camera.bottom = -35;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Warm museum interior point lights
  [
    [0, 4.6, 8, 12],
    [0, 4.6, -2, 12],
    [0, 4.6, -12, 12],
    [-10.5, 4.3, 6, 15],
    [10.5, 4.3, 6, 15],
    [-10.5, 4.3, -8, 15],
    [10.5, 4.3, -8, 15],
    [0, 5.4, -25, 22],
  ].forEach(([lx, ly, lz, intensity]) => {
    const pt = new THREE.PointLight(0xffead0, intensity, 22, 1.5);
    pt.position.set(lx, ly, lz);
    scene.add(pt);
  });

  // Materials
  const travertineTex = createTravertineTexture();
  const woodTex = createWoodTexture();
  const drumTex = createBronzeDrumTexture();

  const floorMat = new THREE.MeshPhysicalMaterial({
    map: travertineTex,
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e7, roughness: 0.65 });
  const wainscotMat = new THREE.MeshStandardMaterial({
    color: 0x3b261a,
    map: woodTex,
    roughness: 0.5,
  });
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45 });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xd4a545,
    metalness: 0.82,
    roughness: 0.24,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x821814, roughness: 0.65 });
  const stonePathMat = new THREE.MeshStandardMaterial({ color: 0xdcd2c0, roughness: 0.55 });
  const roofTileMat = new THREE.MeshStandardMaterial({ color: 0x7a281b, roughness: 0.55 });

  const addBox = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    collide = false,
    castShadow = true
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    scene.add(mesh);
    if (collide) {
      colliders.push({
        minX: x - w / 2 - 0.35,
        maxX: x + w / 2 + 0.35,
        minZ: z - d / 2 - 0.35,
        maxZ: z + d / 2 + 0.35,
      });
    }
    return mesh;
  };

  // 1. COURTYARD (Sân Vườn Sen & Cổng Khởi Nguyên, z: 12..30)
  const courtyardGround = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 34),
    new THREE.MeshStandardMaterial({ color: 0x4f6d46, roughness: 0.9 })
  );
  courtyardGround.rotation.x = -Math.PI / 2;
  courtyardGround.position.set(0, -0.02, 22);
  courtyardGround.receiveShadow = true;
  scene.add(courtyardGround);

  // Central stone promenade in courtyard
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.1, 19.5), stonePathMat);
  walkway.position.set(0, 0.03, 21.2);
  walkway.receiveShadow = true;
  scene.add(walkway);
  walkables.push(walkway);

  // Brass inlay border along courtyard walkway
  [-3.4, 3.4].forEach((wx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.11, 19.2), bronzeMat);
    strip.position.set(wx, 0.032, 21.2);
    scene.add(strip);
  });

  // Dong Son Bronze Medallion on courtyard floor under Lotus Drum
  const courtMedallion = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.1, 0.03, 36),
    new THREE.MeshStandardMaterial({ map: drumTex, metalness: 0.65, roughness: 0.3 })
  );
  courtMedallion.position.set(0, 0.075, 16.5);
  scene.add(courtMedallion);

  // Reflecting Lotus Ponds (left and right)
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c544e,
    roughness: 0.1,
    metalness: 0.15,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  [-8.8, 8.8].forEach((px) => {
    const pondBorder = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.26, 13.8), stonePathMat);
    pondBorder.position.set(px, 0.1, 21);
    pondBorder.receiveShadow = true;
    scene.add(pondBorder);
    colliders.push({
      minX: px - 4.2,
      maxX: px + 4.2,
      minZ: 14.1,
      maxZ: 27.9,
    });

    const pondWater = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 13.0), waterMat);
    pondWater.rotation.x = -Math.PI / 2;
    pondWater.position.set(px, 0.24, 21);
    scene.add(pondWater);

    // Lily pads & lotus flowers
    const padMat = new THREE.MeshStandardMaterial({ color: 0x357344, roughness: 0.55 });
    for (let i = 0; i < 8; i++) {
      const lx = px + Math.sin(i * 2.1 + px) * 2.5;
      const lz = 15.5 + i * 1.55;
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.02, 18), padMat);
      pad.position.set(lx, 0.25, lz);
      scene.add(pad);

      if (i % 2 === 0) {
        const lotus = createLotusMesh(0.9, false);
        lotus.position.set(lx, 0.26, lz);
        scene.add(lotus);
      }
    }
  });

  // Glowing Vietnamese Garden Lanterns along courtyard walkway
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd27d,
    emissive: 0xe07b22,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  [14.2, 18.5, 22.8, 26.8].forEach((lz) => {
    [-3.9, 3.9].forEach((lx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.4, 10), woodMat);
      post.position.set(lx, 1.2, lz);
      post.castShadow = true;
      scene.add(post);

      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 8), lanternGlowMat);
      lantern.position.set(lx, 2.45, lz);
      scene.add(lantern);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 8), roofTileMat);
      cap.position.set(lx, 2.7, lz);
      scene.add(cap);
    });
  });

  // 2 Interactive Courtyard Reading Tables between 2nd (z=22.8) and 3rd (z=18.5) lanterns
  const createReadingTableBase = (x: number, z: number, rotY: number, title: string, sub: string) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(x, 0.08, z);
    tGroup.rotation.y = rotY;

    // Tabletop & brass trim
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.85), woodMat);
    top.position.y = 0.82;
    top.castShadow = true;
    top.receiveShadow = true;
    tGroup.add(top);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.03, 0.89), bronzeMat);
    rim.position.y = 0.81;
    tGroup.add(rim);

    // Table cloth runner
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.015, 0.9), crimsonMat);
    cloth.position.y = 0.865;
    tGroup.add(cloth);

    // 4 carved legs
    [
      [-0.64, -0.32],
      [0.64, -0.32],
      [-0.64, 0.32],
      [0.64, 0.32],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.8, 0.09), woodMat);
      leg.position.set(lx, 0.4, lz);
      leg.castShadow = true;
      tGroup.add(leg);
    });

    // Front angled nameplate placard
    const pTex = createTablePlacardTexture(title, sub);
    const placard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.36),
      new THREE.MeshBasicMaterial({ map: pTex })
    );
    placard.position.set(0, 0.62, 0.44);
    placard.rotation.x = -0.2;
    tGroup.add(placard);

    return tGroup;
  };

  // Left Table (x = -2.45, z = 20.65): Sổ tay Xây dựng Không gian Văn hóa Hồ Chí Minh
  const handbookTable = createReadingTableBase(
    -2.45,
    20.65,
    0.32,
    'SỔ TAY KHÔNG GIAN VĂN HÓA',
    'Ấn phẩm NXB Trẻ · 72 trang PDF'
  );
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.42), bronzeMat);
  stand.position.set(0, 0.96, 0);
  stand.rotation.x = 0.35;
  handbookTable.add(stand);

  const handbookCoverTex = createHandbookCoverTexture();
  const handbookMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.04, 0.58),
    [
      new THREE.MeshStandardMaterial({ color: 0xf4ead2 }),
      new THREE.MeshStandardMaterial({ color: 0xb82025 }),
      new THREE.MeshStandardMaterial({ map: handbookCoverTex, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0xffffff }),
      new THREE.MeshStandardMaterial({ color: 0xf4ead2 }),
      new THREE.MeshStandardMaterial({ color: 0xf4ead2 }),
    ]
  );
  handbookMesh.position.set(0, 1.0, 0);
  handbookMesh.rotation.x = 0.35;
  handbookMesh.castShadow = true;
  handbookTable.add(handbookMesh);

  handbookTable.traverse((c) => {
    c.userData.tableId = 'handbook-table';
  });
  scene.add(handbookTable);
  interactables.push(handbookTable);
  colliders.push({ minX: -3.3, maxX: -1.6, minZ: 19.9, maxZ: 21.4 });

  // Right Table (x = 2.45, z = 20.65): Tủ sách về Bác Hồ (7 đầu sách)
  const booksTable = createReadingTableBase(
    2.45,
    20.65,
    -0.32,
    'SÁCH VỀ BÁC HỒ',
    '7 đầu sách điện tử STBook & Ebook365'
  );
  const bookRack = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.3), woodMat);
  bookRack.position.set(0, 0.89, -0.05);
  booksTable.add(bookRack);

  const bookColors = [0x9ed8db, 0xd8f0d2, 0x8a4424, 0xb7e4d8, 0xe6dc8f, 0xf1d4b4, 0xefeae0];
  bookColors.forEach((col, idx) => {
    const bx = -0.48 + idx * 0.16;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.28, 0.2),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })
    );
    book.position.set(bx, 1.04, -0.05);
    book.rotation.x = -0.15;
    book.castShadow = true;
    booksTable.add(book);
  });

  booksTable.traverse((c) => {
    c.userData.tableId = 'books-table';
  });
  scene.add(booksTable);
  interactables.push(booksTable);
  colliders.push({ minX: 1.6, maxX: 3.3, minZ: 19.9, maxZ: 21.4 });

  // Bamboo groves & ornamental trees along courtyard sides
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0x45733c, roughness: 0.55 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x365e32, roughness: 0.7 });
  for (let i = 0; i < 12; i++) {
    [-14.5, 14.5].forEach((bx) => {
      const zPos = 13.5 + i * 1.35;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.6, 8), bambooMat);
      stalk.position.set(bx + Math.sin(i) * 0.45, 2.8, zPos);
      stalk.castShadow = true;
      scene.add(stalk);

      if (i % 3 === 0) {
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), foliageMat);
        crown.position.set(bx, 4.6, zPos);
        crown.castShadow = true;
        scene.add(crown);
      }
    });
  }

  // Courtyard perimeter colliders
  colliders.push({ minX: -18, maxX: 18, minZ: 28.5, maxZ: 32 });
  colliders.push({ minX: -18, maxX: -14, minZ: 12, maxZ: 30 });
  colliders.push({ minX: 14, maxX: 18, minZ: 12, maxZ: 30 });

  // Grand Entrance Colonnade & Traditional Roof Eaves (Cổng Khởi Nguyên at z = 12)
  addBox(10.5, 5.6, 0.65, -9.8, 2.8, 12, wallMat, true);
  addBox(10.5, 5.6, 0.65, 9.8, 2.8, 12, wallMat, true);
  addBox(9.6, 1.3, 0.85, 0, 4.95, 12, woodMat, false);

  // Pitched traditional roof over entrance gate
  const gateRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.35, 2.2), roofTileMat);
  gateRoof.position.set(0, 5.82, 12.2);
  gateRoof.rotation.x = 0.15;
  gateRoof.castShadow = true;
  scene.add(gateRoof);

  // Entrance Calligraphy Signboard
  const signTex = createGateSignTexture();
  const signBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.05),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  signBoard.position.set(0, 4.95, 12.45);
  scene.add(signBoard);

  // Entrance columns with bronze bases
  [-4.2, -2.6, 2.6, 4.2].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 4.5, 20), woodMat);
    col.position.set(cx, 2.25, 12);
    col.castShadow = true;
    scene.add(col);

    const colBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.25, 20), bronzeMat);
    colBase.position.set(cx, 0.125, 12);
    scene.add(colBase);
  });

  // 2. MAIN GALLERY FLOOR & INTERIOR SCENERY (z: -16..12, x: -15..15)
  const mainFloor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.1, 28), floorMat);
  mainFloor.position.set(0, 0, -2);
  mainFloor.receiveShadow = true;
  scene.add(mainFloor);
  walkables.push(mainFloor);

  // Central bronze & crimson timeline runner along z-axis
  const runner = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.02, 27.4), crimsonMat);
  runner.position.set(0, 0.055, -2);
  runner.receiveShadow = true;
  scene.add(runner);
  walkables.push(runner);

  [-1.45, 1.45].forEach((rx) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.026, 27.4), bronzeMat);
    trim.position.set(rx, 0.058, -2);
    scene.add(trim);
  });

  // Two Dong Son Bronze Medallions inlaid at main gallery intersections
  [6, -8].forEach((mz) => {
    const inlay = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.75, 0.028, 36),
      new THREE.MeshStandardMaterial({ map: drumTex, metalness: 0.72, roughness: 0.28 })
    );
    inlay.position.set(0, 0.058, mz);
    scene.add(inlay);
  });

  // Outer Gallery Walls (x = -15 and x = +15) with rich wood wainscoting & gold cornice
  addBox(0.5, 5.6, 28, -15, 2.8, -2, wallMat, true);
  addBox(0.5, 5.6, 28, 15, 2.8, -2, wallMat, true);
  addBox(0.56, 1.05, 28, -14.95, 0.52, -2, wainscotMat, false);
  addBox(0.56, 1.05, 28, 14.95, 0.52, -2, wainscotMat, false);
  addBox(0.58, 0.08, 28, -14.94, 1.06, -2, bronzeMat, false);
  addBox(0.58, 0.08, 28, 14.94, 1.06, -2, bronzeMat, false);

  // Bay Divider Walls (z = -1, separating Bay 1/3 and Bay 2/4)
  addBox(6.5, 5.4, 0.45, -11.5, 2.7, -1, wallMat, true);
  addBox(6.5, 5.4, 0.45, 11.5, 2.7, -1, wallMat, true);
  addBox(6.55, 1.05, 0.5, -11.5, 0.52, -1, wainscotMat, false);
  addBox(6.55, 1.05, 0.5, 11.5, 0.52, -1, wainscotMat, false);

  // Spine Colonnade Pillars + Hanging Ceremonial Crimson-Gold Banners
  const bannerQuotes = [
    { h: 'TƯ TƯỞNG', m: 'KHÔNG CÓ GÌ QUÝ HƠN ĐỘC LẬP TỰ DO' },
    { h: 'ĐẠO ĐỨC', m: 'CẦN KIỆM LIÊM CHÍNH CHÍ CÔNG VÔ TƯ' },
    { h: 'SỨC MẠNH', m: 'ĐOÀN KẾT ĐOÀN KẾT ĐẠI ĐOÀN KẾT' },
    { h: 'ÁNH SÁNG', m: 'VĂN HÓA SOI ĐƯỜNG CHO QUỐC DÂN ĐI' },
  ];

  [-4.5, 4.5].forEach((sx, sideIdx) => {
    [-12, -4, 4, 10].forEach((sz, pIdx) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 5.4, 0.48), woodMat);
      pillar.position.set(sx, 2.7, sz);
      pillar.castShadow = true;
      scene.add(pillar);

      const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.25, 0.62), bronzeMat);
      base.position.set(sx, 0.125, sz);
      scene.add(base);

      // Hang vertical crimson-gold banner on the spine side of each pillar
      const bInfo = bannerQuotes[(pIdx + sideIdx * 2) % bannerQuotes.length];
      const bTex = createBannerTexture(bInfo.h, bInfo.m);
      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(0.75, 2.25),
        new THREE.MeshStandardMaterial({
          map: bTex,
          roughness: 0.5,
          side: THREE.DoubleSide,
        })
      );
      const offsetX = sx < 0 ? sx + 0.26 : sx - 0.26;
      banner.position.set(offsetX, 3.2, sz);
      banner.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(banner);

      colliders.push({
        minX: sx - 0.5,
        maxX: sx + 0.5,
        minZ: sz - 0.5,
        maxZ: sz + 0.5,
      });
    });
  });

  // Indoor Ornamental Planters & Museum Visitor Benches along the Gallery
  [
    [-4.5, 7.2],
    [4.5, 7.2],
    [-4.5, -1.0],
    [4.5, -1.0],
    [-4.5, -9.2],
    [4.5, -9.2],
  ].forEach(([px, pz]) => {
    const planter = createPlanterMesh();
    planter.position.set(px, 0, pz);
    scene.add(planter);
    colliders.push({
      minX: px - 0.55,
      maxX: px + 0.55,
      minZ: pz - 0.55,
      maxZ: pz + 0.55,
    });
  });

  // Two museum benches along central timeline spine
  [-1, -15].forEach((bz) => {
    const benchGroup = new THREE.Group();
    benchGroup.position.set(0, 0, bz);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.65), woodMat);
    seat.position.y = 0.46;
    seat.castShadow = true;
    benchGroup.add(seat);
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.05, 0.56), crimsonMat);
    cushion.position.y = 0.51;
    benchGroup.add(cushion);
    [-0.85, 0.85].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.58), bronzeMat);
      leg.position.set(lx, 0.225, 0);
      benchGroup.add(leg);
    });
    scene.add(benchGroup);
    colliders.push({
      minX: -1.25,
      maxX: 1.25,
      minZ: bz - 0.55,
      maxZ: bz + 0.55,
    });
  });

  // Coffered Gallery Roof Ribs, Skylight Clerestories & Glowing Recessed Lamps
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff3d6 });
  for (let z = -14; z <= 10; z += 3) {
    addBox(30, 0.28, 0.36, 0, 5.45, z, woodMat, false);
    // Glowing ceiling strip light on each rib
    const strip = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.04, 0.12), lampGlowMat);
    strip.position.set(0, 5.3, z);
    scene.add(strip);
  }
  addBox(10.5, 0.22, 28, -9.8, 5.58, -2, wallMat, false, false);
  addBox(10.5, 0.22, 28, 9.8, 5.58, -2, wallMat, false, false);

  // Volumetric-style soft light beams onto the 4 bay centerpiece pedestals
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff0c2,
    transparent: true,
    opacity: 0.065,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  [
    [-10.5, 6],
    [10.5, 6],
    [-10.5, -8],
    [10.5, -8],
  ].forEach(([bx, bz]) => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.85, 5.2, 24, 1, true), beamMat);
    beam.position.set(bx, 2.8, bz);
    scene.add(beam);
  });

  // 3. ĐIỆN ÁNH SÁNG — OCTAGONAL SANCTUARY (z: -16..-33)
  const sanctFloor = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 10.8, 0.12, 8), floorMat);
  sanctFloor.position.set(0, 0, -25);
  sanctFloor.receiveShadow = true;
  scene.add(sanctFloor);
  walkables.push(sanctFloor);

  // Grand Dong Son Floor Medallion in the center of the Sanctuary
  const sanctMedallion = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.4, 0.03, 48),
    new THREE.MeshStandardMaterial({ map: drumTex, metalness: 0.75, roughness: 0.25 })
  );
  sanctMedallion.position.set(0, 0.065, -25);
  scene.add(sanctMedallion);

  // Sanctuary front partition walls (at z = -16)
  addBox(11, 5.8, 0.6, -10.5, 2.9, -16, wallMat, true);
  addBox(11, 5.8, 0.6, 10.5, 2.9, -16, wallMat, true);

  // 5 angled back/side walls of the octagon with crimson & gold decorative panels
  const radius = 10.3;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const wx = Math.sin(angle) * radius;
    const wz = -25 + Math.cos(angle) * radius;
    if (wz > -17.5) continue;

    const wall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 6.4, 0.5), wallMat);
    wall.position.set(wx, 3.2, wz);
    wall.rotation.y = angle;
    wall.receiveShadow = true;
    scene.add(wall);

    // Wainscot & gold trim on sanctuary walls
    const trim = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.1, 0.56), wainscotMat);
    trim.position.set(wx, 0.55, wz);
    trim.rotation.y = angle;
    scene.add(trim);

    colliders.push({
      minX: wx - 2.6,
      maxX: wx + 2.6,
      minZ: wz - 2.6,
      maxZ: wz + 2.6,
    });
  }

  // 8 Sanctuary columns + coffered dome ceiling + glowing Lotus Chandelier
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const cx = Math.sin(a) * 8.4;
    const cz = -25 + Math.cos(a) * 8.4;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.2, 20), woodMat);
    col.position.set(cx, 3.1, cz);
    col.castShadow = true;
    scene.add(col);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 20), bronzeMat);
    cap.position.set(cx, 0.125, cz);
    scene.add(cap);
  }

  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.25, 16, 48), bronzeMat);
  oculusRing.rotation.x = Math.PI / 2;
  oculusRing.position.set(0, 6.15, -25);
  scene.add(oculusRing);

  // Suspended Lotus Chandelier inside Sanctuary Oculus
  const chandelier = createLotusMesh(2.4, true);
  chandelier.rotation.x = Math.PI;
  chandelier.position.set(0, 5.9, -25);
  scene.add(chandelier);

  // Sanctuary central volumetric light shaft
  const sanctBeam = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 6.0, 32, 1, true),
    beamMat
  );
  sanctBeam.position.set(0, 3.0, -27.5);
  scene.add(sanctBeam);

  // Floating golden light motes in Sanctuary
  const particleCount = 90;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 1] = 0.6 + Math.random() * 5.0;
    positions[i * 3 + 2] = -25 + (Math.random() - 0.5) * 12;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xffe28a,
    size: 0.08,
    transparent: true,
    opacity: 0.75,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // 4. PLACE ALL EXHIBITS (PEDESTALS & PHOTO-FRAMED WALL PANELS)
  EXHIBITS.forEach((exhibit) => {
    if (exhibit.type === 'pedestal') {
      const { group, animatedPart } = createArtifactPedestal(exhibit);
      group.position.set(exhibit.position[0], exhibit.position[1], exhibit.position[2]);
      group.rotation.y = exhibit.rotationY;
      scene.add(group);

      group.traverse((child) => {
        child.userData.exhibitId = exhibit.id;
      });
      interactables.push(group);

      colliders.push({
        minX: exhibit.position[0] - 0.9,
        maxX: exhibit.position[0] + 0.9,
        minZ: exhibit.position[2] - 0.9,
        maxZ: exhibit.position[2] + 0.9,
      });

      if (exhibit.artifactKind === 'lotus_drum') {
        animatedObjects.push({
          obj: animatedPart,
          speed: 0.35,
          bob: true,
          baseY: animatedPart.position.y,
        });
      }
    } else if (exhibit.type === 'wall') {
      const panelGroup = new THREE.Group();
      panelGroup.position.set(exhibit.position[0], exhibit.position[1], exhibit.position[2]);
      panelGroup.rotation.y = exhibit.rotationY;

      // Outer carved walnut frame + inner gold molding
      const outerFrame = new THREE.Mesh(
        new THREE.BoxGeometry(3.75, 2.52, 0.14),
        woodMat
      );
      outerFrame.castShadow = true;
      panelGroup.add(outerFrame);

      const goldBezel = new THREE.Mesh(
        new THREE.BoxGeometry(3.58, 2.36, 0.15),
        bronzeMat
      );
      panelGroup.add(goldBezel);

      // Graphic canvas face with real embedded historical photo
      const tex = createExhibitPanelTexture(exhibit);
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(3.46, 2.24),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })
      );
      face.position.z = 0.08;
      panelGroup.add(face);

      // Overhead brass gallery picture lamp with warm glow bar
      const lampArm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.28), bronzeMat);
      lampArm.position.set(0, 1.38, 0.18);
      panelGroup.add(lampArm);

      const lampBulb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 0.08), lampGlowMat);
      lampBulb.position.set(0, 1.34, 0.26);
      panelGroup.add(lampBulb);

      panelGroup.traverse((child) => {
        child.userData.exhibitId = exhibit.id;
      });
      scene.add(panelGroup);
      interactables.push(panelGroup);
    }
  });

  return {
    interactables,
    walkables,
    colliders,
    animatedObjects,
    exhibitMap,
  };
}
