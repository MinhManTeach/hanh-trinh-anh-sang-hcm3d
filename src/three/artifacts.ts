import * as THREE from 'three';
import type { ExhibitItem } from '../data/museumData';
import {
  createBronzeDrumTexture,
  createPedestalPlacardTexture,
} from './textures';

const textureLoader = new THREE.TextureLoader();

/**
 * Creates a sculpted 3D lotus flower mesh with smooth petals.
 */
export function createLotusMesh(scale = 1, glow = false): THREE.Group {
  const group = new THREE.Group();
  const petalMat = new THREE.MeshPhysicalMaterial({
    color: 0xf08399,
    emissive: glow ? 0x7a1c34 : 0x24070d,
    emissiveIntensity: glow ? 0.55 : 0.15,
    roughness: 0.28,
    clearcoat: 0.4,
  });

  const layers = [
    { count: 10, radius: 0.25, tilt: 1.0, h: 0.24 },
    { count: 10, radius: 0.18, tilt: 0.65, h: 0.25 },
    { count: 8, radius: 0.11, tilt: 0.32, h: 0.23 },
  ];

  layers.forEach((layer, lIdx) => {
    for (let i = 0; i < layer.count; i++) {
      const angle = (i / layer.count) * Math.PI * 2 + lIdx * 0.32;
      const petalGeo = new THREE.ConeGeometry(0.088, layer.h, 8);
      petalGeo.scale(1, 1, 0.35);
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.position.set(
        Math.cos(angle) * layer.radius,
        0.1,
        Math.sin(angle) * layer.radius
      );
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = layer.tilt;
      group.add(petal);
    }
  });

  const centerGeo = new THREE.CylinderGeometry(0.085, 0.065, 0.08, 16);
  const centerMat = new THREE.MeshStandardMaterial({
    color: 0xf5c84c,
    emissive: glow ? 0xb57c12 : 0x000000,
    emissiveIntensity: 0.7,
    metalness: 0.4,
    roughness: 0.3,
  });
  const center = new THREE.Mesh(centerGeo, centerMat);
  center.position.y = 0.11;
  group.add(center);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Creates an indoor museum planter with ornamental bamboo/greenery.
 */
export function createPlanterMesh(): THREE.Group {
  const group = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({
    color: 0x3b261a,
    roughness: 0.4,
    metalness: 0.2,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a545,
    metalness: 0.8,
    roughness: 0.25,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x3b6e38,
    roughness: 0.55,
  });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.58, 16), potMat);
  pot.position.y = 0.29;
  pot.castShadow = true;
  group.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 10, 24), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.58;
  group.add(rim);

  // Ornamental stems and foliage
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.16;
    const h = 1.1 + (i % 3) * 0.28;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, h, 8), leafMat);
    stem.position.set(Math.cos(a) * r, 0.55 + h / 2, Math.sin(a) * r);
    stem.rotation.z = Math.cos(a) * 0.08;
    stem.rotation.x = Math.sin(a) * 0.08;
    group.add(stem);

    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), leafMat);
    crown.scale.set(1.1, 0.65, 1.1);
    crown.position.set(Math.cos(a) * (r * 1.4), 0.55 + h, Math.sin(a) * (r * 1.4));
    crown.castShadow = true;
    group.add(crown);
  }

  return group;
}

/**
 * Creates a custom museum pedestal + procedural 3D artifact model + real photograph placard.
 */
