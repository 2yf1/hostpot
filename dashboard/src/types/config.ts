export interface BrandConfig {
  name: string;
  subtitle: string;
  copyright: string;
  logoUrl: string;
}

export type ThemeMode = "dark" | "light";

export interface ThemePalette {
  bgMain: string;
  bgSecondary: string;
  bgSurface: string;
  card: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
}

export interface ThemeConfig {
  mode: ThemeMode;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  accent: string;
  fontFamily: string;
  titleSize: string;
  buttonFontSize: string;
  radiusMd: string;
  radiusLg: string;
  containerWidth: string;
  inputHeight: string;
  buttonHeight: string;
  backgroundImage: string;
  dark: ThemePalette;
  light: ThemePalette;
}

export interface TickerItem {
  icon: string;
  text: string;
}

export interface PriceItem {
  value: string;
  duration: string;
  quota: string;
  validity: string;
  visible: boolean;
}

export interface StoreItem {
  name: string;
  phone: string;
  address: string;
  visible: boolean;
}

export interface ContactItem {
  type: "phone" | "whatsapp" | "address";
  label: string;
  value: string;
  visible: boolean;
}

export interface StatusDetailItem {
  key: string;
  label: string;
  visible: boolean;
}

export interface LogoutDetailItem {
  key: string;
  label: string;
  visible: boolean;
}

export interface SpeedOption {
  id: string;
  name: string;
  emoji: string;
  rate: string;
  visible: boolean;
}

export interface AdItem {
  image: string;
  caption: string;
  alt: string;
  link: string;
  visible: boolean;
}

export interface AdPages {
  login: boolean;
  status: boolean;
  advert: boolean;
  logout: boolean;
}

export interface AdsConfig {
  enabled: boolean;
  autoplay: boolean;
  interval: number;
  pages: AdPages;
  items: AdItem[];
}

export type AnimationType = "fade" | "slide" | "float" | "glow";

export interface AnimationPages {
  login: boolean;
  status: boolean;
  logout: boolean;
  error: boolean;
  advert: boolean;
  alogin: boolean;
}

export interface AnimationsConfig {
  enabled: boolean;
  type: AnimationType;
  duration: number;
  pages: AnimationPages;
}

export interface LoginVisibility {
  brand: boolean;
  ads: boolean;
  welcome: boolean;
  ticker: boolean;
  wallet: boolean;
  speed: boolean;
  voucher: boolean;
  submit: boolean;
  prices: boolean;
  stores: boolean;
  contact: boolean;
  copyright: boolean;
}

export interface StatusVisibility {
  brand: boolean;
  ads: boolean;
  success: boolean;
  greeting: boolean;
  details: boolean;
  refresh: boolean;
  rest: boolean;
  speed: boolean;
  logout: boolean;
  footer: boolean;
}

export interface LogoutVisibility {
  brand: boolean;
  ads: boolean;
  details: boolean;
  actions: boolean;
  footer: boolean;
}

export interface SimpleVisibility {
  brand: boolean;
  footer: boolean;
  ads?: boolean;
}

export interface VisibilityConfig {
  login: LoginVisibility;
  status: StatusVisibility;
  logout: LogoutVisibility;
  error: SimpleVisibility;
  advert: SimpleVisibility;
  alogin: SimpleVisibility;
}

export interface LoginConfig {
  pageTitle: string;
  welcome: { enabled: boolean; text: string };
  ticker: { enabled: boolean; items: TickerItem[] };
  heading: { title: string; subtitle: string };
  voucher: {
    label: string;
    placeholder: string;
    submitText: string;
    iconUrl: string;
  };
  wallet: {
    enabled: boolean;
    title: string;
    logoUrl: string;
    codeLabel: string;
    code: string;
    copyToast: string;
    steps: string[];
  };
  prices: {
    enabled: boolean;
    buttonText: string;
    title: string;
    subtitle: string;
    closeText: string;
    currency: string;
    items: PriceItem[];
  };
  stores: {
    enabled: boolean;
    buttonText: string;
    title: string;
    subtitle: string;
    closeText: string;
    items: StoreItem[];
  };
  speed: {
    enabled: boolean;
    label: string;
    modalTitle: string;
    modalSubtitle: string;
    default: string;
    options: SpeedOption[];
  };
  contact: {
    enabled: boolean;
    title: string;
    buttonText: string;
    modalTitle: string;
    modalSubtitle: string;
    items: ContactItem[];
  };
}

