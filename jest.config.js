module.exports = {
  preset: "jest-expo/android",
  resolver: "react-native-reanimated/jest/resolver",
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
  setupFiles: ["<rootDir>/jest.setup.js"],
};
