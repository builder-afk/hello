import { memo } from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const Skeleton = memo(function Skeleton({ className = '', ...props }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-md bg-gray-200 ${className}`}
      style={{
        animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        ...props.style
      }}
      {...props}
    >
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
});

export const CardSkeleton = memo(function CardSkeleton() {
  return (
    <div style={{
      padding: '24px',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      background: 'white',
      marginBottom: '16px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
        <Skeleton style={{ width: '48px', height: '48px', borderRadius: '50%', marginRight: '16px' }} />
        <div style={{ flex: 1 }}>
          <Skeleton style={{ height: '16px', width: '60%', marginBottom: '8px' }} />
          <Skeleton style={{ height: '12px', width: '40%' }} />
        </div>
      </div>
      <Skeleton style={{ height: '80px', width: '100%', marginBottom: '16px' }} />
      <div style={{ display: 'flex', gap: '8px' }}>
        <Skeleton style={{ height: '32px', width: '80px', borderRadius: '6px' }} />
        <Skeleton style={{ height: '32px', width: '80px', borderRadius: '6px' }} />
      </div>
    </div>
  );
});

interface TextSkeletonProps {
  lines?: number;
  className?: string;
}

export const TextSkeleton = memo(function TextSkeleton({ lines = 3, className = '' }: TextSkeletonProps) {
  return (
    <div className={className} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          style={{
            height: '16px',
            width: `${100 - (i * 10)}%`
          }}
        />
      ))}
    </div>
  );
});

export const ListSkeleton = memo(function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Skeleton style={{ width: '40px', height: '40px', borderRadius: '8px' }} />
          <div style={{ flex: 1 }}>
            <Skeleton style={{ height: '14px', width: '70%', marginBottom: '6px' }} />
            <Skeleton style={{ height: '12px', width: '50%' }} />
          </div>
        </div>
      ))}
    </div>
  );
});
