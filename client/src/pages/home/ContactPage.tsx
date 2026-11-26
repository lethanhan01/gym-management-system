import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Send, MapPin, Phone, Mail, Clock } from 'lucide-react'
import HomeNavbar from '@/components/home/HomeNavbar'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Form, FormField, Input, Textarea } from '@/components/ui/forms'
import { Box, Container, Flex, Grid } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export default function ContactPage() {
  const { t } = useTranslation('home')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
      setName('')
      setPhone('')
      setMessage('')
    }, 600)
  }

  return (
    <Box className="min-h-screen overflow-x-hidden bg-surface-base text-fg-primary font-body">
      <HomeNavbar />
      <Container as="main" padding="none" className="max-w-[1280px] px-10 py-28">
        <header className="mb-10">
          <h1 className="uppercase font-heading font-black text-fg-primary text-3xl md:text-4xl tracking-wider">
            {t('contact.pageTitle')}
          </h1>
          <p className="mt-4 max-w-2xl text-fg-secondary">
            {t('contact.pageSubtitle')}
          </p>
        </header>

        <Grid cols={1} mdCols={2} gap={6}>
          <Card
            variant="compact"
            padding="lg"
            className="rounded-[40px] border border-line-subtle bg-surface-card shadow-sm"
          >
            <Form onSubmit={handleSubmit} noValidate className="space-y-5">
              <FormField label={t('contact.name')} htmlFor="contact-name" required>
                <Input
                  id="contact-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('contact.namePlaceholder', { defaultValue: 'Nguyễn Văn A' })}
                  required
                />
              </FormField>

              <FormField label={t('contact.phone')} htmlFor="contact-phone" required>
                <Input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('contact.phonePlaceholder', { defaultValue: '0987 654 321' })}
                  required
                />
              </FormField>

              <FormField label={t('contact.message')} htmlFor="contact-message" required>
                <Textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t('contact.messagePlaceholder', { defaultValue: 'Để lại câu hỏi hoặc yêu cầu tư vấn...' })}
                  rows={4}
                  required
                />
              </FormField>

              <Button
                type="submit"
                variant="primary"
                size="hero"
                fullWidth
                loading={loading}
                leftIcon={<Send size={18} />}
              >
                {t('contact.submitBtn')}
              </Button>

              {submitted && (
                <Flex
                  align="center"
                  gap={2}
                  role="status"
                  className="p-3.5 rounded-2xl bg-action-accent-soft border border-line-accent-subtle text-action-accent text-sm font-medium animate-in fade-in duration-200"
                >
                  <CheckCircle2 size={18} className="shrink-0" />
                  <Text>
                    {t('contact.successMsg', {
                      defaultValue: 'Cảm ơn bạn! Yêu cầu liên hệ đã được gửi thành công.',
                    })}
                  </Text>
                </Flex>
              )}

              <p className="text-xs text-fg-disabled">
                {t('contact.demoNote')}
              </p>
            </Form>
          </Card>

          <Card
            variant="compact"
            padding="lg"
            className="rounded-[40px] border border-line-subtle bg-surface-card shadow-sm flex flex-col justify-between"
          >
            <Box>
              <Badge tone="accent" size="sm" className="mb-4 tracking-widest uppercase font-bold">
                {t('contact.sectionTitle')}
              </Badge>

              <address className="not-italic space-y-5 text-fg-secondary">
                <Flex align="start" className="gap-3.5">
                  <Flex align="center" justify="center" aria-hidden="true" className="w-9 h-9 rounded-xl bg-surface-card-inset border border-line-subtle shrink-0 mt-0.5 text-action-accent">
                    <MapPin size={17} />
                  </Flex>
                  <Box>
                    <p className="font-semibold text-fg-primary">{t('contact.address')}</p>
                    <p className="text-sm mt-0.5">{t('contact.addressValue')}</p>
                  </Box>
                </Flex>

                <Flex align="start" className="gap-3.5">
                  <Flex align="center" justify="center" aria-hidden="true" className="w-9 h-9 rounded-xl bg-surface-card-inset border border-line-subtle shrink-0 mt-0.5 text-action-accent">
                    <Phone size={17} />
                  </Flex>
                  <Box>
                    <p className="font-semibold text-fg-primary">{t('contact.hotline')}</p>
                    <p className="text-sm mt-0.5">(+84) 865 797 312</p>
                  </Box>
                </Flex>

                <Flex align="start" className="gap-3.5">
                  <Flex align="center" justify="center" aria-hidden="true" className="w-9 h-9 rounded-xl bg-surface-card-inset border border-line-subtle shrink-0 mt-0.5 text-action-accent">
                    <Mail size={17} />
                  </Flex>
                  <Box>
                    <p className="font-semibold text-fg-primary">{t('contact.email')}</p>
                    <p className="text-sm mt-0.5">An.LT235631@sis.hust.edu.vn</p>
                  </Box>
                </Flex>

                <Flex align="start" className="gap-3.5">
                  <Flex align="center" justify="center" aria-hidden="true" className="w-9 h-9 rounded-xl bg-surface-card-inset border border-line-subtle shrink-0 mt-0.5 text-action-accent">
                    <Clock size={17} />
                  </Flex>
                  <Box>
                    <p className="font-semibold text-fg-primary">{t('contact.hours')}</p>
                    <p className="text-sm mt-0.5">{t('contact.hoursValue')}</p>
                  </Box>
                </Flex>
              </address>
            </Box>

            <Box className="mt-8">
              <ButtonLink
                to="/member/register"
                variant="outline"
                size="wide"
                fullWidth
              >
                {t('contact.registerBtn')}
              </ButtonLink>
            </Box>
          </Card>
        </Grid>
      </Container>
    </Box>
  )
}