export interface SectionFooter {
  name: string;
  text: string;
}

export interface SessionLabels {
  username: string;
  ip: string;
  mac: string;
  uptime: string;
  remaining: string;
  download: string;
  upload: string;
  balance: string;
}

export interface StatusLabels {
  username: string;
  ip: string;
  download: string;
  upload: string;
  uptime: string;
  remaining: string;
  balance: string;
  currentSpeed: string;
}

export interface StatusConfig {
  title: string;
  subtitle: string;
  successTitle: string;
  successText: string;
  greetingTrial: string;
  greetingUserPrefix: string;
  detailsTitle: string;
  details: StatusDetailItem[];
  labels: StatusLabels;
  refresh: {
    enabled: boolean;
    showToggle: boolean;
    label: string;
    onText: string;
    offText: string;
    countdownText: string;
    unavailableText: string;
  };
  rest: {
    enabled: boolean;
    showButton: boolean;
    buttonText: string;
    link: string;
    autoRedirect: boolean;
    seconds: number;
    label: string;
    unitText: string;
    countdownText: string;
  };
  speedChange: {
    enabled: boolean;
    buttonText: string;
    title: string;
    subtitle: string;
    currentLabel: string;
    confirmText: string;
    cancelText: string;
    note: string;
  };
  logoutText: string;
  footer: SectionFooter;
}

export interface LogoutConfig {
  title: string;
  heading: string;
  message: string;
  detailsTitle: string;
  details: LogoutDetailItem[];
  labels: SessionLabels;
  currentLoginText: string;
  newLoginText: string;
  footer: SectionFooter;
}

export interface ErrorConfig {
  title: string;
  heading: string;
  descriptionLine1: string;
  descriptionLine2: string;
  backText: string;
  footer: string;
}

export interface AdvertConfig {
  title: string;
  heading: string;
  message: string;
  manualText: string;
  footer: string;
}

export interface AloginConfig {
  title: string;
  heading: string;
  messageLine1: string;
  messageLine2: string;
  linkText: string;
  footer: string;
}

export interface HotspotConfig {
  version: number;
  brand: BrandConfig;
  theme: ThemeConfig;
  ads: AdsConfig;
  animations: AnimationsConfig;
  visibility: VisibilityConfig;
  login: LoginConfig;
  status: StatusConfig;
  logout: LogoutConfig;
  error: ErrorConfig;
  advert: AdvertConfig;
  alogin: AloginConfig;
}

/** نسخة محفوظة من إعدادات القالب — تُستخدم للرجوع إليها وتعديلها لاحقاً. */
export interface SavedTemplate {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  config: HotspotConfig;
}

/**
 * شكل ملف dashboard/data/templates.json.
 * `draft` يُستخدم فقط عندما لا يوجد قالب نشط، لتجنّب تكرار الإعدادات
 * نفسها مرتين داخل الملف عندما تكون مضمّنة في القالب النشط.
 */
export interface DashboardFileState {
  schemaVersion: number;
  updatedAt: number;
  activeTemplateId: string | null;
  templates: SavedTemplate[];
  draft: HotspotConfig | null;
}

export type PreviewPage =
  | "login"
  | "status"
  | "logout"
  | "error"
  | "advert"
  | "alogin";

export type DeviceSize = "mobile" | "tablet" | "desktop";
