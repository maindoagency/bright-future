import {getTranslations, setRequestLocale} from 'next-intl/server';
import {SimplePage} from '@/components/simple-page';
import {Link} from '@/i18n/navigation';

type Props = { params: Promise<{ locale: string }> };

export default async function ProviderPortalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages');
  return (
    <SimplePage title={t('providerPortalTitle')}>
      <p>{t('providerPortalBody')}</p>
      <p className="mt-4">
        <Link href="/login" className="font-semibold text-[var(--bf-teal)]">
          {t('providerLogin')}
        </Link>
      </p>
    </SimplePage>
  );
}
