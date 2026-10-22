// Semantic Variants & Tokens Contracts (SEM-PROPS)
export {
  TONES,
  EMPHASES,
  SIZES,
  type Tone,
  type Emphasis,
  type Size,
  type FgRole,
  isValidTone,
  isValidEmphasis,
  isValidSize,
} from '@/lib/variants'
export { TONE_STYLES, toneClasses } from '@/lib/tone-styles'

// Buttons & Actions
export {
  Button,
  ButtonLink,
  ButtonAnchor,
  ButtonContent,
  ButtonIcon,
  ButtonSpinner,
  ButtonText,
  type ButtonVariant,
  type ButtonSize,
  type ModernButtonVariant,
  type ModernButtonSize,
  type BaseButtonProps,
  type ButtonProps,
  type ButtonLinkProps,
  type ButtonAnchorProps,
  type ButtonIconProps,
  type ButtonSpinnerProps,
  type ButtonTextProps,
  type ButtonContentProps,
  type ButtonWidth,
  type ButtonContextValue,
} from './actions/Button'
export {
  ButtonContext,
  useButtonContext,
  useButtonRuntimeProps,
  buttonVariants,
  getButtonClasses,
  normalizeButtonSize,
  normalizeButtonVariant,
  resolveButtonWidth,
  type ButtonVariantsProps,
  type ButtonRuntimePropsOptions,
} from './actions/button-utils'
export { SubmitButton, type SubmitButtonProps } from './actions/SubmitButton'
export { BackButton, type BackButtonProps } from './actions/BackButton'

// Form Controls & Inputs
export { Form, type FormProps } from './forms/Form'
export {
  Input,
  InputField,
  InputLeadingVisual,
  InputTrailingAction,
  InputPasswordToggle,
  InputClearButton,
  InputSpinner,
  type InputSize,
  type InputTone,
  type InputWidth,
  type BaseInputProps,
  type InputProps,
} from './forms/Input'
export {
  getInputClasses,
  normalizeInputSize,
  inputVariants,
  inputContainerVariants,
  inputFieldVariants,
  type InputVariantsProps,
} from './forms/input-utils'
export {
  NumberInput,
  NumberDecrementButton,
  NumberIncrementButton,
  NumberField,
  type NumberInputProps,
  type NumberInputSize,
} from './forms/NumberInput'
export {
  NumberInputContext,
  useNumberInputContext,
  numberStepperButtonVariants,
  normalizeNumberInputSize,
  clampNumber,
  canDecrement,
  canIncrement,
} from './forms/number-input-utils'
export {
  OtpInput,
  OtpSlot,
  OtpSeparator,
  type OtpInputProps,
  type OtpInputRef,
  type OtpSlotProps,
  type OtpSeparatorProps,
  type OtpInputSize,
} from './forms/OtpInput'
export {
  OtpInputContext,
  useOtpInputContext,
  otpSlotVariants,
  otpSeparatorVariants,
  normalizeOtpInputSize,
  sanitizeOtpDigits,
  resolveSlotAriaLabel,
} from './forms/otp-input-utils'

export {
  TagInput,
  TagList,
  TagItem,
  TagField,
  type TagInputProps,
  type TagListProps,
  type TagItemProps,
  type TagFieldProps,
  type TagInputSize,
} from './forms/TagInput'
export {
  TagInputContext,
  useTagInputContext,
  tagInputWrapperVariants,
  normalizeTagInputSize,
} from './forms/tag-input-utils'

export {
  SearchInput,
  SearchIcon,
  SearchClearButton,
  SearchSpinner,
  SearchField,
  type SearchInputProps,
  type SearchFieldProps,
  type SearchInputSize,
} from './forms/SearchInput'
export {
  SearchInputContext,
  useSearchInputContext,
  searchContainerVariants,
  searchFieldVariants,
  SEARCH_ICON_SIZES,
  CLEAR_ICON_SIZES,
  normalizeSearchInputSize,
  resolveSearchAriaLabel,
} from './forms/search-input-utils'

