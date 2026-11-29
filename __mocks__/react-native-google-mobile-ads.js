const mobileAds = () => ({
  initialize: jest.fn().mockResolvedValue([]),
  setRequestConfiguration: jest.fn().mockResolvedValue(undefined),
});

const AdsConsent = {
  requestInfoUpdate: jest.fn().mockResolvedValue(undefined),
  loadAndShowConsentFormIfRequired: jest.fn().mockResolvedValue(undefined),
  getConsentInfo: jest.fn().mockResolvedValue({
    canRequestAds: true,
    isConsentFormAvailable: false,
  }),
};

const AdsConsentStatus = {
  OBTAINED: 3,
  NOT_REQUIRED: 1,
};

const Ads = {
  AD_MANAGER_APP: 'ad-manager-app',
};

const TestIds = {
  BANNER: 'test-banner-id',
  INTERSTITIAL: 'test-interstitial-id',
  REWARDED: 'test-rewarded-id',
};

module.exports = mobileAds;
module.exports.default = mobileAds;
module.exports.AdsConsent = AdsConsent;
module.exports.AdsConsentStatus = AdsConsentStatus;
module.exports.Ads = Ads;
module.exports.TestIds = TestIds;
