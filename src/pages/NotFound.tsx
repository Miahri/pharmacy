import { Link } from 'react-router';
import { PackageSearch } from 'lucide-react';
import { useT } from '@/i18n';
import { EmptyState } from '@/components/ui';

export default function NotFound() {
  const { t } = useT();
  return (
    <div className="container-x py-16">
      <div className="card">
        <EmptyState
          icon={<PackageSearch size={28} />}
          title={t('notFoundTitle')}
          action={
            <Link to="/" className="btn-primary">
              {t('backHome')}
            </Link>
          }
        />
      </div>
    </div>
  );
}
