import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { ErrorNotice, SuccessNotice } from '../components/ui/PageStates';
import { TextField } from '../components/ui/TextField';
import { authApi } from '../services/authApi';
import { errorMessage } from '../utils/errors';

const materials = [
  'Plastic',
  'Metal',
  'Paper',
  'Glass',
  'Electronic waste',
  'Textile',
  'Other recyclable materials',
];
export function AgencyRegistrationPage() {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const data = new FormData(event.currentTarget);
    try {
      await authApi.registerAgency({
        name: String(data.get('organisationName')),
        email: String(data.get('email')),
        password: String(data.get('password')),
        organisationName: String(data.get('organisationName')),
        registrationNumber: String(data.get('registrationNumber') || ''),
        contactPerson: String(data.get('contactPerson')),
        phone: String(data.get('phone')),
        address: String(data.get('address')),
        materials: data.getAll('materials').map(String).join(', '),
      });
      setSuccess(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };
  return (
    <AuthLayout
      eyebrow="Recovery partner"
      title="Put your recovery work in motion."
      description="Register your organisation to discover local recycling and cleanup opportunities. Coordinator approval is required before accepting work."
    >
      <span className="eyebrow">Agency application</span>
      <h2>Register your organisation</h2>
      <p className="auth-intro">Share your contact details and the materials you recover.</p>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      {success ? (
        <div className="success-panel">
          <SuccessNotice>
            Your agency application has been submitted. A coordinator must approve it before you can
            accept recovery assignments.
          </SuccessNotice>
          <Link className="button button-primary" to="/login">
            Continue to sign in
          </Link>
        </div>
      ) : (
        <form className="form-stack" onSubmit={submit}>
          <div className="form-grid">
            <TextField label="Organisation name" name="organisationName" required />
            <TextField label="Contact person" name="contactPerson" required />
            <TextField
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
            <TextField label="Phone" name="phone" type="tel" required />
            <TextField label="Registration number (optional)" name="registrationNumber" />
            <TextField
              label="Password"
              name="password"
              type="password"
              minLength={10}
              autoComplete="new-password"
              required
            />
          </div>
          <TextField
            label="Organisation address"
            name="address"
            autoComplete="street-address"
            required
          />
          <fieldset className="field">
            <legend>Recovery materials</legend>
            <div className="check-grid">
              {materials.map((material) => (
                <label key={material} className="check-option">
                  <input type="checkbox" name="materials" value={material} />
                  {material}
                </label>
              ))}
            </div>
          </fieldset>
          <Button className="form-submit">Submit agency application</Button>
        </form>
      )}
      <div className="auth-switch">
        <span>Already registered?</span>
        <Link to="/login">Sign in</Link>
      </div>
    </AuthLayout>
  );
}
