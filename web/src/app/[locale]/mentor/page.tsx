import {getTranslations, setRequestLocale} from 'next-intl/server';
import {SimplePage} from '@/components/simple-page';
import {Link} from '@/i18n/navigation';

type Props = { params: Promise<{ locale: string }> };

export default async function MentorPortalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages');
  return (
    <SimplePage title={t('mentorPortalTitle')}>
      <p>{t('mentorPortalBody')}</p>
      <p className="mt-4">
        <Link href="/login" className="font-semibold text-[var(--bf-teal)]">
          {t('mentorLogin')}
        </Link>
      </p>
    </SimplePage>
  );
}
