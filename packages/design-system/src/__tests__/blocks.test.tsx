import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Activity, type ComponentType, type ReactElement, StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BLOCKS, PANELS } from '../blocks';
import type { AgentTurn, Turn } from '../blocks/agent-chat/model';
import { useSession } from '../blocks/agent-chat/use-session';
import ganttPanelSource from '../blocks/gantt/task-sidepanel.tsx?raw';
import panelSource from '../blocks/task-sidepanel/task-sidepanel.tsx?raw';

const authSources = import.meta.glob<string>(
  '../blocks/{sign-in,sign-in-card,sign-up,forgot-password,check-email,two-factor,sso-sign-in,accept-invite,new-password,verify-email,signed-out,choose-workspace}/{app-icon.tsx,auth-card.tsx,sign-in-form.tsx,use-cooldown.ts}',
  { query: '?raw', import: 'default', eager: true },
);
const AUTH_BLOCKS = [
  'sign-in',
  'sign-in-card',
  'sign-up',
  'forgot-password',
  'check-email',
  'two-factor',
  'sso-sign-in',
  'accept-invite',
  'new-password',
  'verify-email',
  'signed-out',
  'choose-workspace',
];
const agentSources = import.meta.glob<string>('../blocks/agent-*/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const AGENT_KIT = [
  'model.ts',
  'canon.ts',
  'run.ts',
  'use-run.ts',
  'use-session.ts',
  'use-shell.ts',
  'format.ts',
  'motion.ts',
  'session.tsx',
  'transcript.tsx',
  'agent-turn.tsx',
  'user-message.tsx',
  'transcript-break.tsx',
  'reasoning.tsx',
  'step-row.tsx',
  'step-group.tsx',
  'step-mark.tsx',
  'step-detail.tsx',
  'approval-card.tsx',
  'question-card.tsx',
  'row.tsx',
  'fold.tsx',
  'shimmer.tsx',
  'prose.tsx',
  'inline.tsx',
  'code-block.tsx',
  'copy-button.tsx',
  'icon-action.tsx',
  'answer-actions.tsx',
  'pane-card.tsx',
  'working-line.tsx',
  'message-queue.tsx',
  'composer.tsx',
  'model-menu.tsx',
  'tools-menu.tsx',
  'chat-tools.tsx',
  'code-tools.tsx',
  'context-meter.tsx',
  'context-summary.tsx',
  'sidebar.tsx',
  'thread-mark.tsx',
  'top-bar.tsx',
  'thread-menu.tsx',
  'brand-mark.tsx',
  'home.tsx',
  'person-avatar.tsx',
  'people.assets.ts',
  'menu-sub.tsx',
  'menu-choice.tsx',
];
const AGENT_CODE_KIT = ['changes-counts.tsx'];

const SHARED = {
  'app-icon.tsx': AUTH_BLOCKS,
  'auth-card.tsx': AUTH_BLOCKS,
  'sign-in-form.tsx': ['sign-in', 'sign-in-card'],
  'use-cooldown.ts': ['forgot-password', 'check-email', 'new-password', 'verify-email'],
};

const modules = import.meta.glob<{ default: ComponentType }>('../blocks/*/index.tsx', {
  eager: true,
});
const idOf = (path: string) => path.split('/').at(-2)!;
const entries = Object.entries(modules).map(([path, module]) => [idOf(path), module] as const);
const listed = [...BLOCKS, ...PANELS];

afterEach(() => {
  cleanup();
});

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

const leaveAndComeBack = (
  element: ReactElement,
  { shown, away, back }: { shown: number; away: number; back: number },
) => {
  const screenIn = (mode: 'visible' | 'hidden') => <Activity mode={mode}>{element}</Activity>;
  const { rerender } = render(screenIn('visible'));
  advance(shown);
  rerender(screenIn('hidden'));
  advance(away);
  rerender(screenIn('visible'));
  advance(back);
};

describe('Manifest', () => {
  it('lists every block folder in the manifest, and nothing else', () => {
    expect(entries.map(([id]) => id).sort()).toEqual(listed.map((block) => block.id).sort());
  });

  it('gives every block a one-sentence description', () => {
    for (const block of listed) expect(block.description, block.id).toMatch(/^[A-Z].+\.$/);
  });
});

