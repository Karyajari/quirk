import { Skeleton } from '@quirk-ui/react/skeleton';

export default function Example() {
  return (
    <div role="status" aria-label="Loading profile" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Skeleton width={40} height={40} style={{ borderRadius: '50%' }} />
      <div style={{ display: 'grid', gap: 8 }}>
        <Skeleton width={160} height={10} />
        <Skeleton width={110} />
      </div>
    </div>
  );
}
