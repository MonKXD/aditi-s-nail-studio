import { CustomerModeCard } from '@/access/customer-mode-card';
import { NotBuilt } from '@/shared/ui/not-built';
import { CameraTestButton } from '@/tryon/camera-test-button';

export default function TryOn() {
  return (
    <NotBuilt section="tryOn">
      <CustomerModeCard />
      <CameraTestButton />
    </NotBuilt>
  );
}
