/**
 * In a Server Component, such as a Next.js page without `'use client'`, pass the icon as an
 * element and use the named export `ButtonIcon`. React cannot hand an icon component to a Client
 * Component, and the element renders the same.
 */
import { RiArrowRightLine, RiDownloadLine } from '@remixicon/react';
import { Button, ButtonIcon } from '@wideset/react';

export default function ButtonServerComponent() {
  return (
    <div className="gap-ws-12 flex flex-wrap items-center">
      <Button preset="border">
        <ButtonIcon icon={<RiDownloadLine />} />
        Download invoice
      </Button>
      <Button>
        Continue
        <ButtonIcon icon={<RiArrowRightLine />} />
      </Button>
    </div>
  );
}
