import { RiArrowRightLine, RiDownloadLine } from '@remixicon/react';
import { Button, ButtonIcon } from '@wideset/react';

export default function ButtonIconElement() {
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
