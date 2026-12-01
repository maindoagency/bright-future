import {getTranslations, setRequestLocale} from 'next-intl/server';
import {SimplePage} from '@/components/simple-page';

type Props = { params: Promise<{ locale: string }> };

export default async function HowItWorksPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages');
  return (
    <SimplePage title={t('howTitle')}>
      <ol className="list-decimal space-y-3 pl-5">
        <li>{t('how1')}</li>
        <li>{t('how2')}</li>
        <li>{t('how3')}</li>
        <li>{t('how4')}</li>
      </ol>
    </SimplePage>
  );
}
