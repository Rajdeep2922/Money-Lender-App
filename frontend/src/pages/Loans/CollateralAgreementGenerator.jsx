import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    FiArrowLeft,
    FiCheck,
    FiDownload,
    FiEdit2,
    FiFileText,
    FiPlus,
    FiPrinter,
    FiSearch,
    FiShield,
    FiTrash2,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useLoan, useLoans } from '../../hooks/useLoans';
import { useLender } from '../../hooks/useLender';
import {
    useCollateralAgreement,
    useCreateCollateralAgreement,
    useUpdateCollateralAgreement,
    useDownloadCollateralAgreementPDF,
} from '../../hooks/useCollateralAgreements';
import { collateralAgreementAPI } from '../../services/api';
import { PageHeaderReveal, RevealBlock } from '../../components/common/PageReveal';
import { PageLoader } from '../../components/common/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatters';

const CATEGORY_OPTIONS = [
    { value: 'technological', label: 'Technological Items' },
    { value: 'gold_jewellery', label: 'Gold / Jewellery' },
    { value: 'vehicles', label: 'Vehicles' },
    { value: 'property_documents', label: 'Property / Property Documents' },
    { value: 'machinery_equipment', label: 'Machinery / Equipment' },
    { value: 'other', label: 'Other Collateral' },
];

const TECH_DEVICE_OPTIONS = [
    { value: 'laptop', label: 'Laptop' },
    { value: 'desktop', label: 'Desktop' },
    { value: 'mobile_phone', label: 'Mobile Phone' },
    { value: 'tablet', label: 'Tablet' },
    { value: 'television', label: 'Television' },
    { value: 'camera', label: 'Camera' },
    { value: 'other_technological', label: 'Other Technological Device' },
];

const CATEGORY_LABEL_MAP = Object.fromEntries(CATEGORY_OPTIONS.map((c) => [c.value, c.label]));
const TECH_DEVICE_LABEL_MAP = Object.fromEntries(TECH_DEVICE_OPTIONS.map((d) => [d.value, d.label]));

function formatAddress(addr) {
    if (!addr) return 'N/A';
    if (typeof addr === 'string') return addr || 'N/A';
    const parts = [addr.street, addr.city, addr.state, addr.pincode || addr.zipCode].filter(Boolean);
    return parts.length ? parts.join(', ') : 'N/A';
}

function getTodayInputDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