describe('Shared copies', () => {
  it('keeps Gantt’s task side panel identical to the task-sidepanel block’s', () => {
    expect(ganttPanelSource).toBe(panelSource);
  });

  it.each(Object.entries(SHARED))(
    'keeps %s identical in every screen that carries it',
    (file, ids) => {
      const copies = ids.map((id) => authSources[`../blocks/${id}/${file}`]);
      expect(copies.every((copy) => typeof copy === 'string')).toBe(true);
      for (const copy of copies) expect(copy).toBe(copies[0]);
    },
  );

  it.each([
    ...AGENT_KIT.map((file) => [file, 'agent-chat']),
    ...AGENT_CODE_KIT.map((file) => [file, 'agent-code']),
  ])('keeps the agent kit’s %s identical in every agent block that carries it', (file, home) => {
    const source = agentSources[`../blocks/${home}/${file}`];
    expect(typeof source).toBe('string');
    const copies = Object.entries(agentSources).filter(([path]) => path.endsWith(`/${file}`));
    for (const [path, copy] of copies) expect(copy, path).toBe(source);
  });
});

describe('Rendering', () => {
  it.each(entries)('%s renders', (_, module) => {
    const Block = module.default;
    expect(typeof Block).toBe('function');
    const { container } = render(<Block />);
    expect(container.firstElementChild).not.toBeNull();
  });
});

describe('Resend cooldown', () => {
  const blockOf = (id: string) => entries.find(([entry]) => entry === id)![1].default;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  describe.each([
    ['check-email', 'resend it'],
    ['verify-email', 'resend the code'],
  ])('%s', (id, name) => {
    const Block = blockOf(id);

    it('offers to resend once the wait is over', () => {
      render(<Block />);
      advance(29_000);
      expect(screen.getByText('0:01')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name })).toBeNull();

      advance(1000);
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    });

    it('starts the wait over after resending', () => {
      render(<Block />);
      advance(30_000);
      fireEvent.click(screen.getByRole('button', { name }));
      expect(screen.getByText('0:30')).toBeInTheDocument();

      advance(5000);
      expect(screen.getByText('0:25')).toBeInTheDocument();
    });

    it('keeps counting to the same deadline while the screen is hidden', () => {
      leaveAndComeBack(<Block />, { shown: 10_000, away: 10_000, back: 1000 });
      expect(screen.getByText('0:09')).toBeInTheDocument();
    });
  });
});

const markButtonsVisible = (container: HTMLElement) => {
  const rect = new DOMRect(0, 0, 16, 16);
  const rects = Object.assign([rect], { item: (index: number) => (index === 0 ? rect : null) });
  for (const button of container.querySelectorAll('button')) {
    vi.spyOn(button, 'getClientRects').mockReturnValue(rects);
  }
};

describe('Payment form keyboard navigation', () => {
  it('skips footer hints and stops at the last control', async () => {
    const { PaymentFormModal } = await import('../blocks/modal-form/payment-form-modal');
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<PaymentFormModal open onOpenChange={onOpenChange} />);

    const dialog = screen.getByRole('dialog', { name: 'Add payment method' });
    const addCard = screen.getByRole('button', { name: 'Add card' });
    const close = screen.getByRole('button', { name: 'Close modal' });
    markButtonsVisible(dialog);

    addCard.focus();
    await user.keyboard('{ArrowDown}');

    expect(close).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(close).toHaveFocus();
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.keyboard('{ArrowUp}');
    expect(addCard).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });
});

describe('Task modal keyboard navigation', () => {
  it('moves on from a tab with Up and Down', async () => {
    const { TaskModal } = await import('../blocks/modal-task/task-modal');
    const { task } = await import('../blocks/modal-task/data');
    const user = userEvent.setup();
    render(<TaskModal task={task} open onOpenChange={() => {}} />);

    const dialog = screen.getByRole('dialog');
    const rect = new DOMRect(0, 0, 16, 16);
    const rects = Object.assign([rect], { item: (index: number) => (index === 0 ? rect : null) });
    for (const element of dialog.querySelectorAll<HTMLElement>('*')) {
      vi.spyOn(element, 'getClientRects').mockReturnValue(rects);
    }
    const tab = screen.getByRole('tab', { name: 'Activity log' });

    tab.focus();
    await user.keyboard('{ArrowDown}');
    expect(tab).not.toHaveFocus();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard('{ArrowUp}');
    expect(tab).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(tab).not.toHaveFocus();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });
});

