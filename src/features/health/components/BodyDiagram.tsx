/**
 * Simplified schematic body (Module 31). Each part is tappable and filled by its
 * accumulated sun load (green → red). Selected parts get a bright outline.
 */
import Svg, { Circle, Rect } from 'react-native-svg';

import { useTheme } from '@/theme';
import { loadColor, type BodyPart, type LoadMap } from '../bodyMap.store';

interface BodyDiagramProps {
  load: LoadMap;
  selected: Set<BodyPart>;
  onToggle: (part: BodyPart) => void;
  width?: number;
}

export function BodyDiagram({ load, selected, onToggle, width = 220 }: BodyDiagramProps) {
  const theme = useTheme();
  const height = width * 1.9;

  const common = (part: BodyPart) => ({
    fill: loadColor(load[part]),
    fillOpacity: 0.9,
    stroke: selected.has(part) ? theme.colors.text : '#FFFFFF55',
    strokeWidth: selected.has(part) ? 4 : 1.5,
    onPress: () => onToggle(part),
  });

  return (
    <Svg width={width} height={height} viewBox="0 0 200 380">
      {/* head */}
      <Circle cx={100} cy={44} r={30} {...common('head')} />
      {/* torso */}
      <Rect x={64} y={82} width={72} height={120} rx={22} {...common('torso')} />
      {/* arms */}
      <Rect x={28} y={88} width={26} height={112} rx={13} {...common('leftArm')} />
      <Rect x={146} y={88} width={26} height={112} rx={13} {...common('rightArm')} />
      {/* legs */}
      <Rect x={70} y={208} width={28} height={150} rx={14} {...common('leftLeg')} />
      <Rect x={102} y={208} width={28} height={150} rx={14} {...common('rightLeg')} />
    </Svg>
  );
}
