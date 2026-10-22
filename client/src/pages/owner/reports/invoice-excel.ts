import type { TFunction } from 'i18next'
import { formatDateTime } from '@/utils/date'
import type { Payment, PaymentMethod, PaymentStatus } from '@/services/payment.service'

type Translate = TFunction<'owner'>

/**
 * Các mã màu tĩnh chuẩn theo lược đồ Microsoft Excel XML (SpreadsheetML 2003).
 * Lưu ý kỹ thuật: Microsoft Excel chỉ nhận diện mã 6-digit RGB HEX trực tiếp trong thuộc tính ss:Color.
 * Trình xem bảng tính không hỗ trợ CSS variables var(--color-*) hay Tailwind utility classes.
 */
const EXCEL_XML_META_COLOR = '#66756D'
const EXCEL_XML_HEADER_COLOR = '#DDF4EA'

function memberName(payment: Payment, t: Translate): string {
  return payment.member?.fullName ?? t('reports.invoices.memberFallback', { id: payment.memberId })
}

function memberCode(payment: Payment): string {
  return payment.member?.memberCode ?? `ID ${payment.memberId}`
}

function serviceName(payment: Payment): string {
  return payment.service?.name ?? payment.packageName
}

function paymentMethodLabel(method: PaymentMethod, t: Translate): string {
  if (method === 'cash') return t('reports.revenue.paymentMethod.cash')
  if (method === 'bank_card') return t('reports.invoices.methodBankCard')
  if (method === 'ewallet') return t('reports.invoices.methodEwallet')
  return method
}

function staffCode(payment: Payment): string {
  return payment.staff?.staffCode ?? '—'
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function excelStringCell(value: string, styleId?: string): string {
  const style = styleId ? ` ss:StyleID="${styleId}"` : ''
  return `<Cell${style}><Data ss:Type="String">${escapeXml(value)}</Data></Cell>`
}

function excelNumberCell(value: number, styleId?: string): string {
  const style = styleId ? ` ss:StyleID="${styleId}"` : ''
  return `<Cell${style}><Data ss:Type="Number">${Number.isFinite(value) ? value : 0}</Data></Cell>`
}

export function paymentListExcelXml(
  rows: Payment[],
  filters: { from: string; to: string; method: string; status: string; sort: string },
  staffNameFn: (p: Payment) => string,
  statusLabelFn: (s: PaymentStatus) => string,
  transactionCodeFn: (p: Payment) => string,
  t: Translate
): string {
  const header = [
    t('reports.invoices.export.colDate'),
    t('reports.invoices.export.colId'),
    t('reports.invoices.export.colMember'),
    t('reports.invoices.export.colPackage'),
    t('reports.invoices.export.colAmount'),
    t('reports.invoices.export.colMethod'),
    t('reports.invoices.export.colStatus'),
    t('reports.invoices.export.colStaff'),
  ]
  const filterText = [
    t('reports.invoices.export.filterFrom', {
      value: filters.from || t('reports.revenue.paymentMethod.all'),
    }),
    t('reports.invoices.export.filterTo', {
      value: filters.to || t('reports.revenue.paymentMethod.all'),
    }),
    t('reports.invoices.export.filterMethod', { value: filters.method }),
    t('reports.invoices.export.filterStatus', { value: filters.status }),
    t('reports.invoices.export.filterSort', { value: filters.sort }),
  ].join(' | ')

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Title"><Font ss:Bold="1" ss:Size="16"/></Style>
    <Style ss:ID="Meta"><Font ss:Color="${EXCEL_XML_META_COLOR}"/></Style>
    <Style ss:ID="Header"><Font ss:Bold="1"/><Interior ss:Color="${EXCEL_XML_HEADER_COLOR}" ss:Pattern="Solid"/></Style>
    <Style ss:ID="Amount"><NumberFormat ss:Format="#,##0"/></Style>
  </Styles>
  <Worksheet ss:Name="${escapeXml(t('reports.invoices.export.worksheetName'))}">
    <Table>
      <Column ss:Width="150"/>
      <Column ss:Width="150"/>
      <Column ss:Width="190"/>
      <Column ss:Width="190"/>
      <Column ss:Width="120"/>
      <Column ss:Width="120"/>
      <Column ss:Width="110"/>
      <Column ss:Width="190"/>
      <Row>${excelStringCell(t('reports.invoices.exportSheetTitle'), 'Title')}</Row>
      <Row>${excelStringCell(filterText, 'Meta')}</Row>
      <Row/>
      <Row>${header.map((cell) => excelStringCell(cell, 'Header')).join('')}</Row>
      ${rows
        .map((payment) => {
          const cells = [
            excelStringCell(formatDateTime(payment.paidAt)),
            excelStringCell(transactionCodeFn(payment)),
            excelStringCell(`${memberName(payment, t)} (${memberCode(payment)})`),
            excelStringCell(serviceName(payment)),
            excelNumberCell(Number(payment.amount), 'Amount'),
            excelStringCell(paymentMethodLabel(payment.method, t)),
            excelStringCell(statusLabelFn(payment.status)),
            excelStringCell(`${staffNameFn(payment)} (${staffCode(payment)})`),
          ]
          return `<Row>${cells.join('')}</Row>`
        })
        .join('')}
    </Table>
  </Worksheet>
</Workbook>`
}

export function downloadPaymentListExcel(
  rows: Payment[],
  filters: { from: string; to: string; method: string; status: string; sort: string },
  staffNameFn: (p: Payment) => string,
  statusLabelFn: (s: PaymentStatus) => string,
  transactionCodeFn: (p: Payment) => string,
  t: Translate
) {
  const blob = new Blob(
    [paymentListExcelXml(rows, filters, staffNameFn, statusLabelFn, transactionCodeFn, t)],
    {
      type: 'application/vnd.ms-excel;charset=utf-8',
    }
  )
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `danh-sach-hoa-don-${filters.from || 'all'}-${filters.to || 'all'}.xls`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
