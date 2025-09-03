// Mock physics module for development
// This will be replaced with actual WASM physics module later

export const createRigidBody = (mass: number, isStatic: boolean) => {
  console.log('Mock: Creating rigid body with mass:', mass, 'static:', isStatic);
  return { id: Math.random(), mass, isStatic };
};

export const applyForceToRigidBody = (body: any, x: number, y: number, z: number) => {
  console.log('Mock: Applying force to body:', body.id, 'force:', { x, y, z });
};

export const updateRigidBody = (body: any, deltaTime: number) => {
  console.log('Mock: Updating rigid body:', body.id, 'deltaTime:', deltaTime);
};

export const getRigidBodyPosition = (body: any, xPtr: number, yPtr: number, zPtr: number) => {
  console.log('Mock: Getting position for body:', body.id);
  // Mock position values
  return { x: 0, y: 0, z: 0 };
};

export const checkSphereCollision = (x1: number, y1: number, z1: number, r1: number, x2: number, y2: number, z2: number, r2: number) => {
  const distance = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2 + (z2 - z1) ** 2);
  return distance < (r1 + r2);
};

// Mock memory management functions
export const _malloc = (size: number) => {
  return Math.random();
};

export const _free = (ptr: number) => {
  console.log('Mock: Freeing memory at:', ptr);
};

export const getValue = (ptr: number, type: string) => {
  return Math.random() * 10;
};

export default {
  createRigidBody,
  applyForceToRigidBody,
  updateRigidBody,
  getRigidBodyPosition,
  checkSphereCollision,
  _malloc,
  _free,
  getValue
};
