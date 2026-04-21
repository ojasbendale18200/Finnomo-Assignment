import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpenseForm } from '../ExpenseForm/ExpenseForm';
import { currencyToPaise } from '../../utils/format';

describe('ExpenseForm Component', () => {
  it('prevents submission when fields are empty', async () => {
    const mockOnSubmit = jest.fn();
    const user = userEvent.setup();
    
    render(<ExpenseForm onSubmit={mockOnSubmit} isSubmitting={false} />);
    
    // Direct submission
    const button = screen.getByRole('button', { name: /add expense/i });
    await user.click(button);
    
    expect(mockOnSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Please enter a valid amount')).toBeInTheDocument();
    expect(screen.getByText('Please select a category')).toBeInTheDocument();
    expect(screen.getByText('Description is required')).toBeInTheDocument();
  });

  it('validates amount must be greater than zero', async () => {
    const mockOnSubmit = jest.fn();
    const user = userEvent.setup();
    
    render(<ExpenseForm onSubmit={mockOnSubmit} isSubmitting={false} />);
    
    const amountInput = screen.getByLabelText(/Amount/i);
    await user.type(amountInput, '-50');
    
    const button = screen.getByRole('button', { name: /add expense/i });
    await user.click(button);
    
    expect(screen.getByText('Amount must be greater than zero')).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('disables inputs and button when isSubmitting is true', () => {
    render(<ExpenseForm onSubmit={jest.fn()} isSubmitting={true} />);
    
    expect(screen.getByLabelText(/Amount/i)).toBeDisabled();
    expect(screen.getByRole('combobox')).toBeDisabled(); // Category
    expect(screen.getByLabelText(/Description/i)).toBeDisabled();
    expect(screen.getByLabelText(/Date/i)).toBeDisabled();
    expect(screen.getByRole('button', { name: /adding/i })).toBeDisabled();
  });

  it('calls onSubmit with correct payload mapping when valid', async () => {
    const mockOnSubmit = jest.fn().mockResolvedValue(true);
    const user = userEvent.setup();
    render(<ExpenseForm onSubmit={mockOnSubmit} isSubmitting={false} />);
    
    await user.type(screen.getByLabelText(/Amount/i), '125.50');
    await user.selectOptions(screen.getByRole('combobox'), 'Food & Dining');
    await user.type(screen.getByLabelText(/Description/i), 'Lunch');
    
    // Ensure date evaluates properly
    const dateInput = screen.getByLabelText(/Date/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2023-12-25');
    
    await user.click(screen.getByRole('button', { name: /add expense/i }));
    
    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    expect(mockOnSubmit).toHaveBeenCalledWith({
      amount: currencyToPaise('125.50'),
      category: 'Food & Dining',
      description: 'Lunch',
      date: expect.stringMatching(/^2023-12-25/),
    });
  });
});
