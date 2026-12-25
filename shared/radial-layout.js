/**
 * Geometry shared by the page menu and the settings preview.
 */
const RADIAL_INNER_RADIUS = 42;

function getRadialSectors(count, radius, size) {
  const center = size / 2;
  const inner = RADIAL_INNER_RADIUS;
  const step = 2 * Math.PI / count;
  const iconRadius = (inner + radius) / 2;

  function point(distance, angle) {
    return `${center + distance * Math.cos(angle)} ${center + distance * Math.sin(angle)}`;
  }

  return Array.from({ length: count }, (_, index) => {
    const mid = index * step - Math.PI / 2;
    const start = mid - step / 2;
    const end = mid + step / 2;
    const largeArc = step > Math.PI ? 1 : 0;
    let path;

    if (count === 1) {
      // SVG needs two arcs to draw a complete circle.
      path = `M ${center + radius} ${center} A ${radius} ${radius} 0 1 1 ${center - radius} ${center} A ${radius} ${radius} 0 1 1 ${center + radius} ${center} Z`
        + ` M ${center + inner} ${center} A ${inner} ${inner} 0 1 0 ${center - inner} ${center} A ${inner} ${inner} 0 1 0 ${center + inner} ${center} Z`;
    } else {
      path = `M ${point(radius, start)} A ${radius} ${radius} 0 ${largeArc} 1 ${point(radius, end)}`
        + ` L ${point(inner, end)} A ${inner} ${inner} 0 ${largeArc} 0 ${point(inner, start)} Z`;
    }
    return {
      path,
      x: center + Math.cos(mid) * iconRadius,
      y: center + Math.sin(mid) * iconRadius
    };
  });
}
