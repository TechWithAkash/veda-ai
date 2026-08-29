"use client";

import {
  Sparkles,
  LayoutGrid,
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

// Solid 4-point diamond star, used for the topbar's AI icon
export function FourPointStarIcon({ className = "h-5 w-5", ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} {...props}>
      <path d="M12 2C12 7.52 7.52 12 2 12C7.52 12 12 16.48 12 22C12 16.48 16.48 12 22 12C16.48 12 12 7.52 12 2Z" />
    </svg>
  );
}

export function SparkleIcon(props) {
  return <Sparkles {...props} />;
}

export function HomeIcon({ className = "h-5 w-5", ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
    </svg>
  );
}

// "My Classroom" glyph cropped from the Figma export (gray board + presenter silhouette) — this is a
// custom multi-color asset, not a single-tone glyph, so it's rendered as an image rather than an inline SVG.
export function ClassroomIcon({ className, ...props }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- fixed static asset, not a next/image candidate here
    <img src="/classroom-icon.png" alt="" className={`${className ?? ""} object-contain`} {...props} />
  );
}

export function AssignmentsIcon(props) {
  return <FileText {...props} />;
}

export function ExamsIcon({ className = "h-5 w-5", ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <rect x="8" y="2" width="8" height="4" rx="1.5" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </svg>
  );
}

export function LibraryIcon({ className = "h-5 w-5", ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  );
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
