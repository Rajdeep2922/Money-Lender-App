import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { Layout } from './components/common/Layout';
import { GlobalErrorBoundary } from './components/common/GlobalErrorBoundary';
import { PageLoader } from './components/common/LoadingSpinner';
import ScrollToTop from './components/common/ScrollToTop';
import useAuthStore from './store/authStore';

// Lazy Load Pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CustomerList = lazy(() => import('./pages/Customers/CustomerList'));
const CustomerDetails = lazy(() => import('./pages/Customers/CustomerDetails'));
const AddCustomer = lazy(() => import('./pages/Customers/AddCustomer'));
const LoanList = lazy(() => import('./pages/Loans/LoanList'));
const LoanDetails = lazy(() => import('./pages/Loans/LoanDetails'));
const CreateLoan = lazy(() => import('./pages/Loans/CreateLoan'));
const EditLoan = lazy(() => import('./pages/Loans/EditLoan'));
const CollateralAgreementGenerator = lazy(() => import('./pages/Loans/CollateralAgreementGenerator'));
const PaymentList = lazy(() => import('./pages/Payments/PaymentList'));
const RecordPayment = lazy(() => import('./pages/Payments/RecordPayment'));
const AuthPage = lazy(() => import('./pages/Auth/AuthPage'));
const SignOut = lazy(() => import('./pages/Auth/SignOut'));
const Settings = lazy(() => import('./pages/Settings'));
const InvoiceList = lazy(() => import('./pages/Invoices/InvoiceList'));
// Public pages (no auth required)
const LoanCalculator = lazy(() => import('./pages/Public/LoanCalculator'));
import LandingPage from './pages/Landing/LandingPage';
const PrivacyPolicy = lazy(() => import('./pages/Legal/PrivacyPolicy'));
const PublicLegalCenter = lazy(() => import('./pages/Legal/PublicLegalCenter'));
const AboutUs = lazy(() => import('./pages/Landing/AboutUs'));
// Customer Portal pages
const CustomerPortalLayout = lazy(() => import('./components/layouts/CustomerPortalLayout'));
const CustomerDashboard = lazy(() => import('./pages/CustomerPortal/CustomerDashboard'));
const CustomerLoanDetails = lazy(() => import('./pages/CustomerPortal/CustomerLoanDetails'));
const CustomerPayments = lazy(() => import('./pages/CustomerPortal/CustomerPayments'));
// ── NEW: Lender Discovery + Loan Requests + Chat ──────────────────────────
const LenderDiscovery = lazy(() => import('./pages/CustomerPortal/LenderDiscovery'));
const MyLoanRequests = lazy(() => import('./pages/CustomerPortal/MyLoanRequests'));
const CustomerChatRoom = lazy(() => import('./pages/CustomerPortal/ChatRoom'));
const IncomingRequests = lazy(() => import('./pages/LoanRequests/IncomingRequests'));
const LenderChatRoom = lazy(() => import('./pages/LoanRequests/LenderChatRoom'));
const CustomerLogin = lazy(() => import('./pages/Auth/CustomerLogin'));
const LegalPolicyEditor = lazy(() => import('./pages/Settings/LegalPolicyEditor'));
// ─────────────────────────────────────────────────────────────────────────


// Create React Query client with optimized defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 10, // 10 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, _hasHydrated } = useAuthStore();

  if (!_hasHydrated) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Public Route component (redirect to appropriate dashboard if already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, role, _hasHydrated } = useAuthStore();

  if (!_hasHydrated) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    // Redirect based on role
    const redirectTo = role === 'customer' ? '/portal' : '/dashboard';
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

import { HelmetProvider } from 'react-helmet-async';
import { SocketProvider } from './contexts/SocketContext';
import useTheme from './hooks/useTheme';

// Root route: authenticated → dashboard, guest → landing page
const RootRoute = () => {
  const { isAuthenticated, role, _hasHydrated } = useAuthStore();
  if (!_hasHydrated) {
    try {
      const raw = localStorage.getItem('auth-storage');
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed?.state?.isAuthenticated) {
        return <PageLoader />;
      }
    } catch {
      // Fall through to landing page on storage parse error
    }
    return <LandingPage />;
  }
  if (isAuthenticated) {
    const redirectTo = role === 'customer' ? '/portal' : '/dashboard';
    return <Navigate to={redirectTo} replace />;
  }
  return <LandingPage />;
};

