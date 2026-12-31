import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SpaceMenu } from '@/components/space/space-menu';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/spaces/s1',
  useSearchParams: () => new URLSearchParams(),
}));

const template = {
  id: 'general',
  name: 'Blank',
  description: '',
  facts: [],
  plan_sections: [],
  combine_hint: '',
  tips: [],
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function openRename() {
  const fetchMock = vi.fn(
    async (_url: unknown, _init?: RequestInit) =>
      new Response(JSON.stringify({ name: 'Kerala trip' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
  );
  vi.stubGlobal('fetch', fetchMock);
  const onRenamed = vi.fn();
  const user = userEvent.setup();
  render(
    <SpaceMenu
      spaceId="s1"
      spaceName="Goa trip"
      isCreator={false}
      template={template}
      onTemplateSaved={vi.fn()}
      onRenamed={onRenamed}
    />,
  );
  await user.click(screen.getByRole('button', { name: 'Space options' }));
  await user.click(screen.getByRole('menuitem', { name: 'Rename space' }));
  const input = screen.getByRole('textbox', { name: 'Space name' });
  const save = screen.getByRole('button', { name: 'Save' });
  return { user, input, save, fetchMock, onRenamed };
}

describe('Rename space', () => {
  it('lets a member who did not create the space rename it', async () => {
    const { user, input, save, fetchMock, onRenamed } = await openRename();
    expect(input).toHaveValue('Goa trip');

    await user.clear(input);
    await user.type(input, 'Kerala trip');
    await user.click(save);

    await waitFor(() => expect(onRenamed).toHaveBeenCalledWith('Kerala trip'));
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/api\/spaces\/s1$/);
    expect(init?.method).toBe('PATCH');
    expect(JSON.parse(String(init?.body))).toEqual({ name: 'Kerala trip' });
  });

  it('refuses an empty name with a clear message', async () => {
    const { user, input, save, fetchMock } = await openRename();

    fireEvent.change(input, { target: { value: '   ' } });
    await user.click(save);

    expect(screen.getByText('Enter a name for the space.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses a name over 100 characters with a clear message', async () => {
    const { user, input, save, fetchMock } = await openRename();

    fireEvent.change(input, { target: { value: 'x'.repeat(101) } });
    await user.click(save);

    expect(screen.getByText('Use 100 characters or fewer.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