export function createArtifactPedestal(exhibit: ExhibitItem): {
  group: THREE.Group;
  animatedPart: THREE.Object3D;
} {
  const kind = exhibit.artifactKind;
  const group = new THREE.Group();

  // Luxury museum materials
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x2a1b12,
    roughness: 0.4,
    metalness: 0.15,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xd9ad4b,
    metalness: 0.85,
    roughness: 0.22,
  });
  const marbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f1e5,
    roughness: 0.25,
    clearcoat: 0.35,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x7a1612,
    roughness: 0.9,
  });

  // Stepped base
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.12, 1.38), plinthMat);
  base1.position.y = 0.06;
  base1.castShadow = true;
  base1.receiveShadow = true;
  group.add(base1);

  const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 1.22), trimMat);
  base2.position.y = 0.16;
  group.add(base2);

  // Main marble column
  const column = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.88, 1.06), marbleMat);
  column.position.y = 0.64;
  column.castShadow = true;
  column.receiveShadow = true;
  group.add(column);

  // Upper brass capital & crimson velvet deck
  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.07, 1.16), trimMat);
  brassTrim.position.y = 1.1;
  group.add(brassTrim);

  const velvetDeck = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.98), velvetMat);
  velvetDeck.position.y = 1.15;
  group.add(velvetDeck);

  // Angled real-photo lectern placard in front (+Z) of the pedestal
  const placardTex = createPedestalPlacardTexture(exhibit);
  const lecternGroup = new THREE.Group();
  lecternGroup.position.set(0, 0.86, 0.72);
  lecternGroup.rotation.x = -0.52;

  const lecternBack = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.48, 0.04), trimMat);
  lecternGroup.add(lecternBack);

  const lecternFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.44),
    new THREE.MeshBasicMaterial({ map: placardTex })
  );
  lecternFace.position.z = 0.025;
  lecternGroup.add(lecternFace);
  group.add(lecternGroup);

  // Upright real-photo backdrop inside/behind vitrine for non-rotunda artifacts
  if (kind !== 'lotus_drum') {
    const photoTex = textureLoader.load(exhibit.imageUrl);
    photoTex.colorSpace = THREE.SRGBColorSpace;

    const isDeclaration = kind === 'declaration';
    const frameW = isDeclaration ? 1.55 : 0.92;
    const frameH = isDeclaration ? 1.95 : 0.68;
    const frameY = isDeclaration ? 2.25 : 1.56;
    const frameZ = isDeclaration ? -0.15 : -0.44;

    const backdropFrame = new THREE.Mesh(
      new THREE.BoxGeometry(frameW + 0.08, frameH + 0.08, 0.04),
      trimMat
    );
    backdropFrame.position.set(0, frameY, frameZ);
    group.add(backdropFrame);

    const backdropPhoto = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW, frameH),
      new THREE.MeshStandardMaterial({
        map: photoTex,
        roughness: 0.35,
      })
    );
    backdropPhoto.position.set(0, frameY, frameZ + 0.025);
    group.add(backdropPhoto);
  }

  // Artifact holder
  const holder = new THREE.Group();
  holder.position.y = 1.17;
  group.add(holder);

  switch (kind) {
    case 'lotus_drum': {
      const drumTex = createBronzeDrumTexture();
      const drumMat = new THREE.MeshStandardMaterial({
        map: drumTex,
        metalness: 0.78,
        roughness: 0.26,
      });
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.4, 0.48, 36), drumMat);
      drum.position.y = 0.24;
      drum.castShadow = true;
      holder.add(drum);

      const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.02, 12, 36), trimMat);
      haloRing.position.y = 0.56;
      holder.add(haloRing);

      const lotus = createLotusMesh(1.25, true);
      lotus.position.y = 0.52;
      holder.add(lotus);
      break;
    }

    case 'ship': {
      const water = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.05, 0.42),
        new THREE.MeshPhysicalMaterial({
          color: 0x164e63,
          roughness: 0.15,
          metalness: 0.1,
          clearcoat: 0.8,
        })
      );
      water.position.y = 0.025;
      holder.add(water);

      const shipGroup = new THREE.Group();
      shipGroup.position.set(0, 0.08, 0.06);

      const hull = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.14, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x1a2026, roughness: 0.5, metalness: 0.3 })
      );
      hull.castShadow = true;
      shipGroup.add(hull);

      const redWaterline = new THREE.Mesh(
        new THREE.BoxGeometry(0.73, 0.04, 0.205),
        new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.6 })
      );
      redWaterline.position.y = -0.05;
      shipGroup.add(redWaterline);

      const bow = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.22, 4),
        new THREE.MeshStandardMaterial({ color: 0x1a2026, roughness: 0.5 })
      );
      bow.rotation.z = -Math.PI / 2;
      bow.rotation.x = Math.PI / 4;
      bow.position.set(0.45, 0.01, 0);
      shipGroup.add(bow);

      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.11, 0.16),
        new THREE.MeshStandardMaterial({ color: 0xfaf5eb, roughness: 0.35 })
      );
      deck.position.set(-0.02, 0.11, 0);
      shipGroup.add(deck);

      const stackMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.4 });
      [-0.1, 0.08].forEach((x) => {
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.2, 14), stackMat);
        stack.position.set(x, 0.25, 0);
        stack.rotation.z = -0.12;
        shipGroup.add(stack);
      });

      [-0.26, 0.24].forEach((x) => {
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.38, 8), trimMat);
        mast.position.set(x, 0.24, 0);
        shipGroup.add(mast);
      });

      holder.add(shipGroup);
      break;
    }

    case 'stone_desk': {
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x787672, roughness: 0.85 });
      const mossyMat = new THREE.MeshStandardMaterial({ color: 0x3f5e3b, roughness: 0.85 });

      // Mini stream base (Suối Lê-nin)
      const stream = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.44, 0.04, 24),
        new THREE.MeshPhysicalMaterial({ color: 0x1f6e68, roughness: 0.15, clearcoat: 0.85 })
      );
      stream.position.y = 0.02;
      holder.add(stream);

      const baseRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), stoneMat);
      baseRock.scale.set(1.2, 0.7, 0.9);
      baseRock.position.set(-0.04, 0.16, 0.05);
      holder.add(baseRock);

      const deskTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.08, 7), stoneMat);
      deskTop.position.set(-0.04, 0.32, 0.05);
      deskTop.rotation.z = 0.04;
      holder.add(deskTop);

      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.18, 6), mossyMat);
      stool.position.set(0.28, 0.1, 0.2);
      holder.add(stool);

      const scroll = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.02, 0.16),
        new THREE.MeshStandardMaterial({ color: 0xf4e7c8, roughness: 0.6 })
      );
      scroll.position.set(-0.06, 0.37, 0.05);
      scroll.rotation.y = 0.3;
      holder.add(scroll);
      break;
    }

    case 'prison_diary': {
      const coverMat = new THREE.MeshStandardMaterial({ color: 0x233b4d, roughness: 0.65 });
      const pageMat = new THREE.MeshStandardMaterial({ color: 0xf7edd6, roughness: 0.75 });

      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.38), plinthMat);
      stand.position.set(0, 0.08, 0.08);
      stand.rotation.x = 0.28;
      holder.add(stand);

      const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.32), pageMat);
      leftPage.position.set(-0.12, 0.14, 0.08);
      leftPage.rotation.x = 0.28;
      leftPage.rotation.z = 0.08;
      holder.add(leftPage);

      const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.32), pageMat);
      rightPage.position.set(0.12, 0.14, 0.08);
      rightPage.rotation.x = 0.28;
      rightPage.rotation.z = -0.08;
      holder.add(rightPage);

      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.015, 0.34), coverMat);
      spine.position.set(0, 0.115, 0.08);
      spine.rotation.x = 0.28;
      holder.add(spine);
      break;
    }

    case 'stilt_house': {
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x6e4225, roughness: 0.65 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x99341e, roughness: 0.55 });

      const grass = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 0.04, 0.58),
        new THREE.MeshStandardMaterial({ color: 0x3b6339, roughness: 0.85 })
      );
      grass.position.set(0, 0.02, 0.06);
      holder.add(grass);

      const stiltCoords = [
        [-0.26, -0.1],
        [0, -0.1],
        [0.26, -0.1],
        [-0.26, 0.22],
        [0, 0.22],
        [0.26, 0.22],
      ];
      stiltCoords.forEach(([sx, sz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.035), woodMat);
        post.position.set(sx, 0.13, sz);
        holder.add(post);
      });

      const floor = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.03, 0.42), woodMat);
      floor.position.set(0, 0.24, 0.06);
      holder.add(floor);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.2, 0.32), woodMat);
      cabin.position.set(0, 0.35, 0.06);
      holder.add(cabin);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.2, 4), roofMat);
      roof.position.set(0, 0.54, 0.06);
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.25, 1, 0.85);
      holder.add(roof);
      break;
    }

    case 'sandals': {
      const cushion = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.07, 0.46),
        velvetMat
      );
      cushion.position.set(0, 0.035, 0.08);
      holder.add(cushion);

      const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.75 });
      [-0.14, 0.14].forEach((x, idx) => {
        const sandal = new THREE.Group();
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.34), rubberMat);
        sandal.add(sole);
        const strap1 = new THREE.Mesh(
          new THREE.TorusGeometry(0.072, 0.012, 8, 16, Math.PI),
          rubberMat
        );
        strap1.position.set(0, 0.015, 0.05);
        sandal.add(strap1);
        const strap2 = new THREE.Mesh(
          new THREE.TorusGeometry(0.07, 0.012, 8, 16, Math.PI),
          rubberMat
        );
        strap2.position.set(0, 0.015, -0.07);
        sandal.add(strap2);

        sandal.position.set(x, 0.09, 0.08 + (idx === 0 ? 0.02 : -0.02));
        sandal.rotation.y = idx === 0 ? 0.12 : -0.12;
        holder.add(sandal);
      });
      break;
    }

    case 'typewriter': {
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x262c30,
        metalness: 0.55,
        roughness: 0.38,
      });
      const keyMat = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.3 });

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.38), bodyMat);
      chassis.position.set(0, 0.07, 0.08);
      holder.add(chassis);

      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.5, 16), bodyMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(0, 0.18, -0.02);
      holder.add(roller);

      const paper = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.22, 0.01),
        new THREE.MeshStandardMaterial({ color: 0xfaf6ec, roughness: 0.6 })
      );
      paper.position.set(0, 0.27, -0.04);
      paper.rotation.x = -0.2;
      holder.add(paper);

      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 7; c++) {
          const key = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 8), keyMat);
          key.position.set(-0.14 + c * 0.046, 0.145 - r * 0.015, 0.12 + r * 0.05);
          holder.add(key);
        }
      }
      break;
    }

    case 'declaration': {
      // Grand Lotus & Golden Star centerpiece in front of the large portrait stele
      const lotus = createLotusMesh(1.45, true);
      lotus.position.set(0, 0.05, 0.22);
      holder.add(lotus);

      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffe484,
          emissive: 0xd99b26,
          emissiveIntensity: 0.9,
          metalness: 0.8,
          roughness: 0.2,
        })
      );
      star.position.set(0, 2.25, -0.12);
      holder.add(star);
      break;
    }

    default:
      break;
  }

  // Luxury Glass Vitrine Case with Brass Frame Posts for non-monument pedestals
  if (kind !== 'lotus_drum' && kind !== 'declaration') {
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      roughness: 0.05,
      metalness: 0.05,
      transmission: 0.4,
    });
    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.82, 0.98), glassMat);
    glassBox.position.y = 1.56;
    group.add(glassBox);

    // 4 Brass corner posts + top brass rim
    [
      [-0.49, -0.49],
      [0.49, -0.49],
      [-0.49, 0.49],
      [0.49, 0.49],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.84, 0.035), trimMat);
      post.position.set(px, 1.56, pz);
      group.add(post);
    });

    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.035, 1.02), trimMat);
    topFrame.position.y = 1.98;
    group.add(topFrame);
  }

  // Only slowly rotate the central lotus_drum so other artifacts sit cleanly in front of their photo backdrop
  const animatedTarget = kind === 'lotus_drum' ? holder : new THREE.Object3D();

  return { group, animatedPart: animatedTarget };
}
