import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/components/App/App';
import { API, buildOrder, http, HttpResponse, mockServer, renderWithProviders } from '../helpers';

async function renderLoadedApp() {
  const user = userEvent.setup();
  renderWithProviders(<App />);
  await screen.findByText('Autohaus Nord GmbH');
  return user;
}

function orderTotal() {
  return screen.getByLabelText('Order total').textContent;
}

describe('Order editor', () => {
  it('shows a loading state, then the order number, customer, items and total', async () => {
    renderWithProviders(<App />);

    expect(screen.getByText('Loading order…')).toBeInTheDocument();
    expect(await screen.findByText('ORD-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('Autohaus Nord GmbH')).toBeInTheDocument();
    expect(screen.getByLabelText('Quantity for Winter Tyre 205/55 R16')).toHaveValue('4');
    expect(orderTotal()).toBe('€356.00');
  });

  it('shows an error with a retry button when loading fails, and retries', async () => {
    mockServer.use(
      http.get(`${API}/order`, () => HttpResponse.json({ message: 'Server unavailable' }, { status: 500 }), {
        once: true
      })
    );
    const user = userEvent.setup();
    renderWithProviders(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Server unavailable');
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Autohaus Nord GmbH')).toBeInTheDocument();
  });

  it('adding the same product twice creates one line with quantity 2 and updates the total', async () => {
    const user = await renderLoadedApp();

    await user.click(screen.getByRole('button', { name: 'Add Wiper Blade Set' }));
    await user.click(screen.getByRole('button', { name: 'Add Wiper Blade Set' }));

    expect(screen.getAllByRole('row', { name: /Wiper Blade Set/ })).toHaveLength(1);
    expect(screen.getByLabelText('Quantity for Wiper Blade Set')).toHaveValue('2');
    expect(orderTotal()).toBe('€405.80');
    expect(screen.getByText('You have unsaved changes.')).toBeInTheDocument();
    // Focus goes back to the product area so the next product can be added with the keyboard
    expect(screen.getByLabelText('Search products')).toHaveFocus();
  });

  it.each(['0', '1000'])('shows a message and blocks saving when the quantity is %s', async (input) => {
    const user = await renderLoadedApp();
    const quantity = screen.getByLabelText('Quantity for Winter Tyre 205/55 R16');

    await user.clear(quantity);
    await user.type(quantity, input);

    expect(screen.getByText('Quantity must be a whole number from 1 to 999.')).toBeInTheDocument();
    expect(quantity).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('button', { name: 'Save order' })).toBeDisabled();
  });

  it('shows an empty state and blocks saving when all items are removed', async () => {
    const user = await renderLoadedApp();

    await user.click(screen.getByRole('button', { name: 'Remove Winter Tyre 205/55 R16' }));

    expect(screen.getByText(/This order has no items yet/)).toBeInTheDocument();
    expect(screen.getByText('Add at least one product before saving.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save order' })).toBeDisabled();
  });

  it('keeps the edits after a failed save and lets the user retry successfully', async () => {
    let attempts = 0;
    mockServer.use(
      http.put(`${API}/order`, async ({ request }) => {
        attempts += 1;
        if (attempts === 1) {
          return HttpResponse.json({ message: 'Saving the order failed' }, { status: 500 });
        }
        const body = (await request.json()) as { items: { productId: string; quantity: number }[] };
        return HttpResponse.json({ order: buildOrder(body.items) });
      })
    );
    const user = await renderLoadedApp();

    await user.click(screen.getByRole('button', { name: 'Add Front Brake Pad Set' }));
    await user.click(screen.getByRole('button', { name: 'Save order' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Saving the order failed');
    expect(screen.getByLabelText('Quantity for Front Brake Pad Set')).toHaveValue('1');
    expect(screen.getByText('You have unsaved changes.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save order' }));

    expect(await screen.findByText('Order saved.')).toBeInTheDocument();
    expect(screen.getByText('All changes saved.')).toBeInTheDocument();
    expect(attempts).toBe(2);
  });

  it('locks editing while a save is in progress', async () => {
    let releaseSave: () => void = () => {};
    mockServer.use(
      http.put(`${API}/order`, async ({ request }) => {
        await new Promise<void>((resolve) => {
          releaseSave = resolve;
        });
        const body = (await request.json()) as { items: { productId: string; quantity: number }[] };
        return HttpResponse.json({ order: buildOrder(body.items) });
      })
    );
    const user = await renderLoadedApp();

    await user.click(screen.getByRole('button', { name: 'Add Wiper Blade Set' }));
    await user.click(screen.getByRole('button', { name: 'Save order' }));

    const saveBar = screen.getByRole('region', { name: 'Save order' });
    expect(await within(saveBar).findByRole('button', { name: 'Saving…' })).toBeDisabled();
    expect(screen.getByLabelText('Quantity for Wiper Blade Set')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Add Wiper Blade Set' })).toBeDisabled();

    releaseSave();
    await waitFor(() => expect(screen.getByLabelText('Quantity for Wiper Blade Set')).toBeEnabled());
  });
});
