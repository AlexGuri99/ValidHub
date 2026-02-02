import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StarRating from './StarRating';

describe('StarRating Component', () => {
  it('renders 5 stars total', () => {
    // This USES 'render' and 'StarRating', fixing the unused vars error
    render(<StarRating rating={3} />);
    
    // This USES 'screen', fixing the unused vars error
    const container = screen.getByTestId('star-rating');
    expect(container.children).toHaveLength(5);
  });
});