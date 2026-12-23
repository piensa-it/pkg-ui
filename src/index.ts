// Punto de entrada público de @piensa-it/ui-library.
// Los consumidores deben importar SIEMPRE desde aquí (import { Button } from
// "@piensa-it/ui-library"), no desde rutas internas — eso es lo que nos
// permite reorganizar `src/` sin romper a los repos que instalan la
// librería.
//
// El CSS (tokens + Tailwind base) se importa aquí como side-effect para que
// Vite lo extraiga a dist/style.css durante el build de librería. Cada
// consumidor decide dónde inyectarlo en su propio pipeline:
//   import "@piensa-it/ui-library/styles.css";
import "./styles/globals.css";

export {
  UI_LIBRARY_VERSION,
  UI_LIBRARY_RELEASES,
  type LibraryRelease,
  type ReleaseChannel,
} from "./version";

// --- Proveedor raíz ---
export { UiProvider, type UiProviderProps, type UiDensity } from "./components/providers/ui-provider";

// --- Primitivas simples (Tailwind puro) ---
export { Button, buttonVariants, type ButtonProps } from "./components/ui/button";
export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "./components/ui/card";
export { Badge, badgeVariants, type BadgeProps } from "./components/ui/badge";
export { Input, inputVariants, type InputProps } from "./components/ui/input";
export { Textarea, textareaVariants, type TextareaProps } from "./components/ui/textarea";
export { Label } from "./components/ui/label";
export { Separator } from "./components/ui/separator";
export { FormGrid, type FormGridProps } from "./components/ui/form-grid";
export { Stat, StatGroup, type StatProps, type StatGroupProps, type StatTrend } from "./components/ui/stat";
export { Field, type FieldProps } from "./components/ui/field";
export { Alert, AlertTitle, AlertDescription, alertVariants, type AlertProps } from "./components/ui/alert";
export {
  Skeleton,
  SkeletonCard,
  SkeletonKpi,
  SkeletonTable,
  type SkeletonProps,
  type SkeletonCardProps,
  type SkeletonKpiProps,
  type SkeletonTableProps,
} from "./components/ui/skeleton";
export { Stagger, type StaggerProps } from "./components/ui/stagger";
export { Marquee, type MarqueeProps, type MarqueeSpacing } from "./components/ui/marquee";
export { Carousel, type CarouselProps, type CarouselLabels, type CarouselSlidesPerPage } from "./components/ui/carousel";
export { Reveal, type RevealProps } from "./components/ui/reveal";
export { AnimatedNumber, type AnimatedNumberProps } from "./components/ui/animated-number";
export { EmptyState, type EmptyStateProps } from "./components/ui/empty-state";
export { InputGroup, InputGroupAddon, InputGroupAction, type InputGroupProps } from "./components/ui/input-group";
export { Icon, IconTile, type IconProps, type IconTileProps } from "./components/ui/icon";
export { Surface, type SurfaceProps } from "./components/ui/surface";
export {
  Motion,
  type MotionProps,
  type MotionPreset,
  type MotionDuration,
  type MotionRepeat,
} from "./components/ui/motion";
export {
  Illustration,
  type IllustrationProps,
  type IllustrationSize,
} from "./components/ui/illustration";
export {
  AnimatedBanner,
  type AnimatedBannerProps,
  type AnimatedBannerVariant,
} from "./components/ui/animated-banner";