const CollateralAgreementGenerator = () => {
    const navigate = useNavigate();
    const { id: routeParamId } = useParams();
    const [searchParams] = useSearchParams();
    const isSavedAgreementView = window.location.pathname.startsWith('/collateral-agreements/') &&
        routeParamId &&
        routeParamId !== 'new';

    const preselectedLoanId = isSavedAgreementView
        ? ''
        : routeParamId || searchParams.get('loanId') || '';

    const { data: savedData, isLoading: loadingSaved } = useCollateralAgreement(
        isSavedAgreementView ? routeParamId : null
    );
    const { data: lender } = useLender();
    const { data: loansListData, isLoading: loadingLoans } = useLoans({ limit: 100 });
    const createAgreement = useCreateCollateralAgreement();
    const updateAgreement = useUpdateCollateralAgreement();
    const downloadPdf = useDownloadCollateralAgreementPDF();

    // Wizard state
    const [step, setStep] = useState(preselectedLoanId ? 2 : 1);
    const [selectedLoanId, setSelectedLoanId] = useState(preselectedLoanId);
    const [loanSearch, setLoanSearch] = useState('');
    const [agreementDate, setAgreementDate] = useState(getTodayInputDate());
    const [placeOfAgreement, setPlaceOfAgreement] = useState(lender?.address?.city || '');

    // Collateral items builder state
    const [items, setItems] = useState([]);
    const [editingIndex, setEditingIndex] = useState(null);
    const [draftCategory, setDraftCategory] = useState('technological');
    const [draftDeviceType, setDraftDeviceType] = useState('laptop');
    const [draftItemTitle, setDraftItemTitle] = useState('');
    const [draftDescription, setDraftDescription] = useState('');
    const [draftEstimatedValue, setDraftEstimatedValue] = useState('');

    // Generated / Preview / Edit state
    const [createdAgreement, setCreatedAgreement] = useState(null);
    const [isEditingExisting, setIsEditingExisting] = useState(false);
    const [pdfRefreshNonce, setPdfRefreshNonce] = useState(0);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState('');
    const [loadingPdfPreview, setLoadingPdfPreview] = useState(false);
    const idempotencyKeyRef = useRef(
        `ca_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    );
    const iframeRef = useRef(null);

    // Sync default place from lender city once loaded if still blank
    useEffect(() => {
        if (!placeOfAgreement && lender?.address?.city) {
            setPlaceOfAgreement(lender.address.city);
        }
    }, [lender?.address?.city]); // eslint-disable-line react-hooks/exhaustive-deps

    // Sync preselected loanId
    useEffect(() => {
        if (preselectedLoanId && !selectedLoanId) {
            setSelectedLoanId(preselectedLoanId);
        }
    }, [preselectedLoanId, selectedLoanId]);

    const { data: selectedLoanDetail } = useLoan(selectedLoanId || null);

    const activeAgreement = isSavedAgreementView ? savedData?.agreement : createdAgreement;
    const activeLoan = isSavedAgreementView
        ? savedData?.agreement?.loanId
        : selectedLoanDetail;
    const activeCustomer = isSavedAgreementView
        ? savedData?.agreement?.customerId
        : selectedLoanDetail?.customerId;
    const activeLender = isSavedAgreementView && savedData?.lender ? savedData.lender : lender;

    // Fetch inline PDF Blob URL whenever an agreement is created or opened
    useEffect(() => {
        const agreementId = activeAgreement?._id;
        if (!agreementId) return undefined;

        let objectUrl = '';
        let cancelled = false;
        setLoadingPdfPreview(true);

        collateralAgreementAPI
            .getPdf(agreementId, true)
            .then((res) => {
                if (cancelled) return;
                objectUrl = window.URL.createObjectURL(
                    new Blob([res.data], { type: 'application/pdf' })
                );
                setPdfPreviewUrl(objectUrl);
            })
            .catch((err) => {
                if (!cancelled) {
                    toast.error(err?.message || 'Failed to load PDF preview');
                }
            })
            .finally(() => {
                if (!cancelled) setLoadingPdfPreview(false);
            });

        return () => {
            cancelled = true;
            if (objectUrl) window.URL.revokeObjectURL(objectUrl);
        };
    }, [activeAgreement?._id, pdfRefreshNonce]);

    const loans = useMemo(() => loansListData?.loans || [], [loansListData]);

    const filteredLoans = useMemo(() => {
        const q = loanSearch.trim().toLowerCase();
        if (!q) return loans;
        return loans.filter((l) => {
            const fullName = `${l.customerId?.firstName || ''} ${l.customerId?.lastName || ''}`.toLowerCase();
            return (
                (l.loanNumber || '').toLowerCase().includes(q) ||
                fullName.includes(q) ||
                (l.customerId?.phone || '').toLowerCase().includes(q)
            );
        });
    }, [loans, loanSearch]);

    const resetDraftItem = () => {
        setEditingIndex(null);
        setDraftCategory('technological');
        setDraftDeviceType('laptop');
        setDraftItemTitle('');
        setDraftDescription('');
        setDraftEstimatedValue('');
    };

    const handleAddOrUpdateItem = () => {
        if (draftCategory === 'technological') {
            const nextItem = {
                category: 'technological',
                deviceType: draftDeviceType,
                itemTitle: '',
                description: '',
                estimatedValue: null,
            };
            if (editingIndex !== null) {
                setItems((prev) => prev.map((it, i) => (i === editingIndex ? nextItem : it)));
                toast.success('Collateral item updated');
            } else {
                setItems((prev) => [...prev, nextItem]);
                toast.success('Technological collateral item added');
            }
            resetDraftItem();
            return;
        }

        const parsedVal =
            draftEstimatedValue !== '' && draftEstimatedValue !== null
                ? Number(draftEstimatedValue)
                : null;

        if (parsedVal !== null && (Number.isNaN(parsedVal) || parsedVal < 0)) {
            toast.error('Please enter a valid non-negative estimated value');
            return;
        }

        const nextItem = {
            category: draftCategory,
            deviceType: null,
            itemTitle: draftItemTitle.trim(),
            description: draftDescription.trim(),
            estimatedValue: parsedVal,
        };

        if (editingIndex !== null) {
            setItems((prev) => prev.map((it, i) => (i === editingIndex ? nextItem : it)));
            toast.success('Collateral item updated');
        } else {
            setItems((prev) => [...prev, nextItem]);
            toast.success('Collateral item added');
        }
        resetDraftItem();
    };

    const handleEditItem = (index) => {
        const target = items[index];
        setEditingIndex(index);
        setDraftCategory(target.category);
        setDraftDeviceType(target.deviceType || 'laptop');
        setDraftItemTitle(target.itemTitle || '');
        setDraftDescription(target.description || '');
        setDraftEstimatedValue(
            target.estimatedValue !== null && target.estimatedValue !== undefined
                ? String(target.estimatedValue)
                : ''
        );
    };

    const handleRemoveItem = (index) => {
        setItems((prev) => prev.filter((_, i) => i !== index));
        if (editingIndex === index) resetDraftItem();
    };

    const handleGenerate = async () => {
        if (!selectedLoanId) {
            toast.error('Please select a loan');
            setStep(1);
            return;
        }
        if (!placeOfAgreement.trim()) {
            toast.error('Please enter the place of agreement');
            setStep(2);
            return;
        }
        if (items.length === 0) {
            toast.error('Please add at least one collateral item');
            setStep(3);
            return;
        }

        try {
            if (isEditingExisting && activeAgreement?._id) {
                const res = await updateAgreement.mutateAsync({
                    id: activeAgreement._id,
                    data: {
                        agreementDate,
                        placeOfAgreement: placeOfAgreement.trim(),
                        collateralItems: items,
                    },
                });
                setCreatedAgreement(res.data);
                setIsEditingExisting(false);
                setPdfRefreshNonce((n) => n + 1);
                toast.success(`Agreement ${res.data?.agreementNumber || ''} updated`);
            } else {
                const res = await createAgreement.mutateAsync({
                    loanId: selectedLoanId,
                    agreementDate,
                    placeOfAgreement: placeOfAgreement.trim(),
                    collateralItems: items,
                    idempotencyKey: idempotencyKeyRef.current,
                });
                setCreatedAgreement(res.data);
                toast.success(`Agreement ${res.data?.agreementNumber || ''} generated`);
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || err.message || 'Failed to save collateral agreement');
        }
    };

    const handleStartEdit = () => {
        if (!activeAgreement) return;
        const loanObjId = activeAgreement.loanId?._id || activeAgreement.loanId || '';
        setSelectedLoanId(loanObjId);
        if (activeAgreement.agreementDate) {
            const d = new Date(activeAgreement.agreementDate);
            if (!Number.isNaN(d.getTime())) {
                setAgreementDate(d.toISOString().slice(0, 10));
            }
        }
        setPlaceOfAgreement(activeAgreement.placeOfAgreement || '');
        setItems(
            (activeAgreement.collateralItems || []).map((it) => ({
                category: it.category,
                deviceType: it.deviceType || null,
                itemTitle: it.itemTitle || '',
                description: it.description || '',
                estimatedValue:
                    it.estimatedValue !== undefined && it.estimatedValue !== null
                        ? it.estimatedValue
                        : null,
            }))
        );
        resetDraftItem();
        setIsEditingExisting(true);
        setStep(2);
    };

    const handlePrint = () => {
        if (iframeRef.current?.contentWindow) {
            iframeRef.current.contentWindow.focus();
            iframeRef.current.contentWindow.print();
        } else if (pdfPreviewUrl) {
            const win = window.open(pdfPreviewUrl, '_blank');
            if (win) win.print();
        }
    };

    if (isSavedAgreementView && loadingSaved) {
        return <PageLoader />;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // SAVED / GENERATED PDF PREVIEW + PRINT + DOWNLOAD + EDIT SCREEN
    // ─────────────────────────────────────────────────────────────────────────
    if (activeAgreement && !isEditingExisting) {
        return (
            <div className="max-w-6xl mx-auto space-y-6 pb-12">
                <PageHeaderReveal className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            to={activeLoan?._id ? `/loans/${activeLoan._id}` : '/loans'}
                            className="p-2 rounded-xl border border-hairline-light bg-white hover:bg-gray-50 text-gray-700 transition-colors"
                            aria-label="Back to Loan"
                        >
                            <FiArrowLeft className="w-4 h-4" />
                        </Link>
                        <div>
                            <div className="flex items-center gap-2.5 flex-wrap">
                                <h1 className="text-xl sm:text-2xl font-bold text-[#0c0d12] tracking-tight">
                                    Collateral Security Loan Agreement
                                </h1>
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#0c0d12] text-white">
                                    {activeAgreement.agreementNumber}
                                </span>
                            </div>
                            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                Loan {activeLoan?.loanNumber} • {formatDate(activeAgreement.agreementDate)} • {activeAgreement.placeOfAgreement}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <button
                            type="button"
                            onClick={handleStartEdit}
                            className="btn btn-secondary rounded-xl px-4 py-2 text-xs font-semibold gap-2 border border-hairline-light shadow-2xs"
                        >
                            <FiEdit2 className="w-4 h-4" />
                            Edit Agreement
                        </button>
                        <button
                            type="button"
                            onClick={handlePrint}
                            disabled={!pdfPreviewUrl}
                            className="btn btn-secondary rounded-xl px-4 py-2 text-xs font-semibold gap-2 border border-hairline-light shadow-2xs"
                        >
                            <FiPrinter className="w-4 h-4" />
                            Print PDF
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                downloadPdf.mutate({
                                    id: activeAgreement._id,
                                    agreementNumber: activeAgreement.agreementNumber,
                                })
                            }
                            disabled={downloadPdf.isPending}
                            className="btn btn-primary rounded-xl px-4 py-2 text-xs font-semibold gap-2 shadow-sm"
                        >
                            <FiDownload className="w-4 h-4" />
                            {downloadPdf.isPending ? 'Downloading...' : 'Download PDF'}
                        </button>
                    </div>
                </PageHeaderReveal>

                <RevealBlock index={0} className="bg-white border border-hairline-light rounded-2xl overflow-hidden shadow-sm">
                    <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                            <FiFileText className="w-4 h-4 text-primary" />
                            <span>Printable Agreement Preview</span>
                        </div>
                        <span className="text-[11px] text-gray-500">
                            Technological collateral fields &amp; signature lines are intentionally blank for manual completion.
                        </span>
                    </div>

                    {loadingPdfPreview ? (
                        <div className="h-[680px] flex items-center justify-center text-sm text-gray-500">
                            Generating PDF preview...
                        </div>
                    ) : pdfPreviewUrl ? (
                        <iframe
                            ref={iframeRef}
                            src={pdfPreviewUrl}
                            title={`Collateral Agreement ${activeAgreement.agreementNumber}`}
                            className="w-full h-[740px] border-0 bg-gray-100"
                        />
                    ) : (
                        <div className="h-[360px] flex flex-col items-center justify-center text-sm text-gray-500 gap-3">
                            <p>Preview unavailable in this browser.</p>
                            <button
                                type="button"
                                onClick={() =>
                                    downloadPdf.mutate({
                                        id: activeAgreement._id,
                                        agreementNumber: activeAgreement.agreementNumber,
                                    })
                                }
                                className="btn btn-primary btn-sm rounded-xl"
                            >
                                Download PDF Instead
                            </button>
                        </div>
                    )}
                </RevealBlock>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // MULTI-STEP WIZARD VIEW
    // ─────────────────────────────────────────────────────────────────────────
    const stepsList = [
        { num: 1, title: 'Select Loan' },
        { num: 2, title: 'Agreement Details' },
        { num: 3, title: 'Collateral Items' },
        { num: 4, title: 'Review & Generate' },
    ];

    const dueDateDisplay =
        activeLoan?.endDate ||
        (activeLoan?.startDate && activeLoan?.loanDurationMonths
            ? new Date(
                  new Date(activeLoan.startDate).setMonth(
                      new Date(activeLoan.startDate).getMonth() + Number(activeLoan.loanDurationMonths)
                  )
              )
            : null);

    return (
        <div className="max-w-5xl mx-auto space-y-6 pb-12">
            <PageHeaderReveal className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Link
                        to={selectedLoanId ? `/loans/${selectedLoanId}` : '/loans'}
                        className="p-2 rounded-xl border border-hairline-light bg-white hover:bg-gray-50 text-gray-700 transition-colors"
                        aria-label="Back"
                    >
                        <FiArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold text-[#0c0d12] tracking-tight">
                            Generate Collateral Agreement
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                            Create a printable Collateral Security Loan Agreement for an existing loan.
                        </p>
                    </div>
                </div>
            </PageHeaderReveal>

            {/* Stepper */}
            <RevealBlock index={0} className="bg-white border border-hairline-light rounded-2xl p-4 shadow-2xs">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {stepsList.map((s) => {
                        const active = step === s.num;
                        const completed = step > s.num;
                        return (
                            <button
                                key={s.num}
                                type="button"
                                onClick={() => {
                                    if (s.num === 1 || selectedLoanId) setStep(s.num);
                                }}
                                className={`flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                                    active
                                        ? 'bg-[#0c0d12] text-white'
                                        : completed
                                        ? 'bg-[#edf4fc] text-[#0c0d12]'
                                        : 'bg-gray-50 text-gray-500'
                                }`}
                            >
                                <span
                                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                                        active
                                            ? 'bg-white text-[#0c0d12]'
                                            : completed
                                            ? 'bg-emerald-500 text-white'
                                            : 'bg-gray-200 text-gray-600'
                                    }`}
                                >
                                    {completed ? <FiCheck className="w-3.5 h-3.5" /> : s.num}
                                </span>
                                <span className="text-xs font-semibold truncate">{s.title}</span>
                            </button>
                        );
                    })}
                </div>
            </RevealBlock>

            {/* STEP 1: SELECT EXISTING LOAN */}
            {step === 1 && (
                <RevealBlock index={1} className="bg-white border border-hairline-light rounded-2xl p-6 space-y-5 shadow-xs">
                    <div>
                        <h2 className="text-base font-bold text-[#0c0d12]">Step 1: Select Existing Loan</h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Borrower, lender, and loan terms are automatically fetched from saved records.
                        </p>
                    </div>

                    <div className="relative">
                        <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={loanSearch}
                            onChange={(e) => setLoanSearch(e.target.value)}
                            placeholder="Search by loan number, borrower name, or phone..."
                            className="input pl-10 w-full rounded-xl text-sm"
                        />
                    </div>

                    {loadingLoans ? (
                        <p className="text-xs text-gray-500 py-4">Loading loans...</p>
                    ) : (
                        <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 border border-gray-200 rounded-xl">
                            {filteredLoans.length === 0 ? (
                                <p className="p-6 text-center text-xs text-gray-500">No matching loans found.</p>
                            ) : (
                                filteredLoans.map((l) => {
                                    const selected = selectedLoanId === l._id;
                                    const borrowerName = `${l.customerId?.firstName || ''} ${l.customerId?.lastName || ''}`.trim();
                                    return (
                                        <button
                                            key={l._id}
                                            type="button"
                                            onClick={() => setSelectedLoanId(l._id)}
                                            className={`w-full px-4 py-3 flex items-center justify-between text-left transition-colors cursor-pointer ${
                                                selected ? 'bg-[#edf4fc]' : 'hover:bg-gray-50'
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-xs font-bold text-[#0c0d12]">
                                                        {l.loanNumber}
                                                    </span>
                                                    <span className="text-xs font-medium text-gray-700">
                                                        {borrowerName}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-gray-500 mt-0.5">
                                                    {l.customerId?.phone} • {formatCurrency(l.principal)} • {l.loanDurationMonths} months
                                                </p>
                                            </div>
                                            <span
                                                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                                    selected
                                                        ? 'bg-[#0c0d12] text-white'
                                                        : 'bg-gray-100 text-gray-600'
                                                }`}
                                            >
                                                {selected ? 'Selected' : 'Select'}
                                            </span>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    )}

                    <div className="flex justify-end">
                        <button
                            type="button"
                            disabled={!selectedLoanId}
                            onClick={() => setStep(2)}
                            className="btn btn-primary rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50"
                        >
                            Continue to Agreement Details
                        </button>
                    </div>
                </RevealBlock>
            )}

            {/* AUTO-FETCHED LOAN, BORROWER & LENDER SUMMARY (Shown Steps 2-4) */}
            {step >= 2 && activeLoan && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white border border-hairline-light rounded-2xl p-4 shadow-2xs">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Lender</p>
                        <p className="text-sm font-bold text-[#0c0d12]">{activeLender?.businessName || 'Money Lender'}</p>
                        <p className="text-xs text-gray-600 mt-1">{activeLender?.phone || 'N/A'}</p>
                        <p className="text-xs text-gray-600">{activeLender?.email || 'N/A'}</p>
                    </div>

                    <div className="bg-white border border-hairline-light rounded-2xl p-4 shadow-2xs">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Borrower</p>
                        <p className="text-sm font-bold text-[#0c0d12]">
                            {activeCustomer?.firstName} {activeCustomer?.lastName}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">{activeCustomer?.phone || 'N/A'}</p>
                        <p className="text-xs text-gray-600">{activeCustomer?.email || 'N/A'}</p>
                        <p className="text-[11px] text-gray-500 mt-1">{formatAddress(activeCustomer?.address)}</p>
                    </div>

                    <div className="bg-white border border-hairline-light rounded-2xl p-4 shadow-2xs">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                            Loan ({activeLoan.loanNumber})
                        </p>
                        <div className="grid grid-cols-2 gap-y-1 text-xs">
                            <span className="text-gray-500">Principal:</span>
                            <span className="font-semibold text-right">{formatCurrency(activeLoan.principal)}</span>
                            <span className="text-gray-500">Rate:</span>
                            <span className="font-semibold text-right">
                                {activeLoan.monthlyInterestRate}%/mo ({activeLoan.interestType})
                            </span>
                            <span className="text-gray-500">EMI / Tenure:</span>
                            <span className="font-semibold text-right">
                                {formatCurrency(activeLoan.monthlyEMI)} × {activeLoan.loanDurationMonths}m
                            </span>
                            <span className="text-gray-500">Total Payable:</span>
                            <span className="font-semibold text-right">{formatCurrency(activeLoan.totalAmountPayable)}</span>
                            <span className="text-gray-500">Start / Due:</span>
                            <span className="font-semibold text-right">
                                {formatDate(activeLoan.startDate)} → {formatDate(dueDateDisplay)}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 2: AGREEMENT DETAILS */}
            {step === 2 && (
                <RevealBlock index={1} className="bg-white border border-hairline-light rounded-2xl p-6 space-y-5 shadow-xs">
                    <div>
                        <h2 className="text-base font-bold text-[#0c0d12]">Step 2: Agreement Details</h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            A unique Agreement Number (e.g. CA-2026-0001) will be generated automatically.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                Agreement Date
                            </label>
                            <input
                                type="date"
                                value={agreementDate}
                                onChange={(e) => setAgreementDate(e.target.value)}
                                className="input w-full rounded-xl text-sm"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                Place of Agreement *
                            </label>
                            <input
                                type="text"
                                value={placeOfAgreement}
                                onChange={(e) => setPlaceOfAgreement(e.target.value)}
                                placeholder="e.g. Mumbai, Maharashtra"
                                className="input w-full rounded-xl text-sm"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex justify-between pt-2">
                        {isEditingExisting ? (
                            <button
                                type="button"
                                onClick={() => setIsEditingExisting(false)}
                                className="btn btn-secondary rounded-xl px-4 py-2.5 text-xs font-semibold"
                            >
                                Cancel Edit
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="btn btn-secondary rounded-xl px-4 py-2.5 text-xs font-semibold"
                            >
                                Change Loan
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                if (!placeOfAgreement.trim()) {
                                    toast.error('Please enter the place of agreement');
                                    return;
                                }
                                setStep(3);
                            }}
                            className="btn btn-primary rounded-xl px-5 py-2.5 text-xs font-semibold"
                        >
                            Continue to Collateral Items
                        </button>
                    </div>
                </RevealBlock>
            )}

            {/* STEP 3: COLLATERAL ITEMS */}
            {step === 3 && (
                <RevealBlock index={1} className="bg-white border border-hairline-light rounded-2xl p-6 space-y-6 shadow-xs">
                    <div>
                        <h2 className="text-base font-bold text-[#0c0d12]">Step 3: Collateral Categories &amp; Items</h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Add one or more collateral assets to this single agreement.
                        </p>
                    </div>

                    {/* Item Form */}
                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                    Collateral Category
                                </label>
                                <select
                                    value={draftCategory}
                                    onChange={(e) => setDraftCategory(e.target.value)}
                                    className="input w-full rounded-xl text-sm bg-white"
                                >
                                    {CATEGORY_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {draftCategory === 'technological' && (
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                        Technological Device Type
                                    </label>
                                    <select
                                        value={draftDeviceType}
                                        onChange={(e) => setDraftDeviceType(e.target.value)}
                                        className="input w-full rounded-xl text-sm bg-white"
                                    >
                                        {TECH_DEVICE_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        {draftCategory === 'technological' ? (
                            <div className="p-3.5 rounded-xl bg-[#edf4fc] border border-blue-200/70 flex items-start gap-2.5 text-xs text-slate-700">
                                <FiShield className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold text-[#0c0d12]">
                                        Handwritten Blank Template Notice
                                    </p>
                                    <p className="mt-0.5">
                                        For every technological collateral item, the PDF renders{' '}
                                        <strong>TECHNOLOGICAL ITEM HELD AS COLLATERAL</strong> with{' '}
                                        <strong>Brand / Model</strong>, <strong>Serial No.</strong>,{' '}
                                        <strong>Specifications</strong>, <strong>Condition / Accessories</strong>, and{' '}
                                        <strong>Estimated Collateral Value</strong> left completely blank for manual completion after printing.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                        Asset / Item Title (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={draftItemTitle}
                                        onChange={(e) => setDraftItemTitle(e.target.value)}
                                        placeholder="e.g. 22K Gold Chain or Registration Doc"
                                        className="input w-full rounded-xl text-sm bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                        Estimated Value (Rs., Optional)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={draftEstimatedValue}
                                        onChange={(e) => setDraftEstimatedValue(e.target.value)}
                                        placeholder="Leave blank if to be filled manually"
                                        className="input w-full rounded-xl text-sm bg-white"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                        Identifying Particulars / Description (Optional)
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={draftDescription}
                                        onChange={(e) => setDraftDescription(e.target.value)}
                                        placeholder="Weight, purity, registration number, document ref, or leave blank..."
                                        className="input w-full rounded-xl text-sm bg-white py-2"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleAddOrUpdateItem}
                                className="btn btn-primary rounded-xl px-4 py-2 text-xs font-semibold gap-1.5"
                            >
                                <FiPlus className="w-3.5 h-3.5" />
                                {editingIndex !== null ? 'Update Collateral Item' : 'Add Collateral Item'}
                            </button>
                            {editingIndex !== null && (
                                <button
                                    type="button"
                                    onClick={resetDraftItem}
                                    className="btn btn-secondary rounded-xl px-3 py-2 text-xs font-semibold"
                                >
                                    Cancel Edit
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Added Items List */}
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                Added Collateral Items ({items.length})
                            </h3>
                        </div>

                        {items.length === 0 ? (
                            <p className="text-xs text-gray-500 p-4 border border-dashed border-gray-300 rounded-xl text-center">
                                No collateral items added yet. Add at least one item above.
                            </p>
                        ) : (
                            <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                                {items.map((item, idx) => (
                                    <div key={idx} className="p-3.5 flex items-center justify-between gap-3 bg-white">
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-xs font-bold text-[#0c0d12]">
                                                    Item {idx + 1}: {CATEGORY_LABEL_MAP[item.category]}
                                                </span>
                                                {item.category === 'technological' && item.deviceType && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#edf4fc] text-blue-700">
                                                        {TECH_DEVICE_LABEL_MAP[item.deviceType]} (5 blank fields in PDF)
                                                    </span>
                                                )}
                                            </div>
                                            {item.category !== 'technological' && (
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {item.itemTitle || 'Untitled asset'}
                                                    {item.description ? ` — ${item.description}` : ''}
                                                    {item.estimatedValue !== null && item.estimatedValue !== undefined
                                                        ? ` • ${formatCurrency(item.estimatedValue)}`
                                                        : ''}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleEditItem(idx)}
                                                className="p-1.5 rounded-lg text-gray-500 hover:text-[#0c0d12] hover:bg-gray-100"
                                                title="Edit Item"
                                            >
                                                <FiEdit2 className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveItem(idx)}
                                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50"
                                                title="Remove Item"
                                            >
                                                <FiTrash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-between pt-2">
                        <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="btn btn-secondary rounded-xl px-4 py-2.5 text-xs font-semibold"
                        >
                            Back
                        </button>
                        <button
                            type="button"
                            disabled={items.length === 0}
                            onClick={() => setStep(4)}
                            className="btn btn-primary rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50"
                        >
                            Review Agreement
                        </button>
                    </div>
                </RevealBlock>
            )}

            {/* STEP 4: REVIEW & GENERATE */}
            {step === 4 && (
                <RevealBlock index={1} className="bg-white border border-hairline-light rounded-2xl p-6 space-y-5 shadow-xs">
                    <div>
                        <h2 className="text-base font-bold text-[#0c0d12]">Step 4: Review &amp; Generate Agreement</h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Verify the details below before saving and generating the printable PDF.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-gray-50 p-4 rounded-xl border border-gray-200">
                        <div>
                            <span className="text-gray-500">Agreement Date:</span>{' '}
                            <strong className="text-[#0c0d12]">{formatDate(agreementDate)}</strong>
                        </div>
                        <div>
                            <span className="text-gray-500">Place:</span>{' '}
                            <strong className="text-[#0c0d12]">{placeOfAgreement}</strong>
                        </div>
                        <div>
                            <span className="text-gray-500">Collateral Items:</span>{' '}
                            <strong className="text-[#0c0d12]">{items.length}</strong>
                        </div>
                        <div>
                            <span className="text-gray-500">Signatures &amp; Witnesses:</span>{' '}
                            <strong className="text-[#0c0d12]">Blank for physical signing</strong>
                        </div>
                    </div>

                    <div className="space-y-2">
                        {items.map((item, idx) => (
                            <div key={idx} className="p-3 rounded-xl border border-gray-200 text-xs flex items-center justify-between">
                                <span className="font-semibold text-[#0c0d12]">
                                    {idx + 1}. {CATEGORY_LABEL_MAP[item.category]}
                                    {item.category === 'technological' && item.deviceType
                                        ? ` (${TECH_DEVICE_LABEL_MAP[item.deviceType]})`
                                        : item.itemTitle
                                        ? ` — ${item.itemTitle}`
                                        : ''}
                                </span>
                                <span className="text-gray-500">
                                    {item.category === 'technological'
                                        ? '5 blank fields in PDF'
                                        : item.estimatedValue !== null && item.estimatedValue !== undefined
                                        ? formatCurrency(item.estimatedValue)
                                        : 'Manual entry'}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-between pt-2">
                        <button
                            type="button"
                            onClick={() => setStep(3)}
                            className="btn btn-secondary rounded-xl px-4 py-2.5 text-xs font-semibold"
                        >
                            Back to Collateral
                        </button>
                        <button
                            type="button"
                            onClick={handleGenerate}
                            disabled={createAgreement.isPending || updateAgreement.isPending}
                            className="btn btn-primary rounded-xl px-6 py-2.5 text-xs font-semibold gap-2 shadow-sm disabled:opacity-60"
                        >
                            <FiFileText className="w-4 h-4" />
                            {updateAgreement.isPending
                                ? 'Updating PDF...'
                                : createAgreement.isPending
                                ? 'Generating PDF...'
                                : isEditingExisting
                                ? 'Save & Update PDF'
                                : 'Generate Collateral Agreement'}
                        </button>
                    </div>
                </RevealBlock>
            )}
        </div>
    );
};

export default CollateralAgreementGenerator;
