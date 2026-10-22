import { useTranslation } from 'react-i18next'
import { SearchInput, Select } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'

export type SortOption = 'ratingDesc' | 'reviewsDesc' | 'nameAsc'

export interface ChooseTrainerToolbarProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  sortBy: SortOption
  onSortChange: (sort: SortOption) => void
}

export function ChooseTrainerToolbar({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
}: ChooseTrainerToolbarProps) {
  const { t } = useTranslation('member')

  return (
    <Flex
      direction="column"
      align="stretch"
      justify="between"
      gap={3}
      className="sm:flex-row sm:items-center p-3 rounded-2xl bg-surface-card border border-border-default"
    >
      <Box className="flex-1 min-w-[240px]">
        <SearchInput
          value={searchQuery}
          onChange={onSearchChange}
          placeholder={t('chooseTrainer.searchPlaceholder')}
          aria-label={t('chooseTrainer.searchPlaceholder')}
          size="md"
        />
      </Box>
      <Box className="w-full sm:w-56">
        <Select
          id="choose-trainer-sort-select"
          value={sortBy}
          onValueChange={(v) => onSortChange(v as SortOption)}
          ariaLabel={t('chooseTrainer.sortLabel')}
          options={[
            { value: 'ratingDesc', label: t('chooseTrainer.sortOptions.ratingDesc') },
            { value: 'reviewsDesc', label: t('chooseTrainer.sortOptions.reviewsDesc') },
            { value: 'nameAsc', label: t('chooseTrainer.sortOptions.nameAsc') },
          ]}
        />
      </Box>
    </Flex>
  )
}
