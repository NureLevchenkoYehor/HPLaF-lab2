import { redirect } from 'react-router-dom';
import { isAuthenticated } from '../../auth';

export const protectedLoader = () => {
  if (!isAuthenticated()) {
    return redirect('/login');
  }
  return null;
};