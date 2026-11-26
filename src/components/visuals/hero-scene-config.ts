const assetRoot = "/assets/3d/dream-bin";

export const cabinetAssets = [
  `${assetRoot}/blob.glb`,
  `${assetRoot}/loop.glb`,
  `${assetRoot}/jelly.glb`,
  `${assetRoot}/fold.glb`,
  `${assetRoot}/shell/shell.gltf`,
] as const;

export const primaryObjects = [
  { id: "blob", size: 2.80, x: -0.55, z: 0.27, lift: 0.015, rotation: [0.04, -0.38, -0.19] },
  { id: "loop", size: 2.79, x: -2.22, z: -0.68, lift: 0.014, rotation: [-0.35, 0.37, -0.39] },
  { id: "jelly", size: 2.48, x: 1.58, z: -0.19, lift: 0.018, rotation: [-0.32, -0.15, 0.90] },
  { id: "fold", size: 2.43, x: 0.28, z: -1.18, lift: 1.32, rotation: [0.32, 0.08, -0.27] },
  { id: "shell", size: 1.94, x: 0.40, z: 1.13, lift: 0.010, rotation: [0.24, -0.28, -0.35] },
] as const;

export const fillerObjects = [
  { id: "capsule", x: -2.48, z: 1.15, rotation: [0.10, -0.38, 1.37] },
  { id: "bead", x: 2.53, z: 0.92, rotation: [0.1, 0.4, -0.1] },
  { id: "tag", x: 1.22, z: 1.25, rotation: [-1.43, 0.07, -0.61] },
  { id: "star", x: -1.56, z: 1.27, rotation: [-1.04, 0.12, -0.21] },
] as const;

export const objectCount = primaryObjects.length + fillerObjects.length;
