import { Role, User } from '@db';

const mockUser: User = {
  id: '',
  email: 'fabrizzio@gmail.com',
  password: '12345Aa!',
  createdAt: new Date(),
  firstName: 'Fabrizzio',
  lastName: 'Maya Lopez',
  role: Role.USER,
  emailVerified: false,
  refreshToken: '',
  resetToken: '',
  resetTokenExpiry: new Date(),
  verificationToken: '',
  profilePicture: '',
  bio: '',
  city: '',
  country: '',
};
export { mockUser };
