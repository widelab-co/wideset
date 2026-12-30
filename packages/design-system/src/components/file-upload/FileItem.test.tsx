import { RiMusic2Fill } from '@remixicon/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { FileItem } from './FileItem';

const Basic = (props: React.ComponentProps<typeof FileItem>) => (
  <FileItem {...props}>
    <FileItem.Thumbnail name="document.pdf" />
    <FileItem.Info>
      <FileItem.Title>document.pdf</FileItem.Title>
      <FileItem.Description>1.2MB</FileItem.Description>
    </FileItem.Info>
  </FileItem>
);

describe('FileItem', () => {
  it('renders the title and the description', () => {
    render(<Basic />);

    expect(screen.getByText('document.pdf')).toBeInTheDocument();
    expect(screen.getByText('1.2MB')).toBeInTheDocument();
  });

  describe('FileItem.Description', () => {
    it('separates several children with a rule', () => {
      const { container } = render(
        <FileItem>
          <FileItem.Info>
            <FileItem.Description>1.2MB{'2 seconds left'}</FileItem.Description>
          </FileItem.Info>
        </FileItem>,
      );

      expect(screen.getByText('1.2MB')).toBeInTheDocument();
      expect(screen.getByText('2 seconds left')).toBeInTheDocument();
      expect(container.querySelectorAll('.border-l')).toHaveLength(1);
    });

    it('skips empty metadata entries without adding a divider', () => {
      const { container } = render(
        <FileItem>
          <FileItem.Info>
            <FileItem.Description>
              1.2MB{false}
              {''}
              {null}
            </FileItem.Description>
          </FileItem.Info>
        </FileItem>,
      );

      expect(container.querySelector('.border-l')).not.toBeInTheDocument();
    });
  });

  describe('loading', () => {
    it('shows the spinner and hides the remove button with isLoading', () => {
      const { container } = render(<Basic isLoading onRemove={() => {}} />);

      expect(container.querySelector('.animate-spin')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument();
    });
  });

  describe('error', () => {
    it('tints the row and shows the icon with hasError', () => {
      const { container } = render(<Basic hasError data-testid="row" />);

      expect(screen.getByTestId('row')).toHaveClass('bg-ws-dynamic-danger-alpha-strong-default');
      expect(container.querySelector('.text-ws-semantic-negative')).toBeInTheDocument();
    });

    it('wins over isLoading — the remove button stays', () => {
      const { container } = render(<Basic isLoading hasError onRemove={() => {}} />);

      expect(container.querySelector('.animate-spin')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /remove/i })).toBeInTheDocument();
    });

    it('places Error and Message written inside a component of your own in the row', () => {
      const Feedback = () => (
        <>
          <FileItem.Error>File too large</FileItem.Error>
          <FileItem.Message>Maximum file size is 10 MB.</FileItem.Message>
        </>
      );
      render(
        <FileItem hasError data-testid="row">
          <FileItem.Info>
            <FileItem.Title>a.zip</FileItem.Title>
          </FileItem.Info>
          <Feedback />
        </FileItem>,
      );

      const row = screen.getByTestId('row').firstElementChild;
      expect(screen.getByText('File too large').parentElement).toBe(row);
      expect(screen.getByText('Maximum file size is 10 MB.').parentElement).toBe(row);
    });

    it('warns when FileItem.Error is used without hasError', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <FileItem>
          <FileItem.Error>File too large</FileItem.Error>
        </FileItem>,
      );

      expect(warn).toHaveBeenCalledWith(expect.stringContaining('`hasError`'));
      warn.mockRestore();
    });

    it('throws when FileItem.Error is used outside FileItem', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => render(<FileItem.Error>File too large</FileItem.Error>)).toThrow(
        'useFileItemContext must be used within a <FileItem>',
      );
      vi.mocked(console.error).mockRestore();
    });

    it('passes rest props and className to Error and Message', () => {
      render(
        <FileItem hasError>
          <FileItem.Error id="error" className="custom-error" data-testid="error">
            Failed
          </FileItem.Error>
          <FileItem.Message aria-live="polite" className="custom-message" data-testid="message">
            Try again
          </FileItem.Message>
        </FileItem>,
      );

      expect(screen.getByTestId('error')).toHaveAttribute('id', 'error');
      expect(screen.getByTestId('error')).toHaveClass('custom-error');
      expect(screen.getByTestId('message')).toHaveAttribute('aria-live', 'polite');
      expect(screen.getByTestId('message')).toHaveClass('custom-message');
    });
  });

  describe('remove', () => {
    it('calls onRemove from the remove button named after the title', () => {
      const onRemove = vi.fn();
      render(<Basic onRemove={onRemove} />);

      fireEvent.click(screen.getByRole('button', { name: 'Remove document.pdf' }));
      expect(onRemove).toHaveBeenCalledOnce();
    });

    it('takes a custom removeLabel', () => {
      render(<Basic onRemove={() => {}} removeLabel="Delete file" />);

      expect(screen.getByRole('button', { name: 'Delete file' })).toBeInTheDocument();
    });

    it('names the remove button Remove when there is no title', () => {
      render(
        <FileItem onRemove={() => {}}>
          <FileItem.Thumbnail name="document.pdf" />
        </FileItem>,
      );

      expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
    });
  });

  describe('FileItem.Thumbnail', () => {
    it('infers the kind from the file name', () => {
      const { container } = render(
        <FileItem>
          <FileItem.Thumbnail name="budget.xlsx" />
        </FileItem>,
      );

      expect(container.querySelector('.bg-ws-non-semantic-green-strong')).toBeInTheDocument();
    });

    it('prefers mimeType over the name', () => {
      const { container } = render(
        <FileItem>
          <FileItem.Thumbnail name="blob" mimeType="video/mp4" />
        </FileItem>,
      );

      expect(container.querySelector('.bg-ws-non-semantic-indigo-strong')).toBeInTheDocument();
    });

    it('lets an explicit type, src or Icon win over the name', () => {
      const { container, rerender } = render(
        <FileItem>
          <FileItem.Thumbnail name="budget.xlsx" type="pdf" />
        </FileItem>,
      );
      expect(container.querySelector('.bg-ws-non-semantic-pink-strong')).toBeInTheDocument();

      rerender(
        <FileItem>
          <FileItem.Thumbnail name="budget.xlsx" src="https://example.com/p.jpg" alt="" />
        </FileItem>,
      );
      expect(screen.getByRole('presentation')).toHaveAttribute('src', 'https://example.com/p.jpg');

      rerender(
        <FileItem>
          <FileItem.Thumbnail name="budget.xlsx" icon={RiMusic2Fill} />
        </FileItem>,
      );
      expect(container.querySelector('.bg-ws-non-semantic-purple-strong')).toBeInTheDocument();
    });

    it('is 32px by default and accepts another size', () => {
      const { container, rerender } = render(
        <FileItem>
          <FileItem.Thumbnail name="a.pdf" />
        </FileItem>,
      );
      expect(container.querySelector('.size-ws-14')).toBeInTheDocument();

      rerender(
        <FileItem>
          <FileItem.Thumbnail name="a.pdf" size="md" />
        </FileItem>,
      );
      expect(container.querySelector('.size-ws-12')).toBeInTheDocument();
    });
  });

  it.each(['contained', 'uncontained'] as const)('applies the %s variant', (variant) => {
    render(<Basic variant={variant} data-testid="row" />);

    const row = screen.getByTestId('row');
    if (variant === 'contained') expect(row).toHaveClass('rounded-ws-container-md', 'pl-ws-9');
    else expect(row).not.toHaveClass('pl-ws-9');
  });

  it('passes additional props', () => {
    render(<Basic className="custom" data-testid="row" />);

    expect(screen.getByTestId('row')).toHaveClass('custom');
  });

  describe('data-slot', () => {
    it('marks each part with data-slot', () => {
      const { container } = render(
        <FileItem isLoading>
          <FileItem.Thumbnail name="q3-report.pdf" />
          <FileItem.Info>
            <FileItem.Title>q3-report.pdf</FileItem.Title>
            <FileItem.Description>1.2 MB</FileItem.Description>
          </FileItem.Info>
          <FileItem.Message>Uploading file</FileItem.Message>
        </FileItem>,
      );
      const slot = (name: string) => container.querySelectorAll(`[data-slot="${name}"]`);
      expect(container.firstChild).toHaveAttribute('data-slot', 'file-item');
      expect(slot('file-item-thumbnail')).toHaveLength(1);
      expect(slot('file-item-info')).toHaveLength(1);
      expect(screen.getByText('q3-report.pdf')).toHaveAttribute('data-slot', 'file-item-title');
      expect(slot('file-item-description')).toHaveLength(1);
      expect(slot('file-item-loading')).toHaveLength(1);
      expect(slot('file-item-message')).toHaveLength(1);
    });

    it('marks the error headline with data-slot', () => {
      render(
        <FileItem hasError>
          <FileItem.Error>Failed</FileItem.Error>
        </FileItem>,
      );

      expect(screen.getByText('Failed')).toHaveAttribute('data-slot', 'file-item-error');
    });
  });

  describe('snapshots', () => {
    it('matches snapshot for default', () => {
      const { container } = render(<Basic onRemove={() => {}} />);
      expect(container).toMatchSnapshot();
    });

    it('matches snapshot while loading', () => {
      const { container } = render(
        <FileItem isLoading>
          <FileItem.Thumbnail name="document.pdf" />
          <FileItem.Info>
            <FileItem.Title>document.pdf</FileItem.Title>
            <FileItem.Description>1.2MB{'2 seconds left'}</FileItem.Description>
          </FileItem.Info>
        </FileItem>,
      );
      expect(container).toMatchSnapshot();
    });

    it('matches snapshot with an error', () => {
      const { container } = render(
        <FileItem hasError onRemove={() => {}}>
          <FileItem.Thumbnail name="document.pdf" />
          <FileItem.Info>
            <FileItem.Title>document.pdf</FileItem.Title>
            <FileItem.Description>1.2MB</FileItem.Description>
          </FileItem.Info>
          <FileItem.Error>Error</FileItem.Error>
          <FileItem.Message>Description</FileItem.Message>
        </FileItem>,
      );
      expect(container).toMatchSnapshot();
    });

    it('matches snapshot for uncontained', () => {
      const { container } = render(<Basic variant="uncontained" />);
      expect(container).toMatchSnapshot();
    });
  });
});
