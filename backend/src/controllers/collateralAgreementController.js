const mongoose = require('mongoose');
const CollateralAgreement = require('../models/CollateralAgreement');
const {
    COLLATERAL_CATEGORIES,
    TECHNOLOGICAL_DEVICE_TYPES,
} = require('../models/CollateralAgreement');
const Loan = require('../models/Loan');
const Lender = require('../models/Lender');
const { AppError } = require('../middleware/errorHandler');
const { lenderIdOf, tenantFilter } = require('../utils/tenant');
const { nextDocumentNumber } = require('../utils/sequence');
const { generateCollateralAgreementPDF } = require('../utils/pdfGenerator');

/**
 * Normalizes and validates collateral items.
 * Enforces the critical rule: technological items only retain category + deviceType
 * and never accept or store brand/model/serial/specs/condition/estimatedValue.
 */
function sanitizeCollateralItems(rawItems) {
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
        throw new AppError('At least one collateral item is required', 400);
    }

    return rawItems.map((item, idx) => {
        if (!item || !COLLATERAL_CATEGORIES.includes(item.category)) {
            throw new AppError(`Invalid collateral category at item #${idx + 1}`, 400);
        }

        if (item.category === 'technological') {
            if (!item.deviceType || !TECHNOLOGICAL_DEVICE_TYPES.includes(item.deviceType)) {
                throw new AppError(`Valid technological device type is required at item #${idx + 1}`, 400);
            }
            return {
                category: 'technological',
                deviceType: item.deviceType,
                itemTitle: '',
                description: '',
                estimatedValue: null,
            };
        }

        const parsedValue =
            item.estimatedValue !== undefined && item.estimatedValue !== null && item.estimatedValue !== ''
                ? Number(item.estimatedValue)
                : null;

        if (parsedValue !== null && (Number.isNaN(parsedValue) || parsedValue < 0)) {
            throw new AppError(`Invalid estimated value at item #${idx + 1}`, 400);
        }

        return {
            category: item.category,
            deviceType: null,
            itemTitle: typeof item.itemTitle === 'string' ? item.itemTitle.trim().slice(0, 120) : '',
            description: typeof item.description === 'string' ? item.description.trim().slice(0, 1000) : '',
            estimatedValue: parsedValue,
        };
    });
}

/**
 * POST /api/collateral-agreements
 * Creates a persistent Collateral Security Loan Agreement for an existing loan.
 */
