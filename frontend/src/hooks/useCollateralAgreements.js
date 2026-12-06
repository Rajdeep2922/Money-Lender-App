import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collateralAgreementAPI } from '../services/api';

export const collateralAgreementKeys = {
    all: ['collateral-agreements'],
    lists: () => [...collateralAgreementKeys.all, 'list'],
    list: (filters) => [...collateralAgreementKeys.lists(), filters],
    details: () => [...collateralAgreementKeys.all, 'detail'],
    detail: (id) => [...collateralAgreementKeys.details(), id],
};

export const useCollateralAgreements = (params = {}, options = {}) => {
    return useQuery({
        queryKey: collateralAgreementKeys.list(params),
        queryFn: async () => {
            const response = await collateralAgreementAPI.list(params);
            return response.data?.data || [];
        },
        ...options,
    });
};

export const useCollateralAgreement = (id) => {
    return useQuery({
        queryKey: collateralAgreementKeys.detail(id),
        queryFn: async () => {
            const response = await collateralAgreementAPI.get(id);
            return response.data?.data;
        },
        enabled: !!id,
    });
};

export const useCreateCollateralAgreement = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            const response = await collateralAgreementAPI.create(data);
            return response.data;
        },
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: collateralAgreementKeys.lists() });
            if (variables?.loanId) {
                queryClient.invalidateQueries({
                    queryKey: collateralAgreementKeys.list({ loanId: variables.loanId }),
                });
            }
        },
    });
};

export const useUpdateCollateralAgreement = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await collateralAgreementAPI.update(id, data);
            return response.data;
        },
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: collateralAgreementKeys.lists() });
            if (variables?.id) {
                queryClient.invalidateQueries({
                    queryKey: collateralAgreementKeys.detail(variables.id),
                });
            }
        },
    });
};

export const useDownloadCollateralAgreementPDF = () => {
    return useMutation({
        mutationFn: async ({ id, agreementNumber }) => {
            const response = await collateralAgreementAPI.getPdf(id, false);
            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Collateral-Agreement-${agreementNumber || id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        },
    });
};
