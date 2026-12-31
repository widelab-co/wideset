import '@wideset/react/styles';
import '@wideset/react/preflight';
import '@wideset/react/theme';

import { Button, type ButtonProps } from '@wideset/react';
import { cn } from '@wideset/react/utils';

export const props: ButtonProps = { className: cn('w-full') };
export const component = Button;
