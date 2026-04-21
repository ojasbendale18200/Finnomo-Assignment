import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import { LoadingSpinner } from '../LoadingSpinner/LoadingSpinner';

describe('LoadingSpinner Component', () => {
  it('renders standard spinner by default', () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.firstChild).toHaveClass('loading-container');
    expect(container.querySelector('.loading-spinner')).toBeInTheDocument();
  });
});
