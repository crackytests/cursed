const townWalkGraphs = new WeakMap();
const TOWN_WALK_SPACING = 5;
const PED_RADIUS = .4;

function pedestrianClear(x, z, radius) {
  return walkableCell(x, z) && !extBlock(x, z, radius);
}

function pedestrianSegment(ax, az, bx, bz, radius) {
  const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az)));
  for (let i = 1; i <= steps; i++) {
    if (!pedestrianClear(ax + (bx - ax) * i / steps, az + (bz - az) * i / steps, radius)) return false;
  }
  return true;
}

function townWalkGraph(town) {
  let nodes = townWalkGraphs.get(town);
  if (nodes) return nodes;
  nodes = [];
  const steps = Math.ceil(town.half * 2 / TOWN_WALK_SPACING);
  const row = steps + 1, stride = town.half * 2 / steps;
  for (let z = 0; z <= steps; z++) {
    for (let x = 0; x <= steps; x++) {
      const px = town.cx - town.half + x * stride;
      const pz = town.cz - town.half + z * stride;
      nodes.push(pedestrianClear(px, pz, .75) ? { x: px, z: pz, links: [] } : null);
    }
  }
  for (let i = 0; i < nodes.length; i++) {
    const start = nodes[i];
    if (!start) continue;
    const adjacent = [i + row];
    if (i % row < steps) adjacent.push(i + 1);
    for (const j of adjacent) {
      const end = nodes[j];
      if (!end || !pedestrianSegment(start.x, start.z, end.x, end.z, .75)) continue;
      start.links.push(j);
      end.links.push(i);
    }
  }
  townWalkGraphs.set(town, nodes);
  return nodes;
}

function townWalkRoute(town, x, z, random) {
  const nodes = townWalkGraph(town);
  let start = -1, nearest = (TOWN_WALK_SPACING * 2) ** 2;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!node?.links.length) continue;
    const distance = (node.x - x) ** 2 + (node.z - z) ** 2;
    if (distance >= nearest || !pedestrianSegment(x, z, node.x, node.z, PED_RADIUS)) continue;
    start = i;
    nearest = distance;
  }
  if (start < 0) return null;

  const parents = new Map([[start, -1]]);
  const queue = [{ id: start, depth: 0 }];
  const destinations = [];
  for (let head = 0; head < queue.length; head++) {
    const { id, depth } = queue[head];
    if (depth >= 3) destinations.push(id);
    if (depth >= 8) continue;
    for (const next of nodes[id].links) {
      if (parents.has(next)) continue;
      parents.set(next, id);
      queue.push({ id: next, depth: depth + 1 });
    }
  }

  const choices = destinations.length ? destinations : queue.slice(1).map(node => node.id);
  if (!choices.length) return null;
  const path = [];
  for (let id = choices[Math.floor(random() * choices.length)]; id !== -1; id = parents.get(id)) {
    path.push(nodes[id]);
  }
  path.reverse();

  // Cut across open plazas when possible, without clipping building corners.
  const route = [];
  let from = { x, z };
  for (let first = 0; first < path.length;) {
    let next = path.length - 1;
    while (next > first && !pedestrianSegment(from.x, from.z, path[next].x, path[next].z, .75)) next--;
    from = path[next];
    route.push(from);
    first = next + 1;
  }
  return route;
}

function wanderTownPedestrian(e, dt) {
  e.state = 'idle';
  if (e.wanderWait > 0) {
    e.wanderWait -= dt;
    return;
  }
  const town = e.walkTown;
  if (!town) return;
  const random = e.walkRandom || Math.random;
  if (!e.walkRoute?.length) {
    e.walkRoute = townWalkRoute(town, e.x, e.z, random);
    if (!e.walkRoute) {
      e.wanderWait = 1 + random();
      return;
    }
  }
  const next = e.walkRoute[0];
  const dx = next.x - e.x, dz = next.z - e.z;
  const distance = Math.hypot(dx, dz);
  if (distance < .05) {
    e.walkRoute.shift();
    if (!e.walkRoute.length) e.wanderWait = .35 + random() * 1.5;
    return;
  }
  const step = Math.min(distance, 1.3 * dt);
  const x = e.x + dx / distance * step, z = e.z + dz / distance * step;
  if (!pedestrianSegment(e.x, e.z, x, z, PED_RADIUS)) {
    e.walkRoute = null;
    e.wanderWait = .2 + random() * .5;
    return;
  }
  e.x = x;
  e.z = z;
  e.yaw = Math.atan2(dx, dz);
  e.state = 'walk';
}
