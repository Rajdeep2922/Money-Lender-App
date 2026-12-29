import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Create axios instance with default config
export const api = axios.create({
    baseURL: API_BASE,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// Request interceptor - add JWT token to requests
api.interceptors.request.use(
    (config) => {
        // Get token from localStorage (zustand persist)
        const authStorage = localStorage.getItem('auth-storage');
        if (authStorage) {
            try {
                const { state } = JSON.parse(authStorage);
                if (state?.token) {
                    config.headers.Authorization = `Bearer ${state.token}`;
                }
            } catch (e) {
                console.error('Error parsing auth storage:', e);
            }
        }
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.message || error.message || 'An error occurred';
        console.error('API Error:', message);

        // Handle 401 Unauthorized - clear auth and redirect to appropriate login
        if (error.response?.status === 401) {
            localStorage.removeItem('auth-storage');
            // Public pages that should NOT be redirected
            const publicPaths = ['/', '/landing', '/login', '/register', '/calculator', '/customer-login', '/preview-dashboard'];
            const isPublicPage = publicPaths.some(p => window.location.pathname === p)
                || window.location.pathname.startsWith('/landing')
                || window.location.pathname.startsWith('/preview-dashboard')
                || window.location.pathname.startsWith('/legal')
                || window.location.pathname.startsWith('/privacy-policy')
                || window.location.pathname.startsWith('/about');
            if (!isPublicPage) {
                const isCustomerRoute = window.location.pathname.startsWith('/portal');
                window.location.href = isCustomerRoute ? '/customer-login' : '/login';
            }
        }

        return Promise.reject(error);
    }
);


// Customer API
export const customerAPI = {
    list: (params = {}) => api.get('/customers', { params }),
    get: (id) => api.get(`/customers/${id}`),
    create: (data) => api.post('/customers', data),
    update: (id, data) => api.put(`/customers/${id}`, data),
    delete: (id) => api.delete(`/customers/${id}`),
};

// Loan API
export const loanAPI = {
    list: (params = {}) => api.get('/loans', { params }),
    get: (id) => api.get(`/loans/${id}`),
    create: (data) => api.post('/loans', data),
    update: (id, data) => api.put(`/loans/${id}`, data),
    approve: (id) => api.post(`/loans/${id}/approve`),
    updateStatus: (id, status) => api.patch(`/loans/${id}/status`, { status }),
    cancel: (id) => api.post(`/loans/${id}/cancel`),
    foreclose: (id, data) => api.post(`/loans/${id}/foreclose`, data),
    complete: (id) => api.post(`/loans/${id}/complete`),
    getAmortization: (id) => api.get(`/loans/${id}/amortization`),
    getBalance: (id) => api.get(`/loans/${id}/balance`),
    downloadAgreement: (id) => api.get(`/loans/${id}/agreement`, { responseType: 'blob' }),
    previewCustomAgreement: (id, data) => api.post(`/loans/${id}/agreement/customized/preview`, data),
    approveCustomAgreement: (id, data) => api.post(`/loans/${id}/agreement/customized/approve`, data),
    downloadStatement: (id) => api.get(`/loans/${id}/statement`, { responseType: 'blob' }),
    downloadNOC: (id) => api.get(`/loans/${id}/noc`, { responseType: 'blob' }),
    downloadSettlementCertificate: (id) => api.get(`/loans/${id}/settlement-certificate`, { responseType: 'blob' }),
    delete: (id) => api.delete(`/loans/${id}`),
};

// Collateral Agreement API
export const collateralAgreementAPI = {
    list: (params = {}) => api.get('/collateral-agreements', { params }),
    get: (id) => api.get(`/collateral-agreements/${id}`),
    create: (data) => api.post('/collateral-agreements', data),
    update: (id, data) => api.put(`/collateral-agreements/${id}`, data),
    getPdf: (id, inline = false) =>
        api.get(`/collateral-agreements/${id}/pdf${inline ? '?inline=1' : ''}`, { responseType: 'blob' }),
};


// Invoice API
export const invoiceAPI = {
    list: (params = {}) => api.get('/invoices', { params }),
    generate: (data) => api.post('/invoices/generate', data),
    download: (id) => api.get(`/invoices/${id}/download`, { responseType: 'blob' }),
    delete: (id) => api.delete(`/invoices/${id}`),
};

// Payment API
export const paymentAPI = {
    list: (params = {}) => api.get('/payments', { params }),
    get: (id) => api.get(`/payments/${id}`),
    record: (data) => {
        const key = data?.idempotencyKey || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
        return api.post('/payments', data, { headers: { 'Idempotency-Key': key } });
    },
    update: (id, data) => api.put(`/payments/${id}`, data),
    delete: (id) => api.delete(`/payments/${id}`),
    getForLoan: (loanId) => api.get(`/payments/loan/${loanId}`),
    getForCustomer: (customerId) => api.get(`/payments/customer/${customerId}`),
    downloadReceipt: (id) => api.get(`/payments/${id}/receipt`, { responseType: 'blob' }),
};

// Lender API
export const lenderAPI = {
    get: () => api.get('/lender'),
    update: (data) => api.put('/lender', data),
    getLoanPolicy: () => api.get('/lender/loan-policy'),
    updateLoanPolicy: (data) => api.put('/lender/loan-policy', data),
};

// Legal Policy API
export const legalAPI = {
    getAllPolicies: () => api.get('/legal/policies'),
    getActivePolicy: (type) => api.get(`/legal/policies/${type}`),
    getPolicyHistory: (type) => api.get(`/legal/policies/${type}/history`),
    publishPolicy: (type, content) => api.put(`/legal/policies/${type}`, { content }),
};

// stats API
export const statsAPI = {
    get: () => api.get('/stats'),
};

// Export API
export const exportAPI = {
    customers: () => api.get('/export/customers', { responseType: 'blob' }),
    loans: () => api.get('/export/loans', { responseType: 'blob' }),
    payments: () => api.get('/export/payments', { responseType: 'blob' }),
};

// Customer Portal Auth API (separate from lender auth)
export const customerAuthAPI = {
    login: (data) => api.post('/customer-auth/login', data),
    getProfile: () => api.get('/customer-auth/me'),
};

// Customer Portal API (for authenticated customers)
export const customerPortalAPI = {
    getLoans: () => api.get('/portal/loans'),
    getLoanDetails: (id) => api.get(`/portal/loans/${id}`),
    getLoanSchedule: (id) => api.get(`/portal/loans/${id}/schedule`),
    getPayments: () => api.get('/portal/payments'),
};

// Public Loan Calculator API (no auth required)
export const calculatorAPI = {
    estimate: (data) => api.post('/calculator/estimate', data),
    getSchedule: (data) => api.post('/calculator/schedule', data),
};

// Customer management (lender-side portal activation)
export const customerPortalManagementAPI = {
    activatePortal: (customerId, password) => api.post(`/customers/${customerId}/activate-portal`, { password }),
    deactivatePortal: (customerId) => api.post(`/customers/${customerId}/deactivate-portal`),
};

// ── NEW: Lender Discovery ─────────────────────────────────────────────────
export const lenderDiscoveryAPI = {
    getAll: () => api.get('/lenders'),
    getById: (id) => api.get(`/lenders/${id}`),
};

// ── NEW: Loan Request ─────────────────────────────────────────────────────
export const loanRequestAPI = {
    create: (data) => api.post('/loan-request', data),
    list: (params = {}) => api.get('/loan-request', { params }),
    getById: (id) => api.get(`/loan-request/${id}`),
    respond: (id, status) => api.post(`/loan-request/${id}/respond`, { status }),
    markSeen: (requestIds) => api.post('/loan-request/mark-seen', { requestIds }),
};

// ── NEW: Notifications ───────────────────────────────────────────────────
export const notificationAPI = {
    getUnreadSummary: () => api.get('/notifications/unread-summary'),
};

// ── NEW: Chat ─────────────────────────────────────────────────────────────
export const chatAPI = {
    getMessages: (loanRequestId, params = {}) =>
        api.get(`/chat/${loanRequestId}/messages`, { params }),
    markAsRead: (loanRequestId) =>
        api.post(`/chat/${loanRequestId}/mark-read`),
    upload: (loanRequestId, formData) =>
        api.post(`/upload?loanRequestId=${loanRequestId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
};

export default api;

