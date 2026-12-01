import {getTranslations, setRequestLocale} from 'next-intl/server';
import {SimplePage} from '@/components/simple-page';

type Props = { params: Promise<{ locale: string }> };

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages');
  return (
    <SimplePage title={t('privacyTitle')}>
      <p>{t('privacyBody')}</p>
    </SimplePage>
  );
}
