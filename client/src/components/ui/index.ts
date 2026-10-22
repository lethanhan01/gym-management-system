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
} from './Button'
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
} from './button-utils'
export { SubmitButton, type SubmitButtonProps } from './SubmitButton'
export { BackButton, type BackButtonProps } from './BackButton'

// Form Controls & Inputs
export { Form, type FormProps } from './Form'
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
} from './Input'
export {
  getInputClasses,
  normalizeInputSize,
  inputVariants,
  inputContainerVariants,
  inputFieldVariants,
  type InputVariantsProps,
} from './input-utils'
export {
  NumberInput,
  NumberDecrementButton,
  NumberIncrementButton,
  NumberField,
  type NumberInputProps,
  type NumberInputSize,
} from './NumberInput'
export {
  NumberInputContext,
  useNumberInputContext,
  numberStepperButtonVariants,
  normalizeNumberInputSize,
  clampNumber,
  canDecrement,
  canIncrement,
} from './number-input-utils'
export {
  OtpInput,
  OtpSlot,
  OtpSeparator,
  type OtpInputProps,
  type OtpInputRef,
  type OtpSlotProps,
  type OtpSeparatorProps,
  type OtpInputSize,
} from './OtpInput'
export {
  OtpInputContext,
  useOtpInputContext,
  otpSlotVariants,
  otpSeparatorVariants,
  normalizeOtpInputSize,
  sanitizeOtpDigits,
  resolveSlotAriaLabel,
} from './otp-input-utils'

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
} from './TagInput'
export {
  TagInputContext,
  useTagInputContext,
  tagInputWrapperVariants,
  normalizeTagInputSize,
} from './tag-input-utils'

export {
  SearchInput,
  SearchIcon,
  SearchClearButton,
  SearchSpinner,
  SearchField,
  type SearchInputProps,
  type SearchFieldProps,
  type SearchInputSize,
} from './SearchInput'
export {
  SearchInputContext,
  useSearchInputContext,
  searchContainerVariants,
  searchFieldVariants,
  SEARCH_ICON_SIZES,
  CLEAR_ICON_SIZES,
  normalizeSearchInputSize,
  resolveSearchAriaLabel,
} from './search-input-utils'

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
} from './FileUpload'
export {
  FileUploadContext,
  useFileUploadContext,
  fileUploadDropzoneVariants,
  fileUploadAvatarVariants,
  formatFileSize,
  validateFile,
} from './file-upload-utils'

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
} from './Textarea'
export {
  getTextareaClasses,
  textareaVariants,
  type TextareaVariantsProps,
} from './textarea-utils'

export { FormField, type FormFieldProps } from './FormField'
export {
  FormFieldContext,
  useFormField,
  type FormFieldContextValue,
} from './form-field-context'

export {
  Checkbox,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxDescription,
  CheckboxError,
  type CheckboxSize,
  type BaseCheckboxProps,
  type CheckboxProps,
} from './Checkbox'
export {
  getCheckboxClasses,
  checkboxBoxVariants,
  type CheckboxBoxVariantsProps,
  type CheckboxTone,
} from './checkbox-utils'

export {
  Switch,
  SwitchControl,
  SwitchThumb,
  SwitchLabel,
  SwitchDescription,
  type SwitchSize,
  type BaseSwitchProps,
  type SwitchProps,
} from './Switch'
export {
  getSwitchClasses,
  switchTrackVariants,
  switchThumbVariants,
} from './switch-utils'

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
} from './Select'
export {
  SelectContext,
  useSelectContext,
  selectTriggerVariants,
  selectContentVariants,
  selectItemVariants,
  type SelectSize,
  type SelectContextValue,
} from './select-utils'
export {
  Combobox,
  type ComboboxProps,
  type ComboboxOption,
} from './Combobox'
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
} from './RadioGroup'
export {
  radioIndicatorVariants,
  radioDotVariants,
  RadioGroupContext,
  useRadioGroupContext,
  normalizeRadioSize,
} from './radio-group-utils'

export { DatePickerInput, type DatePickerInputProps } from './DatePickerInput'
export { DateTimePickerInput, type DateTimePickerInputProps } from './DateTimePickerInput'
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
} from './date-picker-utils'
export { TimeSlotPicker, type TimeSlotPickerProps, type TimeSlot } from './TimeSlotPicker'

// Filter & Search Controls
export { FilterDropdown, type FilterDropdownProps, type FilterDropdownSize } from './FilterDropdown'
export {
  SearchToolbar,
  type SearchToolbarProps,
  type SearchToolbarVariant,
  type SearchToolbarLayout,
} from './SearchToolbar'
export { FilterBar, type FilterBarProps, type FilterChipItem } from './FilterBar'
export {
  Chip,
  type ChipProps,
  type ChipTone,
  type ChipEmphasis,
  type ChipSize,
  type ChipVariantProps,
} from './Chip'
export { chipVariants } from './chip-utils'

