import * as React from 'react';
import { hasContent } from 'src/logic/helpers';

import { MeterDescription } from './MeterDescription';
import { MeterHeader } from './MeterHeader';
import { MeterLabel } from './MeterLabel';

type PartProps = { id?: string; children?: React.ReactNode };

export const prepareMeterParts = (children: React.ReactNode, meterId: string) => {
  let labelId: string | undefined;
  let descriptionId: string | undefined;
  let partIndex = 0;

  const visit = (child: React.ReactNode): React.ReactNode => {
    if (Array.isArray(child)) return React.Children.map(child, visit);
    if (!React.isValidElement<PartProps>(child)) return child;

    const { type, props } = child;
    if (type === MeterLabel || type === MeterDescription) {
      if (!hasContent(props.children)) return child;
      const id = props.id ?? `${meterId}-part-${partIndex}`;
      partIndex += 1;
      if (type === MeterLabel) labelId = id;
      else descriptionId = id;
      return React.cloneElement(child, { id });
    }

    if (typeof type === 'string' || type === React.Fragment || type === MeterHeader) {
      return React.cloneElement(child, { children: visit(props.children) });
    }

    return child;
  };

  return { children: visit(children), labelId, descriptionId };
};
