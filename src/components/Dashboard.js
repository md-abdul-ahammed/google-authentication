import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../services/api';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debug user data
  useEffect(() => {
    console.log('🔍 Dashboard - User data:', user);
    console.log('🔍 Dashboard - User name:', user?.name);
    console.log('🔍 Dashboard - User email:', user?.email);
    console.log('🔍 Dashboard - User firstName:', user?.firstName);
    
    // Check localStorage
    const storedUserData = localStorage.getItem('userData');
    console.log('🔍 Dashboard - Stored user data:', storedUserData);
    
    if (storedUserData) {
      const parsedData = JSON.parse(storedUserData);
      console.log('🔍 Dashboard - Parsed stored data:', parsedData);
    }
  }, [user]);

  // Fetch packages function
  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Fetching packages from API...');
      const response = await apiClient.getPackages();
      
      console.log('✅ Packages API response:', response.data);
      setPackages(response.data);
      
    } catch (err) {
      console.error('❌ Error fetching packages:', err);
      
      // Handle different types of errors
      if (err.response?.status === 401) {
        setError('আপনার লগইন সেশন শেষ হয়ে গেছে। দয়া করে আবার লগইন করুন।');
      } else if (err.response?.status === 403) {
        setError('এই প্যাকেজ ডেটা দেখার অনুমতি নেই।');
      } else if (err.response?.status >= 500) {
        setError('সার্ভার সমস্যা। দয়া করে কিছুক্ষণ পর আবার চেষ্টা করুন।');
      } else if (err.code === 'NETWORK_ERROR' || !err.response) {
        setError('নেটওয়ার্ক সমস্যা। ইন্টারনেট সংযোগ চেক করুন।');
      } else {
        setError(err.response?.data?.message || 'প্যাকেজ ডেটা লোড করতে সমস্যা হয়েছে');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch packages data on component mount
  useEffect(() => {
    fetchPackages();
  }, []);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Welcome, {user?.name || user?.fullName || user?.firstName || user?.email || 'User'}!</h1>
          <div className="user-info">
            <span className="user-role">{user?.role || 'User'}</span>
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>
      
      <main className="dashboard-main">
        <div className="packages-section">
          <div className="section-header">
            <h2>প্যাকেজ সমূহ</h2>
            <p>আপনার প্রয়োজনের জন্য উপযুক্ত প্যাকেজ নির্বাচন করুন</p>
          </div>

          {loading && (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>প্যাকেজ ডেটা লোড হচ্ছে...</p>
            </div>
          )}

          {error && (
            <div className="error-container">
              <p className="error-message">{error}</p>
              <button 
                className="retry-btn"
                onClick={() => {
                  setError(null);
                  setLoading(true);
                  // Re-fetch packages
                  fetchPackages();
                }}
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          )}

          {!loading && !error && (
            <div className="packages-grid">
              {packages.map((pkg) => (
                <div key={pkg.id} className={`package-card ${pkg.isPopular ? 'popular' : ''}`}>
                  {pkg.isPopular && (
                    <div className="popular-badge">
                      <span>জনপ্রিয়</span>
                    </div>
                  )}
                  
                  <div className="package-header">
                    <h3 className="package-name">{pkg.name}</h3>
                    <div className={`package-type ${pkg.packageType.toLowerCase()}`}>
                      {pkg.packageType}
                    </div>
                  </div>

                  <p className="package-description">{pkg.description}</p>

                  <div className="package-features">
                    <div className="feature-item">
                      <span className="feature-label">সর্বোচ্চ সদস্য:</span>
                      <span className="feature-value">
                        {pkg.unlimitedMembers ? 'সীমাহীন' : pkg.maxMembers.toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="feature-item">
                      <span className="feature-label">মডিউল সংখ্যা:</span>
                      <span className="feature-value">{pkg.modules.length}</span>
                    </div>
                  </div>

                  <div className="billing-cycles">
                    <h4>বিলিং সাইকেল:</h4>
                    <div className="cycles-list">
                      {pkg.billingCycles.map((cycle) => (
                        <div key={cycle.id} className="cycle-item">
                          <span className="cycle-duration">{cycle.months} মাস</span>
                          <span className="cycle-price">৳{cycle.price}</span>
                          {cycle.discount > 0 && (
                            <span className="cycle-discount">{cycle.discount}% ছাড়</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="modules-section">
                    <h4>মডিউল সমূহ:</h4>
                    <div className="modules-list">
                      {pkg.modules.slice(0, 3).map((moduleItem) => (
                        <div key={moduleItem.id} className="module-item">
                          <img 
                            src={moduleItem.module.icon} 
                            alt={moduleItem.module.name}
                            className="module-icon"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                          <span className="module-name">{moduleItem.module.name}</span>
                        </div>
                      ))}
                      {pkg.modules.length > 3 && (
                        <div className="more-modules">
                          +{pkg.modules.length - 3} আরও
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="additional-features">
                    {pkg.additionalFeatures.length > 0 && (
                      <>
                        <h4>অতিরিক্ত সুবিধা:</h4>
                        <ul className="features-list">
                          {pkg.additionalFeatures.slice(0, 3).map((feature, index) => (
                            <li key={index}>{feature}</li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>

                  <button className="select-package-btn">
                    প্যাকেজ নির্বাচন করুন
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
