const DeviceInfo = {
  getVersion: jest.fn().mockResolvedValue('1.0.0'),
  getBuildNumber: jest.fn().mockResolvedValue('1'),
  getSystemName: jest.fn().mockResolvedValue('iOS'),
  getSystemVersion: jest.fn().mockResolvedValue('17.0'),
  getModel: jest.fn().mockResolvedValue('Test Device'),
  getBrand: jest.fn().mockResolvedValue('Test Brand'),
  getDeviceId: jest.fn().mockResolvedValue('test-device'),
  isEmulator: jest.fn().mockResolvedValue(true),
  hasNotch: jest.fn().mockResolvedValue(false),
};

module.exports = DeviceInfo;
module.exports.default = DeviceInfo;
