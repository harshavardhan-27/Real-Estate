import React from 'react';
import {
  Home,
  Crown,
  Building2,
  KeyRound,
  Briefcase,
  Layers,
  Trees,
  PhoneCall
} from 'lucide-react';

const ICON_MAP = {
  home: Home,
  crown: Crown,
  building: Building2,
  key: KeyRound,
  briefcase: Briefcase,
  layers: Layers,
  trees: Trees,
  phone: PhoneCall
};

export const CategoryIcon = ({ name, size = 24, color = 'currentColor', strokeWidth = 1.8 }) => {
  const IconComp = ICON_MAP[name] || Home;
  return <IconComp size={size} color={color} strokeWidth={strokeWidth} aria-hidden="true" />;
};
