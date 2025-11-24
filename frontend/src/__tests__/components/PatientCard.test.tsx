import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import PatientCard from '../../components/PatientCard';

// Mock patient data
const mockPatient = {
  id: '123',
  firstName: 'John',
  lastName: 'Doe',
  dob: '1990-01-01',
  gender: 'MALE',
  bloodGroup: 'O_POSITIVE',
  phone: '+1234567890',
  user: {
    email: 'john.doe@example.com',
    active: true,
  },
};

describe.skip('PatientCard', () => {
  it('should render patient information correctly', () => {
    render(
      <BrowserRouter>
        <PatientCard patient={mockPatient} />
      </BrowserRouter>
    );

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText(/john.doe@example.com/i)).toBeInTheDocument();
    expect(screen.getByText(/\+1234567890/i)).toBeInTheDocument();
  });

  it('should display blood group badge', () => {
    render(
      <BrowserRouter>
        <PatientCard patient={mockPatient} />
      </BrowserRouter>
    );

    expect(screen.getByText(/O\+/i)).toBeInTheDocument();
  });

  it('should call onClick when card is clicked', () => {
    const handleClick = vi.fn();

    render(
      <BrowserRouter>
        <PatientCard patient={mockPatient} onClick={handleClick} />
      </BrowserRouter>
    );

    const card = screen.getByRole('article');
    card.click();

    expect(handleClick).toHaveBeenCalledWith(mockPatient);
  });

  it('should format date of birth correctly', () => {
    render(
      <BrowserRouter>
        <PatientCard patient={mockPatient} />
      </BrowserRouter>
    );

    // Check if DOB is displayed in a readable format
    expect(screen.getByText(/Jan 01, 1990/i)).toBeInTheDocument();
  });

  it('should be accessible', () => {
    const { container } = render(
      <BrowserRouter>
        <PatientCard patient={mockPatient} />
      </BrowserRouter>
    );

    // Check for proper ARIA attributes
    const card = container.querySelector('[role="article"]');
    expect(card).toBeInTheDocument();
  });
});
