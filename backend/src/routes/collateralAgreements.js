const express = require('express');
const router = express.Router();
const collateralAgreementController = require('../controllers/collateralAgreementController');

router.get('/', collateralAgreementController.listCollateralAgreements);
router.post('/', collateralAgreementController.createCollateralAgreement);
router.get('/:id', collateralAgreementController.getCollateralAgreement);
router.put('/:id', collateralAgreementController.updateCollateralAgreement);
router.get('/:id/pdf', collateralAgreementController.downloadCollateralAgreementPDF);

module.exports = router;
