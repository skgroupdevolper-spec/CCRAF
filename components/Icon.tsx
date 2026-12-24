import {
  Brain, HeartHandshake, GraduationCap, Users, Megaphone, Leaf, Home, Stethoscope, Baby, Sprout, HandHeart, BookOpen,
  MapPin, FolderKanban, Map, School, Heart, Smile, Award, Target, Eye, Bell, Menu, FileText, Newspaper, Tags, IndianRupee,
  CalendarDays, Quote, Handshake, BarChart3, Images, HelpCircle, Briefcase, ClipboardList, Mail, BellRing, FolderOpen,
  ShieldCheck, Settings, Palette, LayoutDashboard, Phone, Globe, Sparkles, Gift, Star, Lightbulb, Building2, Package, User, Play,
  type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  Brain, HeartHandshake, GraduationCap, Users, Megaphone, Leaf, Home, Stethoscope, Baby, Sprout, HandHeart, BookOpen,
  MapPin, FolderKanban, Map, School, Heart, Smile, Award, Target, Eye, Bell, Menu, FileText, Newspaper, Tags, IndianRupee,
  CalendarDays, Quote, Handshake, BarChart3, Images, HelpCircle, Briefcase, ClipboardList, Mail, BellRing, FolderOpen,
  ShieldCheck, Settings, Palette, LayoutDashboard, Phone, Globe, Sparkles, Gift, Star, Lightbulb, Building2, Package, User, Play,
};
export const ICON_NAMES = Object.keys(ICONS);

export default function Icon({ name, className, size = 20, style }: { name?: string; className?: string; size?: number; style?: React.CSSProperties }) {
  const C = (name && ICONS[name]) || Sparkles;
  return <C className={className} size={size} style={style} />;
}
