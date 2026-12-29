import React from 'react';

// Base shimmer effect using CSS animation (already defined in index.css)
const Shimmer = ({ className = "", children }) => (
    <div className={`animate-pulse ${className}`}>
        {children}
    </div>
);

export const TableSkeleton = ({ columns = 5, rows = 5 }) => {
    return (
        <div className="card overflow-hidden">
            <Shimmer>
                <div className="overflow-x-auto">
                    <table className="table w-full">
                        <thead>
                            <tr>
                                {[...Array(columns)].map((_, i) => (
                                    <th key={i} className="py-4 px-4">
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full max-w-[120px]"></div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {[...Array(rows)].map((_, i) => (
                                <tr key={i}>
                                    {[...Array(columns)].map((_, j) => (
                                        <td key={j} className="py-4 px-4">
                                            <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-full"></div>
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Shimmer>
        </div>
    );
};

export const CardSkeleton = ({ count = 3 }) => {
    return (
        <div className="grid grid-cols-1 gap-4">
            {[...Array(count)].map((_, i) => (
                <Shimmer key={i}>
                    <div className="card p-4 sm:p-6 space-y-3">
                        <div className="flex justify-between items-start">
                            <div className="space-y-2 flex-1">
                                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-2/3 max-w-[200px]"></div>
                                <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/2 max-w-[150px]"></div>
                            </div>
                            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16"></div>
                        </div>
                        <div className="pt-3 border-t border-gray-100 dark:border-gray-700 space-y-2">
                            <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-full"></div>
                            <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-3/4"></div>
                        </div>
                    </div>
                </Shimmer>
            ))}
        </div>
    );
};

// Dashboard Stats Skeleton
export const StatCardSkeleton = ({ count = 4 }) => {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[...Array(count)].map((_, i) => (
                <Shimmer key={i}>
                    <div className="card p-4 sm:p-6 space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                            <div className="flex-1 space-y-2">
                                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-20"></div>
                                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                            </div>
                        </div>
                    </div>
                </Shimmer>
            ))}
        </div>
    );
};

// List Skeleton (for payments, loans list)
export const ListSkeleton = ({ rows = 5 }) => {
    return (
        <div className="card divide-y divide-gray-200 dark:divide-gray-700">
            {[...Array(rows)].map((_, i) => (
                <Shimmer key={i}>
                    <div className="p-4 flex items-center justify-between">
                        <div className="flex-1 space-y-2">
                            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                            <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/2"></div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full w-20"></div>
                            <div className="h-8 w-8 bg-gray-100 dark:bg-gray-800 rounded"></div>
                        </div>
                    </div>
                </Shimmer>
            ))}
        </div>
    );
};

// Form Skeleton
export const FormSkeleton = () => {
    return (
        <Shimmer>
            <div className="card p-6 space-y-6">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                        <div className="h-10 bg-gray-100 dark:bg-gray-800 rounded w-full"></div>
                    </div>
                ))}
                <div className="flex justify-end gap-3 pt-4">
                    <div className="h-10 bg-gray-100 dark:bg-gray-800 rounded w-24"></div>
                    <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                </div>
            </div>
        </Shimmer>
    );
};

// Customer Profile Skeleton matching CustomerDetails layout
export const CustomerProfileSkeleton = () => {
    return (
        <div className="space-y-6">
            <Shimmer>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-full bg-[#E8F0FE] dark:bg-gray-800" />
                        <div className="space-y-2">
                            <div className="h-7 bg-[#E8F0FE] dark:bg-gray-700 rounded-lg w-48" />
                            <div className="h-3.5 bg-[#F1F5FB] dark:bg-gray-800 rounded w-56" />
                        </div>
                    </div>
                    <div className="h-10 bg-[#E8F0FE] dark:bg-gray-700 rounded-xl w-32" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="card p-6 space-y-4">
                        <div className="h-5 bg-[#E8F0FE] dark:bg-gray-700 rounded w-36" />
                        <div className="space-y-3 pt-2">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-4 bg-[#F1F5FB] dark:bg-gray-800 rounded w-full" />
                            ))}
                        </div>
                    </div>
                    <div className="lg:col-span-2 card p-6 space-y-4">
                        <div className="h-5 bg-[#E8F0FE] dark:bg-gray-700 rounded w-40" />
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-12 bg-[#F1F5FB] dark:bg-gray-800 rounded-xl w-full" />
                        ))}
                    </div>
                </div>
            </Shimmer>
        </div>
    );
};

// Loan Details Skeleton matching LoanDetails header + summary + schedule layout
export const LoanDetailsSkeleton = () => {
    return (
        <div className="space-y-6">
            <Shimmer>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-full bg-[#E8F0FE] dark:bg-gray-800" />
                        <div className="space-y-2">
                            <div className="h-7 bg-[#E8F0FE] dark:bg-gray-700 rounded-lg w-52" />
                            <div className="h-3.5 bg-[#F1F5FB] dark:bg-gray-800 rounded w-40" />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="h-10 bg-[#E8F0FE] dark:bg-gray-700 rounded-xl w-32" />
                        <div className="h-10 bg-[#F1F5FB] dark:bg-gray-800 rounded-xl w-28" />
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="card p-5 space-y-2.5">
                            <div className="h-3.5 bg-[#F1F5FB] dark:bg-gray-800 rounded w-24" />
                            <div className="h-7 bg-[#E8F0FE] dark:bg-gray-700 rounded w-28" />
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 card p-6 space-y-3">
                        <div className="h-5 bg-[#E8F0FE] dark:bg-gray-700 rounded w-44 mb-2" />
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-11 bg-[#F1F5FB] dark:bg-gray-800 rounded-lg w-full" />
                        ))}
                    </div>
                    <div className="card p-6 space-y-3">
                        <div className="h-5 bg-[#E8F0FE] dark:bg-gray-700 rounded w-36 mb-2" />
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-12 bg-[#F1F5FB] dark:bg-gray-800 rounded-lg w-full" />
                        ))}
                    </div>
                </div>
            </Shimmer>
        </div>
    );
};

// Dashboard Skeleton matching Dashboard KPI + Chart + Recent Activity layout
export const DashboardSkeleton = () => {
    return (
        <div className="w-full max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
            <Shimmer>
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1 mb-5">
                    <div className="space-y-2">
                        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-lg w-56"></div>
                        <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-72"></div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="hidden md:block h-9 w-56 bg-gray-100 dark:bg-gray-800 rounded-full"></div>
                        <div className="w-9 h-9 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                        <div className="w-9 h-9 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                    </div>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-5">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="card p-4 sm:p-6 space-y-3">
                            <div className="h-3.5 bg-gray-100 dark:bg-gray-800 rounded w-24"></div>
                            <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                            <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-20"></div>
                        </div>
                    ))}
                </div>

                {/* Main 2-column grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
                    <div className="lg:col-span-7 card p-5 sm:p-6 space-y-4">
                        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
                        <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-xl w-full"></div>
                    </div>
                    <div className="lg:col-span-5 card p-5 sm:p-6 space-y-4">
                        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-36"></div>
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-14 bg-gray-100 dark:bg-gray-800 rounded-xl w-full"></div>
                        ))}
                    </div>
                </div>
            </Shimmer>
        </div>
    );
};
