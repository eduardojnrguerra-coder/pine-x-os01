module.exports = {
  preset: "jest-expo",
  testMatch: ["**/__tests__/**/*.test.ts"],
  testPathIgnorePatterns: ["<rootDir>/pine-x-pocket-os/", "<rootDir>/node_modules/"],
  modulePathIgnorePatterns: ["<rootDir>/pine-x-pocket-os/"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1"
  },
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|expo-.*|@expo/.*|@react-navigation/.*|@supabase/.*|react-native-url-polyfill)/)"
  ],
  setupFiles: ["<rootDir>/jest.setup.js"]
};
