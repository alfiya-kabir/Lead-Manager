import { 
  Type, 
  Mail, 
  Phone, 
  FileText, 
  List, 
  Disc, 
  CheckSquare, 
  Calendar, 
  Hash, 
  Heading, 
  Minus,
  Layers,
  ShieldCheck,
  FileCheck,
  HelpCircle,
  Clock,
  MapPin,
  Globe,
  Lock,
  Eye,
  Settings,
  Star,
  User,
  Layout,
  MessageSquare
} from 'lucide-react';

export const iconMap: Record<string, any> = {
  Type,
  Mail,
  Phone,
  FileText,
  List,
  Disc,
  CheckSquare,
  Calendar,
  Hash,
  Heading,
  Minus,
  Layers,
  ShieldCheck,
  FileCheck,
  Clock,
  MapPin,
  Globe,
  Lock,
  Eye,
  Settings,
  Star,
  User,
  Layout,
  MessageSquare
};

export const getIcon = (iconKey: string) => {
  return iconMap[iconKey] || HelpCircle;
};
