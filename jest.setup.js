global.__DEV__ = true;

jest.mock("expo-constants", () => ({
  expoConfig: {
    extra: {}
  }
}));
