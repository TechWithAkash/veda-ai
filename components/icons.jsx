"use client";

import {
  Sparkles,
  LayoutGrid,
  Presentation,
  FileText,
  ClipboardList,
  PieChart,
  Settings,
  ArrowLeft,
  Clipboard,
  HelpCircle,
  Bell,
  Menu,
  Upload,
  X,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  Printer,
  ArrowUpDown,
  PanelLeft,
  CheckCircle2,
  Lightbulb,
  ScanText,
  BookOpen,
  Target,
} from "lucide-react";

export function CheckCircleIcon(props) {
  return <CheckCircle2 {...props} />;
}

export function LightbulbIcon(props) {
  return <Lightbulb {...props} />;
}

export function ScanTextIcon(props) {
  return <ScanText {...props} />;
}

export function BookOpenIcon(props) {
  return <BookOpen {...props} />;
}

export function TargetIcon(props) {
  return <Target {...props} />;
}

// Lucide React Icons wrapped to preserve consistent component API across VedaAI
export function SparkleIcon(props) {
  return <Sparkles {...props} />;
}

// 4-box grid matching Figma Home glyph exactly
export function HomeIcon(props) {
  return <LayoutGrid {...props} />;
}

// Presentation/Classroom glyph matching Figma My Classroom icon
export function ClassroomIcon(props) {
  return <Presentation {...props} />;
}

// Document text glyph matching Figma Assignments icon
export function AssignmentsIcon(props) {
  return <FileText {...props} />;
}

// Clipboard list glyph matching Figma Exams icon
export function ExamsIcon(props) {
  return <ClipboardList {...props} />;
}

// Pie chart glyph matching Figma My Library icon
export function LibraryIcon(props) {
  return <PieChart {...props} />;
}

export function SettingsIcon(props) {
  return <Settings {...props} />;
}

export function ArrowLeftIcon(props) {
  return <ArrowLeft {...props} />;
}

export function ClipboardIcon(props) {
  return <Clipboard {...props} />;
}

export function HelpIcon(props) {
  return <HelpCircle {...props} />;
}

export function BellIcon(props) {
  return <Bell {...props} />;
}

export function MenuIcon(props) {
  return <Menu {...props} />;
}

export function UploadIcon(props) {
  return <Upload {...props} />;
}

export function XIcon(props) {
  return <X {...props} />;
}

export function ArrowRightIcon(props) {
  return <ArrowRight {...props} />;
}

export function ChevronDownIcon(props) {
  return <ChevronDown {...props} />;
}

export function ChevronLeftIcon(props) {
  return <ChevronLeft {...props} />;
}

export function ChevronRightIcon(props) {
  return <ChevronRight {...props} />;
}

export function DoubleChevronRightIcon(props) {
  return <ChevronsRight {...props} />;
}

export function ZoomInIcon(props) {
  return <ZoomIn {...props} />;
}

export function ZoomOutIcon(props) {
  return <ZoomOut {...props} />;
}

export function ReviewFlagIcon(props) {
  return <AlertTriangle {...props} />;
}

export function PrinterIcon(props) {
  return <Printer {...props} />;
}

export function ArrowUpDownIcon(props) {
  return <ArrowUpDown {...props} />;
}

export function PanelToggleIcon(props) {
  return <PanelLeft {...props} />;
}

// Custom filled document badge labeled "PDF"
export function PdfBadgeIcon({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={className}>
      <path d="M9 2h14l9 9v25a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#EF4444" />
      <path d="M23 2v9h9" fill="#FCA5A5" />
      <text x="20" y="29" textAnchor="middle" fontSize="10" fontWeight="700" fill="white" fontFamily="var(--font-sans), sans-serif">
        PDF
      </text>
    </svg>
  );
}
