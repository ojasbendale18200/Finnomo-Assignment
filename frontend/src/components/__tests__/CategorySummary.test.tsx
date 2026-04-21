import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategorySummary } from '../CategorySummary/CategorySummary';

jest.mock('recharts', () => {
  const OriginalRecharts = jest.requireActual('recharts');
  return {
    ...OriginalRecharts,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  };
});

describe('CategorySummary Component', () => {
  const mockSummary = {
    'Food': { total: 10000, count: 2 },
    'Travel': { total: 40000, count: 1 }
  };

  it('returns null when summary is empty', () => {
    const { container } = render(<CategorySummary summary={{}} totalAmount={0} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders summary items and grand total correctly in list mode', () => {
    render(<CategorySummary summary={mockSummary} totalAmount={50000} />);
    
    expect(screen.getByText('Spending Breakdown')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('Travel')).toBeInTheDocument();
    
    expect(screen.getAllByText('₹500.00').length).toBeGreaterThan(0);
  });

  it('toggles to chart mode when chart button is clicked', async () => {
    const user = userEvent.setup();
    const { container } = render(<CategorySummary summary={mockSummary} totalAmount={50000} />);
    
    const chartButton = screen.getByRole('button', { name: 'Chart' });
    await user.click(chartButton);
    
    expect(chartButton).toHaveClass('active');
    expect(container.querySelector('.chart-container')).toBeInTheDocument();
    expect(container.querySelector('.summary-list')).not.toBeInTheDocument();
  });
});
