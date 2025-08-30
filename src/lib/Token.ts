export const getToken = (): string | null => {
  const authDataString = localStorage.getItem('auth-storage');
  if (authDataString) {
    const authData = JSON.parse(authDataString);
    return authData.state.token;
  }
  return null;
};
