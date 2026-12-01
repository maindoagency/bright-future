import {getTranslations, setRequestLocale} from 'next-intl/server';
import {SimplePage} from '@/components/simple-page';

type Props = { params: Promise<{ locale: string }> };

export default async function SafeguardingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages');
  return (
    <SimplePage title={t('safeguardingTitle')}>
      <p>{t('safeguardingBody')}</p>
    </SimplePage>
  );
}
