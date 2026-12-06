const mongoose = require('mongoose');

const COLLATERAL_CATEGORIES = [
    'technological',
    'gold_jewellery',
    'vehicles',
    'property_documents',
    'machinery_equipment',
    'other',
];

const TECHNOLOGICAL_DEVICE_TYPES = [
    'laptop',
    'desktop',
    'mobile_phone',
    'tablet',
    'television',
    'camera',
    'other_technological',
];

const collateralItemSchema = new mongoose.Schema({
    category: {
        type: String,
        enum: COLLATERAL_CATEGORIES,
        required: [true, 'Collateral category is required'],
    },
    deviceType: {
        type: String,
        enum: [...TECHNOLOGICAL_DEVICE_TYPES, null],
        default: null,
    },
    // Used ONLY for non-technological collateral items; stripped for technological items
    itemTitle: {
        type: String,
        trim: true,
        maxlength: 120,
        default: '',
    },
    description: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: '',
    },
    estimatedValue: {
        type: Number,
        min: 0,
        default: null,
    },
}, { _id: true });

const collateralAgreementSchema = new mongoose.Schema({
    agreementNumber: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    lenderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lender',
        required: true,
        index: true,
    },
    loanId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Loan',
        required: true,
        index: true,
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true,
        index: true,
    },
    agreementDate: {
        type: Date,
        required: true,
        default: Date.now,
    },
    placeOfAgreement: {
        type: String,
        required: [true, 'Place of agreement is required'],
        trim: true,
        maxlength: 120,
    },
    collateralItems: {
        type: [collateralItemSchema],
        validate: {
            validator: (arr) => Array.isArray(arr) && arr.length > 0,
            message: 'At least one collateral item is required',
        },
    },
    status: {
        type: String,
        enum: ['active', 'void'],
        default: 'active',
    },
    idempotencyKey: {
        type: String,
        trim: true,
        maxlength: 120,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
}, {
    timestamps: true,
});

collateralAgreementSchema.index({ lenderId: 1, loanId: 1, createdAt: -1 });
collateralAgreementSchema.index(
    { lenderId: 1, idempotencyKey: 1 },
    { unique: true, sparse: true }
);

module.exports = mongoose.model('CollateralAgreement', collateralAgreementSchema);
module.exports.COLLATERAL_CATEGORIES = COLLATERAL_CATEGORIES;
module.exports.TECHNOLOGICAL_DEVICE_TYPES = TECHNOLOGICAL_DEVICE_TYPES;