// --- Primitivas de interacción (Ark UI + tema Piensa IT) ---
export { Select, type SelectProps, type SelectOption } from "./components/ui/select";
export { MultiSelect, type MultiSelectFieldProps } from "./components/ui/multi-select";
export { AutoComplete, type AutoCompleteProps } from "./components/ui/autocomplete";
export { SearchSelect, type SearchSelectProps, type SearchSelectOption } from "./components/ui/search-select";
export { Checkbox, type CheckboxProps } from "./components/ui/checkbox";
export { RadioGroup, RadioGroupItem, type RadioGroupProps, type RadioGroupItemProps } from "./components/ui/radio-group";
export { Switch, type SwitchProps } from "./components/ui/switch";
export { Rating, type RatingProps } from "./components/ui/rating";
export { Slider, type SliderProps } from "./components/ui/slider";
export { NumberInput, type NumberInputProps } from "./components/ui/number-input";
export { SearchInput, type SearchInputProps } from "./components/ui/search-input";
export { PasswordInput, type PasswordInputProps, type PasswordInputLabels } from "./components/ui/password-input";
export { PinInput, type PinInputProps, type PinInputLabels } from "./components/ui/pin-input";
export {
  PasswordResetForm,
  type PasswordResetFormProps,
  type PasswordResetFormLabels,
  type PasswordResetStep,
} from "./components/ui/password-reset-form";
export { OtpForm, type OtpFormProps, type OtpFormLabels } from "./components/ui/otp-form";
export {
  LoginForm,
  type LoginFormProps,
  type LoginFormValue,
  type LoginFormLabels,
} from "./components/ui/login-form";
export { Breadcrumb, type BreadcrumbProps, type BreadcrumbItem } from "./components/ui/breadcrumb";
export { Dialog, DialogHeader, DialogFooter, DialogTitle, DialogDescription, type DialogProps } from "./components/ui/dialog";
export {
  AppSwitcher,
  type AppSwitcherProps,
  type AppSwitcherGroup,
  type AppSwitcherItem,
  type AppSwitcherConfirm,
} from "./components/ui/app-switcher";
export { AlertDialogHost, confirmAlert, type ConfirmAlertOptions, type ConfirmAlertTone } from "./components/ui/alert-dialog";
export { Sheet, SheetHeader, SheetTitle, SheetDescription, SheetFooter, type SheetProps } from "./components/ui/sheet";
export { Popover, PopoverTrigger, PopoverContent, type PopoverProps, type PopoverTriggerProps, type PopoverContentProps } from "./components/ui/popover";
export {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuItemGroup,
  MenuItemGroupLabel,
  MenuSeparator,
  MenuCheckboxItem,
  MenuRadioItemGroup,
  MenuRadioItem,
  type MenuProps,
  type MenuTriggerProps,
  type MenuContentProps,
  type MenuItemProps,
  type MenuItemGroupProps,
  type MenuItemGroupLabelProps,
  type MenuSeparatorProps,
  type MenuCheckboxItemProps,
  type MenuRadioItemGroupProps,
  type MenuRadioItemProps,
} from "./components/ui/menu";
export { Tooltip, type TooltipProps } from "./components/ui/tooltip";
export { Tabs, TabPanel, type TabsProps, type TabPanelProps } from "./components/ui/tabs";
export { Accordion, AccordionTab, type AccordionProps, type AccordionTabProps } from "./components/ui/accordion";
export { Avatar, type AvatarProps } from "./components/ui/avatar";
export { DEFAULT_AVATAR_COLORS, DEFAULT_AVATAR_COLOR_LABELS } from "./lib/avatar-colors";
export { BUNDLED_PALETTES, FONT_PRESETS, BUNDLED_LOOKS } from "./lib/appearance-presets";
export {
  AppearanceSettings,
  type AppearanceSettingsProps,
  type AppearanceValue,
  type AppearanceTheme,
  type AppearancePalette,
  type AppearanceSection,
  type AppearanceLabels,
} from "./components/ui/appearance-settings";
export {
  AvatarPicker,
  type AvatarPickerProps,
  type AvatarPickerValue,
  type AvatarPickerChange,
  type AvatarPickerLabels,
} from "./components/ui/avatar-picker";
export {
  ProfileForm,
  type ProfileFormProps,
  type ProfileFormValue,
  type ProfileFormChange,
  type ProfileFormLabels,
  type ProfileField,
} from "./components/ui/profile-form";
export { Progress, type ProgressProps } from "./components/ui/progress";
export { Toaster, toast, type ToastOptions } from "./components/ui/toast";

// --- Datos complejos (Ark UI / TanStack Table / Recharts + tema Piensa IT) ---
export { DataTable, Column, type DataTableProps, type ColumnProps, type DataTableValue } from "./components/ui/data-table";
export { buildTree, type BuildTreeOptions, type TreeRow } from "./lib/tree";
export { Pagination, type PaginationProps } from "./components/ui/pagination";
export {
  PivotTable,
  type PivotTableProps,
  type PivotField,
  type PivotDatum,
  type PivotAggregation,
} from "./components/ui/pivot-table";
export { DatePicker, type DatePickerProps } from "./components/ui/date-picker";
export {
  Chart,
  type ChartProps,
  type ChartSeries,
  type ChartDatum,
  type ChartReferenceLine,
  type ChartYAxis,
  type ChartAxisDomainValue,
} from "./components/ui/chart";
export { FileUpload, type FileUploadProps } from "./components/ui/file-upload";

// Utilidades de color, para que una app que redefine tokens pueda comprobar
// el contraste de sus propios pares.
export { contrastRatio, relativeLuminance, parseHsl, type Rgb } from "./lib/color";