// Overlays, Menus & Dialogs (Radix UI Primitives)
export {
  Modal,
  ModalFooter,
  type ModalProps,
  type ModalSize,
  type ModalFooterProps,
} from './Modal'
export { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog'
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
} from './DropdownMenu'
export {
  Tooltip,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  TooltipContent,
  TooltipPortal,
  type TooltipProps,
} from './Tooltip'
export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverPortal,
  PopoverClose,
  PopoverContent,
} from './Popover'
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
} from './Sheet'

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
} from './Card'
export { cardVariants, resolveTabIndex } from './card-utils'
export { StatCard, type StatCardProps } from './StatCard'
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
} from './Table'
export { tableVariants } from './table-utils'
export {
  ResponsiveTable,
  type ColumnDef,
  type ResponsiveTableProps,
} from './ResponsiveTable'
export { Pagination, type PaginationProps } from './Pagination'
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
} from './Badge'
export {
  getBadgeClasses,
  badgeVariants,
  TONE_DOT_CLASSES,
  type BadgeVariantProps,
  type BadgeShapeVariant as BadgeShape,
} from './badge-utils'
export {
  StatusBadge,
  type StatusBadgeProps,
} from './StatusBadge'
export { type StatusTone } from '@/lib/status'
export {
  Avatar,
  AvatarGroup,
  type AvatarProps,
  type AvatarGroupProps,
  type AvatarSize,
  type AvatarShape,
  type AvatarStatus,
  type AvatarTone,
} from './Avatar'
export {
  avatarVariants,
  type AvatarVariantProps,
  hashTone,
  resolveAvatarToneClasses,
  getInitials,
} from './avatar-utils'
export { Separator, type SeparatorProps } from './Separator'
export {
  EmptyState,
  type EmptyStateProps,
  type EmptyStateSize,
} from './EmptyState'

// Navigation & Structure
export {
  Page,
  PageHeader,
  PageSkeleton,
  PageEmptyState,
  PageErrorState,
} from './PageUI'
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from './Breadcrumb'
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
} from './Tabs'
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentedControlOption,
} from './SegmentedControl'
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
} from './Accordion'
export {
  Stepper,
  type StepperProps,
  type StepItem,
  type StepperOrientation,
  type StepperSize,
} from './Stepper'
export { LanguageSwitcher } from './LanguageSwitcher'
export { ThemeToggle, type ThemeToggleProps } from './ThemeToggle'
export { ThemeSegmentedControl, type ThemeSegmentedControlProps } from './ThemeSegmentedControl'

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
} from './Alert'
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
} from './alert-utils'

export {
  ProgressBar,
  type ProgressBarProps,
  type ProgressBarTone,
  type ProgressBarSize,
  type ProgressBarVariantProps,
} from './ProgressBar'
export {
  progressBarTrackVariants,
  progressBarIndicatorVariants,
} from './progress-bar-utils'
export {
  Skeleton,
  SkeletonText,
  SkeletonCircle,
  type SkeletonProps,
  type SkeletonTextProps,
  type SkeletonCircleProps,
} from './Skeleton'

// Icons & Graphics
export {
  Icon,
  type IconProps,
  type IconSize,
  type IconTone,
} from './Icon'
export {
  LineIcon,
  type LineIconProps,
  type LineIconSize,
  type LineIconTone,
} from './LineIcon'

// Security & Data Optimization
export { SanitizedHTML, type SanitizedHTMLProps } from './SanitizedHTML'
export { VirtualDataTable, type VirtualDataTableProps, type ColumnDef as VirtualColumnDef } from './VirtualDataTable'

// Semantic Layout & Typography Primitives
export {
  Box,
  type BoxProps,
  type BoxSemanticTag,
  type BoxVariantsProps,
} from './Box'
export { boxVariants } from './box-utils'

export {
  Flex,
  HStack,
  VStack,
  type FlexProps,
  type FlexSemanticTag,
  type FlexVariantsProps,
  type HStackProps,
  type VStackProps,
} from './Flex'
export { flexVariants } from './flex-utils'

export {
  Grid,
  GridItem,
  type GridProps,
  type GridItemProps,
  type GridCols,
  type GridSemanticTag,
} from './Grid'
export { gridVariants } from './grid-utils'

export {
  Container,
  type ContainerProps,
  type ContainerSemanticTag,
  type ContainerVariantsProps,
} from './Container'
export { containerVariants } from './container-utils'

export {
  Text,
  type TextProps,
  type TextSemanticTag,
  type TextVariantsProps,
} from './Text'
export { textVariants } from './text-utils'

export {
  Heading,
  type HeadingProps,
  type HeadingLevel,
  type HeadingSize,
  type HeadingVariantsProps,
} from './Heading'
export { headingVariants } from './heading-utils'

export {
  Label,
  type LabelProps,
  type LabelVariantsProps,
} from './Label'
export { labelVariants } from './label-utils'

export {
  Image,
  ImageFallback,
  type ImageProps,
  type ImageFallbackProps,
  type ImageAspectRatio,
  type ImageFit,
  type ImageRadius,
} from './Image'
export { imageContainerVariants, imageVariants } from './image-utils'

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
} from './DescriptionList'
export { descriptionListVariants } from './description-list-utils'