describe('Task side panel navigation', () => {
  it('keeps the focus in the panel when a footer key moves to the next record', async () => {
    const { TaskSidepanel } = await import('../blocks/task-sidepanel/task-sidepanel');
    const { task } = await import('../blocks/task-sidepanel/data');
    const tasks = [task, { ...task, title: `${task.title} (next)` }];
    function Panel() {
      const [index, setIndex] = useState(0);
      return (
        <TaskSidepanel
          task={tasks[index]}
          open
          onOpenChange={() => {}}
          onNavigate={(direction) => setIndex(direction === 'next' ? 1 : 0)}
        />
      );
    }
    const user = userEvent.setup();
    render(<Panel />);

    screen.getByRole('button', { name: 'Complete' }).focus();
    await user.click(screen.getByRole('button', { name: 'Down arrow' }));

    expect(screen.getByText(tasks[1].title)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
  });

  it('keeps the focus in the panel when the next record arrives late', async () => {
    const { TaskSidepanel } = await import('../blocks/task-sidepanel/task-sidepanel');
    const { task } = await import('../blocks/task-sidepanel/data');
    const tasks = [task, { ...task, title: `${task.title} (next)` }];
    function Panel() {
      const [index, setIndex] = useState(0);
      return (
        <TaskSidepanel
          task={tasks[index]}
          open
          onOpenChange={() => {}}
          onNavigate={(direction) => setTimeout(() => setIndex(direction === 'next' ? 1 : 0), 100)}
        />
      );
    }
    const user = userEvent.setup();
    render(<Panel />);

    screen.getByRole('button', { name: 'Complete' }).focus();
    await user.click(screen.getByRole('button', { name: 'Down arrow' }));

    expect(await screen.findByText(tasks[1].title)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
  });

  it('leaves the focus outside alone after a key that found no next record', async () => {
    const { TaskSidepanel } = await import('../blocks/task-sidepanel/task-sidepanel');
    const { task } = await import('../blocks/task-sidepanel/data');
    const tasks = [task, { ...task, title: `${task.title} (other)` }];
    function Panel() {
      const [index, setIndex] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setIndex(1)}>
            Open other task
          </button>
          <TaskSidepanel task={tasks[index]} open onOpenChange={() => {}} onNavigate={() => {}} />
        </>
      );
    }
    const user = userEvent.setup();
    render(<Panel />);

    screen.getByRole('button', { name: 'Complete' }).focus();
    await user.click(screen.getByRole('button', { name: 'Down arrow' }));
    const outside = screen.getByRole('button', { name: 'Open other task' });
    await user.click(outside);

    expect(screen.getByText(tasks[1].title)).toBeInTheDocument();
    expect(outside).toHaveFocus();
  });
});

describe('Context menu shortcuts', () => {
  const renderMenu = async () => {
    const { default: ContextMenuBlock } = await import('../blocks/context-menu');
    const user = userEvent.setup();
    render(<ContextMenuBlock />);
    await screen.findByRole('menu');
    return user;
  };

  it('runs a shortcut pressed while the menu is open and gives the focus back to the row', async () => {
    const user = await renderMenu();

    await user.keyboard('{Meta>}d{/Meta}');

    expect(await screen.findByText('Duplicated Kestrel Analytics')).toBeInTheDocument();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(document.activeElement).toHaveAttribute('data-customer', 'kestrel.io');
  });

  it('leaves Enter to the highlighted item', async () => {
    const user = await renderMenu();

    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: /Duplicate/ })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(await screen.findByText('Duplicated Kestrel Analytics')).toBeInTheDocument();
    expect(screen.queryByText('Opening Kestrel Analytics')).not.toBeInTheDocument();
  });

  it('leaves the keys in a submenu to the submenu', async () => {
    const user = await renderMenu();

    screen.getByRole('menuitem', { name: /Assign to/ }).focus();
    await user.keyboard('{ArrowRight}');
    await screen.findByRole('menuitemradio', { name: /Elena/ });
    await user.keyboard('e');

    expect(screen.queryByText('Archived Kestrel Analytics')).not.toBeInTheDocument();
    expect(screen.getByRole('menuitemradio', { name: /Elena/ })).toHaveFocus();
  });
});