export {
  FileUpload,
  FileUploadDropzone,
  FileUploadAvatar,
  FileUploadPreview,
  FileUploadProgressBar,
  FileUploadRemoveButton,
  type FileUploadProps,
  type FileUploadDropzoneProps,
  type FileUploadVariant,
} from './forms/FileUpload'
export {
  FileUploadContext,
  useFileUploadContext,
  fileUploadDropzoneVariants,
  fileUploadAvatarVariants,
  formatFileSize,
  validateFile,
} from './forms/file-upload-utils'

export {
  Textarea,
  TextareaField,
  TextareaCounter,
  TextareaHelperText,
  type BaseTextareaProps,
  type TextareaProps,
  type TextareaSize,
  type TextareaTone,
  type TextareaResize,
  type TextareaWidth,
} from './forms/Textarea'
export {
  getTextareaClasses,
  textareaVariants,
  type TextareaVariantsProps,
} from './forms/textarea-utils'

export { FormField, type FormFieldProps } from './forms/FormField'
export {
  FormFieldContext,
  useFormField,
  type FormFieldContextValue,
} from './forms/form-field-context'

export {
  Checkbox,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxDescription,
  CheckboxError,
  type CheckboxSize,
  type BaseCheckboxProps,
  type CheckboxProps,
} from './forms/Checkbox'
export {
  getCheckboxClasses,
  checkboxBoxVariants,
  type CheckboxBoxVariantsProps,
  type CheckboxTone,
} from './forms/checkbox-utils'

export {
  Switch,
  SwitchControl,
  SwitchThumb,
  SwitchLabel,
  SwitchDescription,
  type SwitchSize,
  type BaseSwitchProps,
  type SwitchProps,
} from './forms/Switch'
export {
  getSwitchClasses,
  switchTrackVariants,
  switchThumbVariants,
} from './forms/switch-utils'

export {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectSearchInput,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectEmpty,
  type SelectProps,
  type SelectOptionProps,
  type SelectOption,
} from './forms/Select'
export {
  SelectContext,
  useSelectContext,
  selectTriggerVariants,
  selectContentVariants,
  selectItemVariants,
  type SelectSize,
  type SelectContextValue,
} from './forms/select-utils'
export {
  Combobox,
  type ComboboxProps,
  type ComboboxOption,
} from './forms/Combobox'
export {
  RadioGroup,
  RadioItem,
  RadioCard,
  RadioIndicator,
  RadioLabel,
  RadioDescription,
  type RadioSize,
  type RadioOrientation,
  type RadioItemProps,
  type RadioCardProps,
  type RadioGroupProps,
} from './forms/RadioGroup'
export {
  radioIndicatorVariants,
  radioDotVariants,
  RadioGroupContext,
  useRadioGroupContext,
  normalizeRadioSize,
} from './forms/radio-group-utils'

export { DatePickerInput, type DatePickerInputProps } from './forms/DatePickerInput'
export { DateTimePickerInput, type DateTimePickerInputProps } from './forms/DateTimePickerInput'
export {
  CalendarDropdown,
  dayPickerClassNames,
  isDayPickerDropdownTarget,
  DEFAULT_FROM_YEAR,
  DEFAULT_FUTURE_YEARS,
  PARSE_FORMATS,
  tryParseUserInput,
  resolveCalendarFromDate,
  resolveCalendarToDate,
  resolveInitialMonth,
  pad,
  inRange,
} from './forms/date-picker-utils'
export { TimeSlotPicker, type TimeSlotPickerProps, type TimeSlot } from './forms/TimeSlotPicker'

// Filter & Search Controls
export { FilterDropdown, type FilterDropdownProps, type FilterDropdownSize } from './forms/FilterDropdown'
export {
  SearchToolbar,
  type SearchToolbarProps,
  type SearchToolbarVariant,
  type SearchToolbarLayout,
} from './forms/SearchToolbar'
export { FilterBar, type FilterBarProps, type FilterChipItem } from './forms/FilterBar'
export {
  Chip,
  type ChipProps,
  type ChipTone,
  type ChipEmphasis,
  type ChipSize,
  type ChipVariantProps,
} from './data-display/Chip'
export { chipVariants } from './data-display/chip-utils'