// --- Layout ---
// Armazón de aplicación: lo que antes escribía cada producto por su cuenta.
export {
  AppShell,
  type AppShellProps,
  type SidebarVariant,
  type AppShellLayout,
  type SidebarTone,
} from "./components/layout/app-shell";
export {
  SidebarIdentity,
  type SidebarIdentityProps,
  type SidebarIdentitySegment,
  type SidebarIdentitySystem,
  type SidebarIdentityOption,
  type SidebarIdentityDialog,
} from "./components/layout/sidebar-identity";
export {
  NotificationsMenu,
  type NotificationsMenuProps,
  type NotificationItem,
  type NotificationsLabels,
} from "./components/layout/notifications-menu";
export { SidebarSearch, type SidebarSearchProps } from "./components/layout/sidebar-search";
export { ScreenSearch, type ScreenSearchProps } from "./components/layout/screen-search";
export { normalizeSearch } from "./lib/search";
export {
  SidebarBrand,
  type SidebarBrandProps,
  type SidebarBrandGroup,
  type SidebarBrandOption,
} from "./components/layout/sidebar-brand";
export {
  SidebarNav,
  SidebarNavGroup,
  SidebarNavItem,
  type SidebarNavProps,
  type SidebarNavGroupProps,
  type SidebarNavItemProps,
} from "./components/layout/sidebar-nav";
export { useSidebar, type SidebarState } from "./components/layout/sidebar-context";
export {
  Toolbar,
  ToolbarSeparator,
  type ToolbarProps,
  type ToolbarSeparatorProps,
} from "./components/layout/toolbar";
export { PageContainer, type PageContainerProps } from "./components/layout/page-container";
export { PageHeader, type PageHeaderProps } from "./components/layout/page-header";
export { AppVersion, type AppVersionProps } from "./components/layout/app-version";
export {
  UserMenu,
  type UserMenuProps,
  type UserMenuUser,
  type UserMenuItem,
  type UserMenuLabels,
} from "./components/layout/user-menu";
export {
  SettingsPage,
  type SettingsPageProps,
  type SettingsPageLabels,
  type SettingsSection,
} from "./components/layout/settings-page";
export { AuthLayout, type AuthLayoutProps } from "./components/layout/auth-layout";
export { initialsFrom } from "./lib/initials";
export { GlobalErrorBoundary, type GlobalErrorBoundaryProps } from "./components/layout/global-error-boundary";

// --- Marketing / sitios públicos ---
export { PublicHeader, type PublicHeaderProps, type PublicHeaderLabels, type LinkComponent, type LinkComponentProps } from "./components/marketing/public-header";
export { PublicFooter, type PublicFooterProps, type PublicFooterLabels } from "./components/marketing/public-footer";
export { ImageCarouselBackdrop, type ImageCarouselBackdropProps } from "./components/marketing/image-carousel-backdrop";
export { ProductShowcase, type ProductShowcaseProps, type ProductScreen } from "./components/marketing/product-showcase";
export {
  Section,
  SectionHeading,
  Eyebrow,
  Highlight,
  type SectionProps,
  type SectionHeadingProps,
  type EyebrowProps,
  type HighlightProps,
  type MarketingBackground,
} from "./components/marketing/section";
export { FeatureGrid, type FeatureGridProps, type FeatureItem, type FeatureTone } from "./components/marketing/feature-grid";
export { Hero, type HeroProps } from "./components/marketing/hero";
export { PageHero, type PageHeroProps } from "./components/marketing/page-hero";
export { StatRow, type StatRowProps, type StatItem } from "./components/marketing/stat-row";
export { ProcessSteps, type ProcessStepsProps, type ProcessStep } from "./components/marketing/process-steps";
export { Checklist, type ChecklistProps, type ChecklistItem } from "./components/marketing/checklist";
export { SplitSection, type SplitSectionProps } from "./components/marketing/split-section";
export { CtaBanner, type CtaBannerProps } from "./components/marketing/cta-banner";
export { ProductSignature, type ProductSignatureProps, type ProductSignatureOptions } from "./components/marketing/product-signature";
export { LanguageSwitcher, type LanguageSwitcherProps, type LanguageOption } from "./components/marketing/language-switcher";
export { ContactSection, type ContactSectionProps, type ContactChannel } from "./components/marketing/contact-section";
export { whatsappHref, mailtoHref } from "./components/marketing/contact-links";
export {
  ContactForm,
  type ContactFormProps,
  type ContactFormValues,
  type ContactFormLabels,
  type ContactFieldName,
} from "./components/marketing/contact-form";
export { TestimonialCard, type TestimonialCardProps, type TestimonialAuthor, type TestimonialProduct } from "./components/marketing/testimonial-card";
export { ProductCatalog, type ProductCatalogProps, type CatalogProduct } from "./components/marketing/product-catalog";
export {
  PricingPlans,
  PricingTable,
  type PricingPlansProps,
  type PricingPlan,
  type PricingCategory,
  type PricingTableProps,
  type PricingTableGroup,
  type PricingColumn,
  type PriceFormat,
} from "./components/marketing/pricing";
export { CodeBlock, type CodeBlockProps, type CodeSnippet, type CodeBlockLabels } from "./components/ui/code-block";
export {
  DocsLayout,
  type DocsLayoutProps,
  type DocsLayoutLabels,
  type DocsNavGroup,
  type DocsNavItem,
  type DocsTocItem,
  type DocsPageLink,
} from "./components/docs/docs-layout";
export { DocsProse, type DocsProseProps } from "./components/docs/docs-prose";
export {
  ThemeToggle,
  ThemeScript,
  themeScript,
  type ThemeToggleProps,
  type ThemeToggleLabels,
  type ThemeScriptProps,
  type ThemePreference,
} from "./components/ui/theme-toggle";

// --- Utilidades ---
export { cn } from "./lib/utils";
export {
  createPalette,
  paletteDeclarations,
  THEMABLE_TOKENS,
  type BrandColors,
  type CreatePaletteOptions,
  type TokenColor,
} from "./lib/palette";
export {
  iconConfig,
  type IconSize,
  type IconColor,
  type ContainerSize,
  type ContainerColor,
  type ContainerVariant,
  type ContainerShape,
} from "./lib/iconConfig";
export * from "./icons";
