import { AccountCard } from '@/access/account-card';
import { NotBuilt } from '@/shared/ui/not-built';

export default function Today() {
  return (
    <NotBuilt section="today">
      <AccountCard />
    </NotBuilt>
  );
}