// Overlays, Menus & Dialogs (Radix UI Primitives)
export {
  Modal,
  ModalFooter,
  type ModalProps,
  type ModalSize,
  type ModalFooterProps,
} from './overlay/Modal'
export { ConfirmDialog, type ConfirmDialogProps } from './overlay/ConfirmDialog'
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
} from './overlay/DropdownMenu'
export {
  Tooltip,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  TooltipContent,
  TooltipPortal,
  type TooltipProps,
} from './overlay/Tooltip'
export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverPortal,
  PopoverClose,
  PopoverContent,
} from './overlay/Popover'
export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetPortal,
  SheetOverlay,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  type SheetSide,
  type SheetContentProps,
} from './overlay/Sheet'

// Data Display & Containers
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardMedia,
  CardContent,
  CardFooter,
  CardRibbon,
  CardSkeleton,
  type CardProps,
  type CardVariant,
  type CardPadding,
  type CardSemanticTag,
  type CardAspectRatio,
  type CardHeadingTag,
  type CardTitleSize,
  type CardHeaderProps,
  type CardTitleProps,
  type CardDescriptionProps,
  type CardMediaProps,
  type CardContentProps,
  type CardFooterProps,
  type CardRibbonProps,
  type CardSkeletonProps,
} from './data-display/Card'
export { cardVariants, resolveTabIndex } from './data-display/card-utils'
export { StatCard, type StatCardProps } from './data-display/StatCard'
export {
  Table,
  TableContainer,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
  TableEmpty,
  type TableProps,
  type TableContainerProps,
  type TableVariantsProps,
} from './data-display/Table'
export { tableVariants } from './data-display/table-utils'
export {
  ResponsiveTable,
  type ColumnDef,
  type ResponsiveTableProps,
} from './data-display/ResponsiveTable'
export { Pagination, type PaginationProps } from './navigation/Pagination'
export {
  Badge,
  BadgeDot,
  BadgeIcon,
  BadgeText,
  type BadgeTone,
  type BadgeEmphasis,
  type BadgeSize,
  type BadgeShapeVariant,
  type StatusDomain,
  type BaseBadgeProps,
  type BadgeProps,
  type BadgeDotProps,
  type BadgeIconProps,
  type BadgeTextProps,
} from './data-display/Badge'
export {
  getBadgeClasses,
  badgeVariants,
  TONE_DOT_CLASSES,
  type BadgeVariantProps,
  type BadgeShapeVariant as BadgeShape,
} from './data-display/badge-utils'
export {
  StatusBadge,
  type StatusBadgeProps,
} from './data-display/StatusBadge'
export { type StatusTone } from '@/utils/status'
export {
  Avatar,
  AvatarGroup,
  type AvatarProps,
  type AvatarGroupProps,
  type AvatarSize,
  type AvatarShape,
  type AvatarStatus,
  type AvatarTone,
} from './data-display/Avatar'
export {
  avatarVariants,
  type AvatarVariantProps,
  hashTone,
  resolveAvatarToneClasses,
  getInitials,
} from './data-display/avatar-utils'
export { Separator, type SeparatorProps } from './layout/Separator'
export {
  EmptyState,
  type EmptyStateProps,
  type EmptyStateSize,
} from './feedback/EmptyState'

// Navigation & Structure
export {
  Page,
  PageHeader,
  PageSkeleton,
  PageEmptyState,
  PageErrorState,
} from './layout/PageUI'
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from './navigation/Breadcrumb'
export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  TabsBar,
  type TabsProps,
  type TabsListProps,
  type TabsTriggerProps,
  type TabsContentProps,
  type TabItem,
  type TabsBarProps,
  type TabsVariant,
  type TabsSize,
  type TabsContextValue,
  useTabsContext,
} from './navigation/Tabs'
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentedControlOption,
} from './navigation/SegmentedControl'
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  AccordionGroup,
  type AccordionProps,
  type AccordionItemProps,
  type AccordionTriggerProps,
  type AccordionContentProps,
  type AccordionGroupItem,
  type AccordionGroupProps,
  type AccordionType,
  type AccordionVariant,
  type AccordionContextValue,
  type AccordionItemContextValue,
  useAccordionContext,
  useAccordionItemContext,
} from './data-display/Accordion'
export {
  Stepper,
  type StepperProps,
  type StepItem,
  type StepperOrientation,
  type StepperSize,
} from './navigation/Stepper'
export { LanguageSwitcher } from './typography/LanguageSwitcher'
export { ThemeToggle, type ThemeToggleProps } from './navigation/ThemeToggle'
export { ThemeSegmentedControl, type ThemeSegmentedControlProps } from './navigation/ThemeSegmentedControl'

