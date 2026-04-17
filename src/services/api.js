import { fetchWithAuth } from './fetchWithAuth';
// utils/queryBuilder.ts
export function buildQueryString(filters) {
    if (!filters)
        return '';
    const params = Object.entries(filters).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            if (Array.isArray(value)) {
                acc[key] = value.join(','); // Handle arrays like requiredSkills
            }
            else {
                // Only convert status, verification, and role to uppercase
                if (['status', 'verification', 'role'].includes(key)) {
                    acc[key] = String(value).toUpperCase();
                }
                else {
                    acc[key] = String(value); // Convert to string without uppercase
                }
            }
        }
        return acc;
    }, {});
    return Object.keys(params).length > 0
        ? `?${new URLSearchParams(params).toString()}`
        : '';
}
// All API endpoints wrapped with fetchWithAuth
export const api = {
    /** Auth */
    login(email, password) {
        return fetchWithAuth('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: email, password }),
        }).then((res) => res.data);
    },
    // status activate and deactivate
    activate(id) {
        return fetchWithAuth(`/api/auth/activate/${id}`, { method: 'POST' });
    },
    deactivate(id) {
        return fetchWithAuth(`/api/auth/deactivate/${id}`, { method: 'POST' });
    },
    // verifiy approve and reject
    approve(id) {
        return fetchWithAuth(`/api/auth/approve/${id}`, { method: 'POST' });
    },
    reject(id) {
        return fetchWithAuth(`/api/auth/reject/${id}`, { method: 'POST' });
    },
    /** Users */
    getUsers(filters) {
        const query = filters ? buildQueryString(filters) : '';
        console.log('filter for user managements', query, filters);
        return fetchWithAuth(`/api/users${query}`);
    },
    getUserById(id) {
        return fetchWithAuth(`/api/users/${id}`);
    },
    resetPassword(newPassword, id) {
        return fetchWithAuth(`/api/users/${id}/reset-password`, {
            method: 'POST',
            body: JSON.stringify({ newPassword }),
        });
    },
    forceLogout(id) {
        return fetchWithAuth(`/api/users/${id}/force-logout`, { method: 'POST' });
    },
    /** Jobs */
    getJobs(filters) {
        const query = filters ? buildQueryString(filters) : '';
        return fetchWithAuth(`/api/jobs${query}`);
    },
    getJobById(id) {
        return fetchWithAuth(`/api/jobs/${id}`);
    },
    createJob(data) {
        console.log('data comapny id', data.companyId);
        const { companyId, ...rest } = data;
        console.log('job post payload', rest);
        return fetchWithAuth(`/api/jobs/${data.companyId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rest),
        });
    },
    updateJob(id, data) {
        return fetchWithAuth(`/api/jobs/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },
    deleteJob(id) {
        return fetchWithAuth(`/api/jobs/${id}`, { method: 'DELETE' });
    },
    assignJob(jobId, workerId) {
        return fetchWithAuth(`/api/jobs/${jobId}/assign/${workerId}`, {
            method: 'POST',
        });
    },
    // admin assignment approval
    assignApprove(applicationId) {
        return fetchWithAuth(`/api/jobs/applications/${applicationId}/accept`, {
            method: 'PATCH',
        });
    },
    assignReject(applicationId) {
        return fetchWithAuth(`/api/jobs/applications/${applicationId}/reject`, {
            method: 'PATCH',
        });
    },
    /** Wallet & Transactions */
    getWallets() {
        return fetchWithAuth('/api/wallets').then((res) => {
            console.log('wallets', res.data);
            return res.data;
        });
    },
    createWallet(id) {
        return fetchWithAuth(`/api/wallets/${id}/create`, {
            method: 'POST',
        });
    },
    getTransactions() {
        return fetchWithAuth('/api/wallets/transactions');
    },
    getWalletById(id) {
        return fetchWithAuth(`/api/wallets/${id}`).then((res) => {
            console.log('wallet by id', res.data);
            return res.data;
        });
    },
    adjustWalletBalance(userId, amount, type) {
        console.log('payload for the adjust', userId, amount, type);
        return fetchWithAuth(`/api/wallets/${userId}/adjust`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount, type }),
        });
    },
    /** Analytics */
    fetchAnalytics(endpoint) {
        return fetchWithAuth(endpoint);
    },
    /** Workers */
    getWorkers(filters) {
        const query = filters ? buildQueryString(filters) : '';
        return fetchWithAuth(`/api/workers${query}`).then((res) => {
            console.log('workers right from the endpoint', res.data);
            return res.data.items;
        });
    },
    createWorker(data) {
        return fetchWithAuth('/api/workers/workerRegister', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },
    getWorker(id) {
        return fetchWithAuth(`/api/workers/${id}`);
    },
    updateWorkerProfile(data) {
        const { id, ...rest } = data;
        console.log('data update detail', rest, id);
        return fetchWithAuth(`/api/workers/${id}/details`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rest),
        });
    },
    getWorkerCategories() {
        return fetchWithAuth(`/api/workers/categories`);
    },
    getWorkerRoles() {
        return fetchWithAuth('/api/workers/roles');
    },
    getWorkerSpecialities() {
        return fetchWithAuth('/api/workers/specialities');
    },
    getWorkerWorkTypes() {
        return fetchWithAuth('/api/workers/work-types');
    },
    /** Companies */
    getCompanies(filters) {
        const query = filters ? buildQueryString(filters) : '';
        return fetchWithAuth(`/api/company${query}`).then((res) => {
            console.log('company from the server', res.data.items);
            return res.data.items;
        });
    },
    createCompany(data) {
        return fetchWithAuth('/api/company/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },
    updateCompany(id, data) {
        return fetchWithAuth(`/api/company/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },
    // bank
    getBanks(filters) {
        const query = filters ? buildQueryString(filters) : '';
        return fetchWithAuth(`/api/banks${query}`).then((res) => {
            console.log('banks form the endpoint', res);
            return res.data;
        });
    },
    getBankById(id) {
        return fetchWithAuth(`/api/banks/${id}`).then((res) => {
            console.log('banks form the endpoint', res);
            return res.data;
        });
    },
    createBank(data) {
        return fetchWithAuth('/api/banks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },
    updateBank({ id, data }) {
        return fetchWithAuth(`/api/banks/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },
    deleteBank(id) {
        return fetchWithAuth(`/api/banks/${id}`, {
            method: 'DELETE',
        });
    },
    // payment
    getPayments(filters) {
        const query = filters ? buildQueryString(filters) : '';
        return fetchWithAuth(`/api/receipts/admin/all${query}`).then((res) => {
            console.log('payment from endpoint', res.data);
            return res.data;
        });
    },
    getPayment(id) {
        return fetchWithAuth(`/api/receipts/admin/${id}`).then((res) => {
            console.log('payment from endpoint', res.data);
            return res.data;
        });
    },
    createPayment(data) {
        return fetchWithAuth('/api/receipts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },
    approvePayment(id) {
        return fetchWithAuth(`/api/receipts/admin/${id}/approve`, {
            method: 'POST',
        });
    },
    rejectPayment({ id, rejectionReason, }) {
        return fetchWithAuth(`/api/receipts/admin/${id}/reject`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rejectionReason),
        });
    },
    // plan
    getPlans(filters) {
        const query = filters ? buildQueryString(filters) : '';
        return fetchWithAuth('/api/plans').then((res) => {
            console.log('plans from endpoint', res.data);
            return res.data;
        });
    },
    getPlan(id) {
        return fetchWithAuth(`/api/plans/${id}`).then((res) => {
            console.log('plans from endpoint', res.data);
            return res.data;
        });
    },
    createPlan(data) {
        return fetchWithAuth('/api/plans', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },
    updatePlan(id, data) {
        console.log('update plan data in api call', data);
        const { featureInput, id: _id, createdAt, updatedAt, ...rest } = data;
        return fetchWithAuth(`/api/plans/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rest),
        });
    },
    deletePlan(id) {
        return fetchWithAuth(`/api/plans/${id}`, {
            method: 'DELETE',
        });
    },
    // job assignment
    fetchAssignments(filters) {
        // priority: jobId > companyId > workerId > all
        if (filters?.jobId) {
            return fetchWithAuth(`/api/jobs/assignments/job/${filters.jobId}`);
        }
        else if (filters?.companyId) {
            return fetchWithAuth(`/api/jobs/assigned/company/${filters.companyId}`);
        }
        else if (filters?.workerId) {
            return fetchWithAuth(`/api/jobs/assigned/worker/${filters.workerId}`);
        }
        else {
            // default: all assignments
            const query = buildQueryString(filters);
            const data = fetchWithAuth(`/api/jobs/assignments${query}`);
            // console.log('data from the get job assignment', data);
            return data;
        }
    },
};
