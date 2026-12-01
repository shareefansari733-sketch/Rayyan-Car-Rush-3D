import { cityBlend } from "./cities.js";
// Simulation uses lane coordinates; rendering follows this shared world-space route.
// The bounded route alternates gentle left and right bends without accumulating drift.
export function roadCenter(z) {
  const {from,to,mix}=cityBlend(Math.max(0,-z));
  const bend = city => 1.35 - (city.road - 14) * .095;
  const scale=bend(from)+(bend(to)-bend(from))*mix;
  return scale * (28 * Math.sin(z / 150) + 12 * Math.sin(z / 310));
}
export function roadHeading(z) {
  return Math.atan((roadCenter(z + .05) - roadCenter(z - .05)) / .1);
}

// Long road surfaces and rails need intermediate vertices to follow each bend.
export function bendRoadMesh(mesh, plane = false) {
  const positions = mesh.geometry.attributes.position;
  const original = positions.array.slice();
  return () => {
    for (let i = 0; i < positions.count; i++) {
      const offset = i * 3;
      const z = mesh.position.z + (plane ? -original[offset + 1] : original[offset + 2]);
      positions.setX(i, original[offset] + roadCenter(z));
    }
    positions.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
    mesh.geometry.computeBoundingSphere();
  };
}

export function placeOnRoad(group, x, y, z, yaw = 0) {
  group.position.set(x + roadCenter(z), y, z);
  group.rotation.y = yaw + roadHeading(z);
}
