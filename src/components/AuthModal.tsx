import { useT } from '../i18n/language';
import { SellerDialog } from './SellerDialog';

const demoRoutes = [
  { label: 'สมาชิก Common', path: '/Common' }, { label: 'สมาชิก Pro', path: '/Pro' },
  { label: 'สมาชิก Premium', path: '/Premium' }, { label: 'ผู้ดูแล Admin', path: '/admin' },
];

interface AuthModalProps {
  activePath: string;
  onClose: () => void;
  onNavigateRoute: (path: string) => void;
}

function DemoAccountOptions({ activePath, onSelect }: {
  activePath: string;
  onSelect: (path: string) => void;
}) {
  const t = useT();
  const current = activePath.replace(/\/$/, '').toLowerCase();

  return (
    <div className="grid grid-cols-2 gap-2">
      {demoRoutes.map(({ label, path }) => {
        const active = current === path.toLowerCase() || (current === '' && path === '/Premium');
        return (
          <button
            key={path}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelect(path)}
            className={`min-h-11 min-w-0 rounded-xl border px-2.5 py-2 text-sm font-semibold leading-relaxed text-brand-900 hover:bg-brand-50 ${active ? 'border-brand-700 bg-brand-50' : 'border-slate-300 bg-white'}`}
          >
            {t(label)}
          </button>
        );
      })}
    </div>
  );
}

export function AuthModal({ activePath, onClose, onNavigateRoute }: AuthModalProps) {
  const t = useT();

  return (
    <SellerDialog title={t('หน้าตัวอย่างแต่ละแพ็คเกต')} onClose={onClose}>
      <div className="min-h-0 overflow-y-auto p-4 sm:p-6">
        <DemoAccountOptions activePath={activePath} onSelect={(path) => {
          onNavigateRoute(path);
          onClose();
        }} />
      </div>
    </SellerDialog>
  );
}