exports.createCollateralAgreement = async (req, res, next) => {
    try {
        const lenderId = lenderIdOf(req);
        const { loanId, agreementDate, placeOfAgreement, collateralItems, idempotencyKey } = req.body;

        if (!loanId || !mongoose.Types.ObjectId.isValid(loanId)) {
            return next(new AppError('Valid loanId is required', 400));
        }

        if (!placeOfAgreement || !String(placeOfAgreement).trim()) {
            return next(new AppError('Place of agreement is required', 400));
        }

        const parsedDate = agreementDate ? new Date(agreementDate) : new Date();
        if (Number.isNaN(parsedDate.getTime())) {
            return next(new AppError('Invalid agreementDate', 400));
        }

        const cleanIdempotencyKey =
            typeof idempotencyKey === 'string' && idempotencyKey.trim()
                ? idempotencyKey.trim().slice(0, 120)
                : undefined;

        if (cleanIdempotencyKey) {
            const existing = await CollateralAgreement.findOne({
                lenderId,
                idempotencyKey: cleanIdempotencyKey,
            })
                .populate('loanId', 'loanNumber principal monthlyInterestRate interestType loanDurationMonths monthlyEMI startDate endDate totalAmountPayable foreclosurePolicy status')
                .populate('customerId', 'firstName lastName phone email address');

            if (existing) {
                return res.status(200).json({
                    success: true,
                    data: existing,
                    deduplicated: true,
                });
            }
        }

        const loan = await Loan.findOne(tenantFilter(req, { _id: loanId }))
            .populate('customerId', 'firstName lastName phone email address');

        if (!loan) {
            return next(new AppError('Loan not found in your workspace', 404));
        }

        if (!loan.customerId) {
            return next(new AppError('Borrower record not found for this loan', 404));
        }

        const sanitizedItems = sanitizeCollateralItems(collateralItems);
        const agreementNumber = await nextDocumentNumber(`collateral_agreement:${lenderId}`, 'CA');

        const agreement = await CollateralAgreement.create({
            agreementNumber,
            lenderId,
            loanId: loan._id,
            customerId: loan.customerId._id,
            agreementDate: parsedDate,
            placeOfAgreement: String(placeOfAgreement).trim().slice(0, 120),
            collateralItems: sanitizedItems,
            idempotencyKey: cleanIdempotencyKey,
            createdBy: req.user?._id,
        });

        const populated = await CollateralAgreement.findById(agreement._id)
            .populate('loanId', 'loanNumber principal monthlyInterestRate interestType loanDurationMonths monthlyEMI startDate endDate totalAmountPayable foreclosurePolicy status')
            .populate('customerId', 'firstName lastName phone email address');

        res.status(201).json({
            success: true,
            data: populated,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/collateral-agreements
 * Lists collateral agreements for the authenticated lender workspace (optional ?loanId filter).
 */
exports.listCollateralAgreements = async (req, res, next) => {
    try {
        const filter = tenantFilter(req);
        if (req.query.loanId) {
            if (!mongoose.Types.ObjectId.isValid(req.query.loanId)) {
                return next(new AppError('Invalid loanId filter', 400));
            }
            filter.loanId = req.query.loanId;
        }

        const agreements = await CollateralAgreement.find(filter)
            .sort({ createdAt: -1 })
            .populate('loanId', 'loanNumber principal monthlyInterestRate interestType loanDurationMonths monthlyEMI startDate endDate totalAmountPayable status')
            .populate('customerId', 'firstName lastName phone email address');

        res.json({
            success: true,
            data: agreements,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/collateral-agreements/:id
 * Fetches a single collateral agreement in the authenticated lender workspace.
 */
exports.getCollateralAgreement = async (req, res, next) => {
    try {
        const agreement = await CollateralAgreement.findOne(tenantFilter(req, { _id: req.params.id }))
            .populate('loanId', 'loanNumber principal monthlyInterestRate interestType loanDurationMonths monthlyEMI startDate endDate totalAmountPayable foreclosurePolicy status')
            .populate('customerId', 'firstName lastName phone email address');

        if (!agreement) {
            return next(new AppError('Collateral agreement not found', 404));
        }

        const lender = await Lender.getLender(lenderIdOf(req));

        res.json({
            success: true,
            data: {
                agreement,
                lender: {
                    businessName: lender?.businessName,
                    ownerName: lender?.ownerName,
                    phone: lender?.phone,
                    email: lender?.email,
                    address: lender?.address,
                },
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * PUT /api/collateral-agreements/:id
 * Updates agreement date, place, or collateral items for an existing agreement,
 * preserving its agreementNumber, loanId, and technological blank-field rules.
 */
exports.updateCollateralAgreement = async (req, res, next) => {
    try {
        const agreement = await CollateralAgreement.findOne(tenantFilter(req, { _id: req.params.id }));
        if (!agreement) {
            return next(new AppError('Collateral agreement not found', 404));
        }

        const { agreementDate, placeOfAgreement, collateralItems } = req.body;

        if (agreementDate !== undefined) {
            const parsedDate = new Date(agreementDate);
            if (Number.isNaN(parsedDate.getTime())) {
                return next(new AppError('Invalid agreementDate', 400));
            }
            agreement.agreementDate = parsedDate;
        }

        if (placeOfAgreement !== undefined) {
            if (!String(placeOfAgreement).trim()) {
                return next(new AppError('Place of agreement is required', 400));
            }
            agreement.placeOfAgreement = String(placeOfAgreement).trim().slice(0, 120);
        }

        if (collateralItems !== undefined) {
            agreement.collateralItems = sanitizeCollateralItems(collateralItems);
        }

        await agreement.save();

        const populated = await CollateralAgreement.findById(agreement._id)
            .populate('loanId', 'loanNumber principal monthlyInterestRate interestType loanDurationMonths monthlyEMI startDate endDate totalAmountPayable foreclosurePolicy status')
            .populate('customerId', 'firstName lastName phone email address');

        res.json({
            success: true,
            data: populated,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/collateral-agreements/:id/pdf
 * Generates and streams the printable COLLATERAL SECURITY LOAN AGREEMENT PDF.
 */
exports.downloadCollateralAgreementPDF = async (req, res, next) => {
    try {
        const lenderId = lenderIdOf(req);
        const agreement = await CollateralAgreement.findOne(tenantFilter(req, { _id: req.params.id }))
            .populate('loanId')
            .populate('customerId', 'firstName lastName phone email address');

        if (!agreement) {
            return next(new AppError('Collateral agreement not found', 404));
        }

        if (!agreement.loanId || !agreement.customerId) {
            return next(new AppError('Associated loan or borrower record is missing', 404));
        }

        const lender = await Lender.getLender(lenderId);
        const pdfDoc = await generateCollateralAgreementPDF(
            agreement,
            agreement.loanId,
            agreement.customerId,
            lender
        );

        const disposition = req.query.inline === '1' ? 'inline' : 'attachment';
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `${disposition}; filename=Collateral-Agreement-${agreement.agreementNumber}.pdf`
        );
        pdfDoc.pipe(res);
        pdfDoc.end();
    } catch (error) {
        next(error);
    }
};
