
import React from 'react';
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { ToastProvider } from './components/ToastContext';
import AdminLayout from './components/AdminLayout';
import EmployeeLayout from './components/EmployeeLayout';
import ProtectedRoute from './routes/ProtectedRoute';

import Login from './pages/Login';
import Home from './pages/Home';
import Settings from './pages/Settings';
import ChangePassword from './pages/ChangePassword';

import Dashboard from './pages/admin/Dashboard';
import EmployeeList from './pages/admin/EmployeeList';
import DepartmentList from './pages/admin/DepartmentList';
import ContractList from './pages/admin/ContractList';
import SalaryHistory from './pages/admin/SalaryHistory';
import DocumentList from './pages/admin/DocumentList';

import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import Profile from './pages/employee/Profile';
import MyDocuments from './pages/employee/MyDocuments';
import MyContracts from './pages/employee/MyContracts';
import MySalaryHistory from './pages/employee/MySalaryHistory';

function App() {
    return (
        <ToastProvider>
            <BrowserRouter>
                <Routes>

                    <Route path="/" element={<Home />} />

                    <Route path="/login" element={<Login />} />

                    <Route
                        path="/change-password"
                        element={
                            <ProtectedRoute
                                allowedRoles={['ROLE_EMPLOYEE']}
                                allowPasswordChange
                            >
                                <ChangePassword />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                                <AdminLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<Navigate to="dashboard" replace />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="employees" element={<EmployeeList />} />
                        <Route path="departments" element={<DepartmentList />} />
                        <Route path="contracts" element={<ContractList />} />
                        <Route path="salaries" element={<SalaryHistory />} />
                        <Route path="documents" element={<DocumentList />} />
                        <Route path="settings" element={<Settings />} />
                    </Route>

                    <Route
                        path="/employee"
                        element={
                            <ProtectedRoute allowedRoles={['ROLE_EMPLOYEE']}>
                                <EmployeeLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route index element={<Navigate to="dashboard" replace />} />
                        <Route path="dashboard" element={<EmployeeDashboard />} />
                        <Route path="profile" element={<Profile />} />
                        <Route path="documents" element={<MyDocuments />} />
                        <Route path="contracts" element={<MyContracts />} />
                        <Route path="salaries" element={<MySalaryHistory />} />
                        <Route path="settings" element={<Settings />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />

                </Routes>
            </BrowserRouter>
        </ToastProvider>
    );
}

export default App;
