import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { ExpenseTable } from '../ExpenseTable/ExpenseTable';
import { Expense } from '../../types/expense';

const mockExpenses: Expense[] = [
  { id: '1', _id: '1', amount: 50000, category: 'Food', description: 'Pizza', date: '2023-01-01T12:00:00Z', created_at: '2023-01-01' },
  { id: '2', _id: '2', amount: 120000, category: 'Travel', description: 'Flight', date: '2023-01-02T12:00:00Z', created_at: '2023-01-02' }
];

describe('ExpenseTable Component', () => {
  it('renders shimmer skeleton when loading', () => {
    const { container } = render(<ExpenseTable expenses={[]} loading={true} sortDirection="date_desc" onToggleSort={() => {}} />);
    expect(container.querySelector('.skeleton-table')).toBeInTheDocument();
  });

  it('renders empty state when no expenses exist', () => {
    render(<ExpenseTable expenses={[]} loading={false} sortDirection="date_desc" onToggleSort={() => {}} />);
    expect(screen.getByText(/no expenses found/i)).toBeInTheDocument();
  });

  it('renders expense rows with correctly formatted amounts', () => {
    render(<ExpenseTable expenses={mockExpenses} loading={false} sortDirection="date_desc" onToggleSort={() => {}} />);
    
    expect(screen.getByText('Pizza')).toBeInTheDocument();
    expect(screen.getByText('₹500.00')).toBeInTheDocument();
    
    expect(screen.getByText('Flight')).toBeInTheDocument();
    expect(screen.getByText('₹1,200.00')).toBeInTheDocument();
  });
});
