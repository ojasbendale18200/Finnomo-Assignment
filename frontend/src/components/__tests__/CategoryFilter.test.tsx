import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategoryFilter } from '../CategoryFilter/CategoryFilter';
import { EXPENSE_CATEGORIES } from '../../types/expense';

describe('CategoryFilter Component', () => {
  it('renders all category options', () => {
    render(<CategoryFilter value="" onChange={() => {}} />);
    
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
    EXPENSE_CATEGORIES.forEach(category => {
      expect(screen.getByRole('button', { name: category })).toBeInTheDocument();
    });
  });

  it('calls onChange when a category is chosen', async () => {
    const mockOnChange = jest.fn();
    const user = userEvent.setup();
    render(<CategoryFilter value="" onChange={mockOnChange} />);
    
    const categoryButton = screen.getByRole('button', { name: EXPENSE_CATEGORIES[0] });
    await user.click(categoryButton);
    
    expect(mockOnChange).toHaveBeenCalledWith(EXPENSE_CATEGORIES[0]);
  });
});
