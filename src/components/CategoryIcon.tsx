import { Apple, Baby, Bandage, Brain, Eye, Flower2, HeartPulse, ShieldPlus, Stethoscope, Sun, Syringe, Thermometer, Zap, Bug } from 'lucide-react';

const MAP: Record<string, typeof Zap> = {
  pain: Zap,
  cold: Thermometer,
  gi: Apple,
  allergy: Flower2,
  antibiotics: Bug,
  heart: HeartPulse,
  diabetes: Syringe,
  vitamins: Sun,
  nerves: Brain,
  skin: Bandage,
  eyes: Eye,
  antiseptic: ShieldPlus,
  kids: Baby,
  devices: Stethoscope,
};

export function CategoryIcon({ id, size = 20 }: { id: string; size?: number }) {
  const Icon = MAP[id] ?? Zap;
  return <Icon size={size} />;
}
