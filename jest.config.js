module.exports = {
  preset: 'react-native',
  moduleNameMapper: {
    '\\.(ttf|otf)$': '<rootDir>/__mocks__/fileMock.js',
    '^react-native-google-mobile-ads$':
      '<rootDir>/__mocks__/react-native-google-mobile-ads.js',
    '^react-native-device-info$':
      '<rootDir>/__mocks__/react-native-device-info.js',
  },
};