function App() {
  useTheme();

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <SocketProvider>
          <Toaster
            position="top-right"
            gutter={8}
            toastOptions={{
              duration: 3500,
              style: {
                borderRadius: '16px',
                background: 'var(--color-surface, #ffffff)',
                color: 'var(--color-text, #191c1f)',
                border: '1px solid var(--color-border, #e2e2e7)',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)',
                padding: '12px 18px',
                fontSize: '13.5px',
                fontWeight: '500',
              },
              success: {
                iconTheme: {
                  primary: '#00a87e',
                  secondary: '#ffffff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#e23b4a',
                  secondary: '#ffffff',
                },
              },
            }}
          />
          <GlobalErrorBoundary>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Landing Page (public) */}
                  <Route path="/landing" element={<LandingPage />} />
                  {/* Legal Pages */}
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/legal" element={<PublicLegalCenter />} />
                  <Route path="/about" element={<AboutUs />} />
                  {/* Root: redirect authenticated users to dashboard, else landing */}
                  <Route path="/" element={<RootRoute />} />


                  <Route path="/login" element={<PublicRoute><AuthPage /></PublicRoute>} />
                  <Route path="/register" element={<PublicRoute><AuthPage /></PublicRoute>} />
                  <Route path="/customer-login" element={<PublicRoute><CustomerLogin /></PublicRoute>} />
                  <Route path="/signout" element={<SignOut />} />

                  {/* Public Routes (No auth required, no layout) */}
                  <Route path="/calculator" element={<LoanCalculator />} />

                  {/* Protected Routes with Layout */}
                  <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                    {/* Dashboard */}
                    <Route path="/dashboard" element={<Dashboard />} />

                    {/* Customers */}
                    <Route path="/customers" element={<CustomerList />} />
                    <Route path="/customers/new" element={<AddCustomer />} />
                    <Route path="/customers/:id" element={<CustomerDetails />} />
                    <Route path="/customers/:id/edit" element={<AddCustomer />} />

                    {/* Loans */}
                    <Route path="/loans" element={<LoanList />} />
                    <Route path="/loans/new" element={<CreateLoan />} />
                    <Route path="/loans/:id/edit" element={<EditLoan />} />
                    <Route path="/loans/:id/collateral-agreement" element={<CollateralAgreementGenerator />} />
                    <Route path="/loans/:id" element={<LoanDetails />} />
                    <Route path="/collateral-agreements/new" element={<CollateralAgreementGenerator />} />
                    <Route path="/collateral-agreements/:id" element={<CollateralAgreementGenerator />} />

                    {/* Payments */}
                    <Route path="/payments" element={<PaymentList />} />
                    <Route path="/payments/new" element={<RecordPayment />} />

                    {/* Invoices */}
                    <Route path="/invoices" element={<InvoiceList />} />

                    {/* Settings */}
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/settings/legal/:type" element={<LegalPolicyEditor />} />

                    {/* ── NEW: Lender — Loan Requests & Chat */}
                    <Route path="/loan-requests" element={<IncomingRequests />} />
                    <Route path="/loan-requests/:id/chat" element={<LenderChatRoom />} />
                  </Route>

                  {/* Customer Portal Routes */}
                  <Route path="/portal" element={<CustomerPortalLayout />}>
                    <Route index element={<CustomerDashboard />} />
                    <Route path="loans" element={<Navigate to="/portal" replace />} />
                    <Route path="loans/:id" element={<CustomerLoanDetails />} />
                    <Route path="payments" element={<CustomerPayments />} />
                    {/* ── NEW: Customer — Discovery + Requests + Chat */}
                    <Route path="lenders" element={<LenderDiscovery />} />
                    <Route path="loan-requests" element={<MyLoanRequests />} />
                    <Route path="loan-requests/:id/chat" element={<CustomerChatRoom />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </GlobalErrorBoundary>
        </SocketProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
