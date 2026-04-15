import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, kycStatus, startKyc } = useAuth();
  const [fileName, setFileName] = useState('');
  const fileRef = useRef(null);

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const handleKycSubmit = () => {
    startKyc();
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-subtitle">Manage your account and KYC verification</p>
        </div>
      </div>

      <div className="page-content">
        {/* Profile Info */}
        <div className="profile-card">
          <div className="profile-avatar">{initials}</div>
          <div className="profile-info">
            <h2>{user?.name || 'User'}</h2>
            <p>{user?.email}</p>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
              <span className="badge badge-info">
                {user?.country || 'Unknown'}
              </span>
              {kycStatus === 'approved' ? (
                <span className="badge badge-success"><span className="badge-dot" />KYC Verified</span>
              ) : kycStatus === 'pending' ? (
                <span className="badge badge-warning"><span className="badge-dot" />KYC Pending</span>
              ) : (
                <span className="badge badge-danger"><span className="badge-dot" />KYC Required</span>
              )}
            </div>
          </div>
        </div>

        {/* Account Details */}
        <div className="profile-grid">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Account Details</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <div className="form-label">Full Name</div>
                <div style={{ fontSize: '0.95rem' }}>{user?.name}</div>
              </div>
              <div>
                <div className="form-label">Email Address</div>
                <div style={{ fontSize: '0.95rem' }}>{user?.email}</div>
              </div>
              <div>
                <div className="form-label">Country</div>
                <div style={{ fontSize: '0.95rem' }}>{user?.country}</div>
              </div>
              <div>
                <div className="form-label">Member Since</div>
                <div style={{ fontSize: '0.95rem' }}>
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                </div>
              </div>
              <div>
                <div className="form-label">Session Token</div>
                <div style={{
                  fontSize: '0.8rem',
                  fontFamily: 'monospace',
                  color: 'var(--text-muted)',
                  wordBreak: 'break-all'
                }}>
                  {user?.token || '—'}
                </div>
              </div>
            </div>
          </div>

          {/* KYC Section */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">KYC Verification</h2>
            </div>

            {/* KYC Steps */}
            <div className="kyc-steps" style={{ flexDirection: 'column', gap: '12px', marginTop: '0', marginBottom: '24px' }}>
              <div className="kyc-step">
                <div className={`kyc-step-icon ${kycStatus !== 'not_started' ? 'done' : 'done'}`}>✓</div>
                <div>
                  <div className="kyc-step-label">Account Created</div>
                  <div className="kyc-step-status">Completed</div>
                </div>
              </div>
              <div className="kyc-step">
                <div className={`kyc-step-icon ${
                  kycStatus === 'approved' ? 'done' :
                  kycStatus === 'pending' ? 'pending' :
                  fileName ? 'pending' : 'waiting'
                }`}>
                  {kycStatus === 'approved' ? '✓' : kycStatus === 'pending' ? '⏳' : '2'}
                </div>
                <div>
                  <div className="kyc-step-label">Document Upload</div>
                  <div className="kyc-step-status">
                    {kycStatus === 'approved' ? 'Verified' :
                     kycStatus === 'pending' ? 'Reviewing...' :
                     fileName ? `Uploaded: ${fileName}` : 'Waiting'}
                  </div>
                </div>
              </div>
              <div className="kyc-step">
                <div className={`kyc-step-icon ${kycStatus === 'approved' ? 'done' : 'waiting'}`}>
                  {kycStatus === 'approved' ? '✓' : '3'}
                </div>
                <div>
                  <div className="kyc-step-label">Verification</div>
                  <div className="kyc-step-status">
                    {kycStatus === 'approved' ? 'Approved ✓' : 'Pending'}
                  </div>
                </div>
              </div>
            </div>

            {kycStatus === 'not_started' && (
              <>
                <div
                  className="kyc-upload-area"
                  onClick={() => fileRef.current?.click()}
                  id="kyc-upload-area"
                >
                  <div className="kyc-upload-icon">📄</div>
                  <div className="kyc-upload-text">
                    {fileName ? fileName : 'Click to upload your ID document'}
                  </div>
                  <div className="kyc-upload-hint">
                    Passport, Driver's License, or National ID
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                    id="kyc-file-input"
                  />
                </div>
                <button
                  className="btn btn-primary btn-full"
                  style={{ marginTop: '16px' }}
                  onClick={handleKycSubmit}
                  disabled={!fileName}
                  id="submit-kyc"
                >
                  Submit for Verification
                </button>
              </>
            )}

            {kycStatus === 'pending' && (
              <div style={{
                padding: '24px',
                textAlign: 'center',
                background: 'var(--warning-bg)',
                borderRadius: 'var(--radius-sm)',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>⏳</div>
                <div style={{ fontWeight: 600, color: 'var(--warning)' }}>Verification in Progress</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Your documents are being reviewed. This usually takes a few seconds (simulated).
                </div>
                <div style={{ marginTop: '12px' }}>
                  <span className="spinner" style={{ margin: '0 auto' }} />
                </div>
              </div>
            )}

            {kycStatus === 'approved' && (
              <div style={{
                padding: '24px',
                textAlign: 'center',
                background: 'var(--success-bg)',
                borderRadius: 'var(--radius-sm)',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>✅</div>
                <div style={{ fontWeight: 600, color: 'var(--success)' }}>Verification Complete</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Your identity has been verified. You have full access to all trading features.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