describe('Agent research', () => {
  it('keeps a source cut short by Stop, not counted as read', async () => {
    const { SourcesPane } = await import('../blocks/agent-research/sources-pane');
    const { sources } = await import('../blocks/agent-research/research-data');
    const [first, second] = sources;
    const { getByRole, getByText } = render(
      <SourcesPane
        id="sources"
        sources={[first, second]}
        unfinishedIds={[second.id]}
        written={[]}
        active={null}
        pinned={null}
        live={false}
        onPeek={() => {}}
        onClose={() => {}}
      />,
    );
    expect(getByRole('link', { name: new RegExp(second.title) })).toHaveTextContent('Not finished');
    expect(getByText('1 read')).toBeInTheDocument();
  });

  it('returns the focus to Edit plan when an edit ends', async () => {
    const { PlanCard } = await import('../blocks/agent-research/research-plan-card');
    const user = userEvent.setup();
    const { getByRole } = render(
      <PlanCard
        steps={['Prices', 'Reviews']}
        live={false}
        defaultOpen
        locked={false}
        onChange={() => {}}
      />,
    );
    const edit = getByRole('button', { name: 'Edit plan' });
    await user.click(edit);
    expect(getByRole('textbox', { name: /^Plan/ })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(getByRole('button', { name: 'Edit plan' })).toHaveFocus();
    await user.click(getByRole('button', { name: 'Edit plan' }));
    await user.click(getByRole('button', { name: 'Cancel' }));
    expect(getByRole('button', { name: 'Edit plan' })).toHaveFocus();
  });
});

describe('Agent context', () => {
  it('moves the focus to a reconnected connector once', async () => {
    const { ConnectorList } = await import('../blocks/agent-context/connector-list');
    const { connectors } = await import('../blocks/agent-context/data');
    function Popover() {
      const [back, setBack] = useState<string[]>([]);
      const [, setRenders] = useState(0);
      return (
        <>
          <ConnectorList
            connectors={connectors.map((item) =>
              back.includes(item.id) ? { ...item, state: 'connected' } : { ...item },
            )}
            onReconnect={(id) => setBack((back) => [...back, id])}
          />
          <button type="button" onClick={() => setRenders((renders) => renders + 1)}>
            Something else
          </button>
        </>
      );
    }
    const user = userEvent.setup();
    const { getByRole } = render(<Popover />);
    await user.click(getByRole('button', { name: 'Reconnect Team chat' }));
    expect(document.activeElement).toHaveTextContent('Connected');
    expect(getByRole('status')).toHaveTextContent('Team chat is connected');
    const other = getByRole('button', { name: 'Something else' });
    await user.click(other);
    expect(other).toHaveFocus();
  });
});

describe('Agent code', () => {
  it('gives every pane tab its panel', async () => {
    const { default: AgentCode } = await import('../blocks/agent-code');
    const { getAllByRole, getByRole } = render(<AgentCode />);
    const tabs = getAllByRole('tab');
    expect(tabs.length).toBeGreaterThan(0);
    for (const tab of tabs) {
      const panel = document.getElementById(tab.getAttribute('aria-controls')!);
      expect(panel, tab.textContent!).not.toBeNull();
      expect(panel).toHaveAttribute('role', 'tabpanel');
    }
    expect(getByRole('tabpanel', { name: 'Changes' })).toBeVisible();
  });

  it('keeps counting the running tasks from when the pane opened while the screen is hidden', async () => {
    const { default: AgentCode } = await import('../blocks/agent-code');
    const { TASKS } = await import('../blocks/agent-code/tasks-data');
    const { formatDuration } = await import('../blocks/agent-code/format');
    const running = TASKS.find((task) => task.state === 'running')!;
    vi.useFakeTimers();
    try {
      leaveAndComeBack(<AgentCode pane="tasks" />, { shown: 10_000, away: 10_000, back: 1000 });
      expect(screen.getByText(formatDuration(running.seconds! + 21))).toBeInTheDocument();
    } finally {
      cleanup();
      vi.useRealTimers();
    }
  });

  it('starts a new session in the repository it was started from', async () => {
    const { default: AgentCode } = await import('../blocks/agent-code');
    const user = userEvent.setup();
    const { getByRole } = render(<AgentCode />);
    await user.click(getByRole('button', { name: 'New session in lumen-web' }));
    expect(getByRole('combobox', { name: 'Repository' })).toHaveTextContent('lumen-web');
    await user.type(getByRole('textbox', { name: 'Message' }), 'Add a dark theme{Enter}');
    const group = getByRole('group', { name: 'lumen-web' });
    expect(group).toHaveTextContent('Add a dark theme');
  });

  it('keeps a review comment through closing and reopening the pane', async () => {
    const { default: AgentCode } = await import('../blocks/agent-code');
    const user = userEvent.setup();
    const { getAllByRole, getByRole, getByText } = render(<AgentCode />);
    await user.click(getAllByRole('button', { name: /^Comment on / })[0]);
    await user.type(getAllByRole('textbox', { name: /^Comment on line/ })[0], 'Kept on reopening');
    await user.click(getAllByRole('button', { name: /^Comment$/ })[0]);
    expect(getByText('Kept on reopening')).toBeInTheDocument();
    await user.click(getByRole('button', { name: 'Close pane' }));
    expect(getByText('Kept on reopening')).not.toBeVisible();
    await user.click(getByRole('button', { name: 'Open pane' }));
    expect(getByText('Kept on reopening')).toBeVisible();
  }, 20_000);
});

describe('Agent copy button', () => {
  it('says the copy failed when the text cannot be worked out', async () => {
    const { CopyButton } = await import('../blocks/agent-chat/copy-button');
    const user = userEvent.setup();
    const { getByRole } = render(
      <CopyButton
        label="Copy path"
        text={() => {
          throw new Error('No text');
        }}
      />,
    );
    await user.click(getByRole('button', { name: 'Copy path' }));
    expect(getByRole('status')).toHaveTextContent('Copy failed');
  });
});

describe('Agent session', () => {
  const asking = (...ids: string[]): AgentTurn => ({
    id: 'asking',
    role: 'agent',
    blocks: ids.map((id) => ({ kind: 'question', id, title: `Question ${id}`, options: [] })),
  });
  const reply = (id: string): AgentTurn => ({ id, role: 'agent', blocks: [] });
  const session = (first: AgentTurn, queue?: string[]) =>
    renderHook(() => {
      const [turns, setTurns] = useState<Turn[]>([first]);
      return { turns, session: useSession({ turns, onChange: setTurns, reply, queue }) };
    }).result;
  const sent = (turns: Turn[]) =>
    turns.flatMap((turn) => (turn.role === 'user' ? [turn.text] : []));
  const answerOf = (turns: Turn[], id: string) => {
    const turn = turns.find((item) => item.id === 'asking') as AgentTurn;
    const block = turn.blocks.find((item) => item.id === id);
    return block?.kind === 'question' ? block.answer : undefined;
  };

  it('does not answer a question its stopped turn hides with the next message', () => {
    const result = session(asking('first', 'second'));
    act(() => result.current.session.choose('asking', 'first', 'Chosen answer'));
    act(() => result.current.session.send('Unrelated later message'));
    expect(answerOf(result.current.turns, 'first')).toBe('Chosen answer');
    expect(answerOf(result.current.turns, 'second')).toBeUndefined();
  });

  it('answers the question on the page with the next message', () => {
    const result = session(asking('only'));
    act(() => result.current.session.send('Typed answer'));
    expect(answerOf(result.current.turns, 'only')).toBe('Typed answer');
  });

  it('answers a waiting question with the message sent, not one queued before it', () => {
    const result = session(asking('only'), ['Queued earlier']);
    act(() => result.current.session.send('Typed answer'));
    expect(answerOf(result.current.turns, 'only')).toBe('Typed answer');
    expect(sent(result.current.turns)[0]).toBe('Typed answer');
  });

  it('keeps every file attached before the next render', () => {
    const result = session(reply('done'));
    act(() => {
      result.current.session.attach('a.txt');
      result.current.session.attach('b.txt');
    });
    expect(result.current.session.attachments).toEqual(['a.txt', 'b.txt']);
  });

  it('answers only the turn whose question is open', () => {
    const question = (id: string) => ({
      kind: 'question' as const,
      id,
      title: 'Which?',
      options: [],
    });
    const earlier: AgentTurn = {
      id: 'earlier',
      role: 'agent',
      blocks: [question('q')],
      stoppedAt: 0,
    };
    const later: AgentTurn = { id: 'later', role: 'agent', blocks: [question('q')] };
    const { result } = renderHook(() => {
      const [turns, setTurns] = useState<Turn[]>([earlier, later]);
      return { turns, session: useSession({ turns, onChange: setTurns, reply }) };
    });
    act(() => result.current.session.send('Typed answer'));
    const answer = (id: string) => {
      const turn = result.current.turns.find((item) => item.id === id) as AgentTurn;
      const block = turn.blocks[0];
      return block.kind === 'question' ? block.answer : undefined;
    };
    expect(answer('later')).toBe('Typed answer');
    expect(answer('earlier')).toBeUndefined();
  });

  it('gives a new turn an id no turn in the thread has', () => {
    const kept: Turn[] = [
      { id: 'sent-1', role: 'user', text: 'Earlier message' },
      { id: 'sent-2', role: 'agent', blocks: [] },
    ];
    const { result } = renderHook(() => {
      const [turns, setTurns] = useState<Turn[]>(kept);
      return { turns, session: useSession({ turns, onChange: setTurns, reply }) };
    });
    act(() => result.current.session.send('Later message'));
    const ids = result.current.turns.map((turn) => turn.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  const long = (id: string): AgentTurn => ({
    id,
    role: 'agent',
    blocks: [
      {
        kind: 'text',
        id: `${id}-answer`,
        prose: [
          { kind: 'paragraph', text: 'A long answer that is still being written. '.repeat(20) },
        ],
      },
    ],
  });

  it('queues a second message sent in the same handler at rest', () => {
    const { result } = renderHook(() => {
      const [turns, setTurns] = useState<Turn[]>([reply('done')]);
      return { turns, session: useSession({ turns, onChange: setTurns, reply: long }) };
    });
    act(() => {
      result.current.session.send('First');
      result.current.session.send('Second');
    });
    expect(sent(result.current.turns)).toEqual(['First']);
    expect(result.current.session.queue.map((item) => item.text)).toEqual(['Second']);
  });

  it('sends the tray with one message only', () => {
    const { result } = renderHook(() => {
      const [turns, setTurns] = useState<Turn[]>([long('long')]);
      return {
        turns,
        session: useSession({ turns, onChange: setTurns, reply, playing: { id: 'long', at: 0 } }),
      };
    });
    act(() => {
      result.current.session.attach('notes.txt');
      result.current.session.send('First');
      result.current.session.send('Second');
    });
    expect(result.current.session.queue.map((item) => item.sentWith)).toEqual([
      ['notes.txt'],
      undefined,
    ]);
  });

  it('attaches the next file each time', () => {
    const result = session(reply('done'));
    act(() => {
      result.current.session.attachNext(['a.txt', 'b.txt']);
      result.current.session.attachNext(['a.txt', 'b.txt']);
    });
    expect(result.current.session.attachments).toEqual(['a.txt', 'b.txt']);
  });

  it('queues every message sent in one handler during a run', () => {
    const { result } = renderHook(() => {
      const [turns, setTurns] = useState<Turn[]>([long('long')]);
      return {
        turns,
        session: useSession({ turns, onChange: setTurns, reply, playing: { id: 'long', at: 0 } }),
      };
    });
    expect(result.current.session.running).toBe(true);
    act(() => {
      result.current.session.send('First');
      result.current.session.send('Second');
    });
    expect(result.current.session.queue.map((item) => item.text)).toEqual(['First', 'Second']);
  });

  it('sends a waiting message once when two sends follow a stop', () => {
    const stopped: AgentTurn = { id: 'stopped', role: 'agent', blocks: [], stoppedAt: 0 };
    const result = session(stopped, ['Queued earlier']);
    act(() => {
      result.current.session.send('First');
      result.current.session.send('Second');
    });
    expect(sent(result.current.turns)).toEqual(['Queued earlier', 'First', 'Second']);
  });

  it('sends a queued message once under StrictMode', () => {
    const done: AgentTurn = { id: 'asking', role: 'agent', blocks: [] };
    const { result } = renderHook(
      () => {
        const [turns, setTurns] = useState<Turn[]>([done]);
        return {
          turns,
          session: useSession({ turns, onChange: setTurns, reply, queue: ['Export a PDF'] }),
        };
      },
      { wrapper: StrictMode },
    );
    expect(sent(result.current.turns)).toEqual(['Export a PDF']);
  });

  it('sends a chosen answer before a message queued earlier', () => {
    const result = session(asking('only'), ['Queued earlier']);
    act(() => result.current.session.choose('asking', 'only', 'Chosen answer'));
    expect(answerOf(result.current.turns, 'only')).toBe('Chosen answer');
    expect(sent(result.current.turns)[0]).toBe('Chosen answer');
  });
});
