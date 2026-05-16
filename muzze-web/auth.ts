export const getAuthToken = () => localStorage.getItem('token');

export const isAuthenticated = () => {
  const token = getAuthToken();
  // TODO: check exp
  return !!token;
};