export {
  Alert,
  AlertTitle,
  AlertDescription,
  AlertIcon,
  AlertAction,
  AlertCloseButton,
  AlertProgressBar,
  type AlertProps,
  type AlertTitleProps,
  type AlertDescriptionProps,
  type AlertIconProps,
  type AlertActionProps,
  type AlertCloseButtonProps,
  type AlertProgressBarProps,
  type AlertTone,
  type AlertEmphasis,
  type AlertVariantProps,
  type AlertContextValue,
} from './feedback/Alert'
export {
  alertVariants,
  AlertContext,
  useAlertContext,
  getDefaultAlertIcon,
  getDefaultAlertIconComponent,
  useAlertAutoDismiss,
  useAlertRuntimeProps,
  type UseAlertAutoDismissOptions,
  type UseAlertRuntimePropsOptions,
} from './feedback/alert-utils'

export {
  ProgressBar,
  type ProgressBarProps,
  type ProgressBarTone,
  type ProgressBarSize,
  type ProgressBarVariantProps,
} from './feedback/ProgressBar'
export {
  progressBarTrackVariants,
  progressBarIndicatorVariants,
} from './feedback/progress-bar-utils'
export {
  Skeleton,
  SkeletonText,
  SkeletonCircle,
  type SkeletonProps,
  type SkeletonTextProps,
  type SkeletonCircleProps,
} from './feedback/Skeleton'

// Icons & Graphics
export {
  Icon,
  type IconProps,
  type IconSize,
  type IconTone,
} from './typography/Icon'
export {
  LineIcon,
  type LineIconProps,
  type LineIconSize,
  type LineIconTone,
} from './typography/LineIcon'

// Security & Data Optimization
export { SanitizedHTML, type SanitizedHTMLProps } from './typography/SanitizedHTML'
export { VirtualDataTable, type VirtualDataTableProps, type ColumnDef as VirtualColumnDef } from './data-display/VirtualDataTable'

// Semantic Layout & Typography Primitives
export {
  Box,
  type BoxProps,
  type BoxSemanticTag,
  type BoxVariantsProps,
} from './layout/Box'
export { boxVariants } from './layout/box-utils'

export {
  Flex,
  HStack,
  VStack,
  type FlexProps,
  type FlexSemanticTag,
  type FlexVariantsProps,
  type HStackProps,
  type VStackProps,
} from './layout/Flex'
export { flexVariants } from './layout/flex-utils'

export {
  Grid,
  GridItem,
  type GridProps,
  type GridItemProps,
  type GridCols,
  type GridSemanticTag,
} from './layout/Grid'
export { gridVariants } from './layout/grid-utils'

export {
  Container,
  type ContainerProps,
  type ContainerSemanticTag,
  type ContainerVariantsProps,
} from './layout/Container'
export { containerVariants } from './layout/container-utils'

export {
  Text,
  type TextProps,
  type TextSemanticTag,
  type TextVariantsProps,
} from './typography/Text'
export { textVariants } from './typography/text-utils'

export {
  Heading,
  type HeadingProps,
  type HeadingLevel,
  type HeadingSize,
  type HeadingVariantsProps,
} from './typography/Heading'
export { headingVariants } from './typography/heading-utils'

export {
  Label,
  type LabelProps,
  type LabelVariantsProps,
} from './forms/Label'
export { labelVariants } from './forms/label-utils'

export {
  Image,
  ImageFallback,
  type ImageProps,
  type ImageFallbackProps,
  type ImageAspectRatio,
  type ImageFit,
  type ImageRadius,
} from './data-display/Image'
export { imageContainerVariants, imageVariants } from './data-display/image-utils'

export {
  DescriptionList,
  DescriptionItem,
  DescriptionTerm,
  DescriptionDetails,
  type DescriptionListProps,
  type DescriptionItemProps,
  type DescriptionTermProps,
  type DescriptionDetailsProps,
  type DescriptionItemData,
} from './data-display/DescriptionList'
export { descriptionListVariants } from './data-display/description-list-utils'



